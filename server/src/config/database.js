import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { runMigrations } from '../../database/migrator.js';
import { env } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATABASE_DIR = path.resolve(__dirname, '../../database');

let dbInstance = null;

/**
 * Return the singleton SQLite DatabaseSync connection with foreign keys and WAL enabled.
 */
export function getDb() {
  if (dbInstance) {
    return dbInstance;
  }

  try {
    const dbDir = path.dirname(env.dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    const db = new DatabaseSync(env.dbPath);
    db.exec('PRAGMA foreign_keys = ON;');
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA synchronous = NORMAL;');
    db.exec('PRAGMA busy_timeout = 5000;');

    dbInstance = db;
    return dbInstance;
  } catch (error) {
    throw new Error(`Failed to initialize SQLite database connection: ${error.message}`);
  }
}

/**
 * Run a callback inside an atomic SQLite transaction.
 */
export function runInTransaction(callback) {
  const db = getDb();
  db.exec('BEGIN IMMEDIATE;');
  try {
    const result = callback(db);
    db.exec('COMMIT;');
    return result;
  } catch (error) {
    try {
      db.exec('ROLLBACK;');
    } catch {
      // Ignore rollback errors if transaction already aborted
    }
    throw error;
  }
}

/**
 * Apply pending schema migrations safely without deleting existing data.
 */
export function migrateDatabase() {
  const db = getDb();
  return runMigrations(db, runInTransaction);
}

/**
 * Execute idempotent development seed script (uses INSERT OR IGNORE).
 */
export function seedDatabase({ onlyWhenEmpty = false } = {}) {
  const db = getDb();
  const seedPath = path.join(DATABASE_DIR, 'seed.sql');

  if (!fs.existsSync(seedPath)) {
    return { seeded: false, reason: 'seed.sql not found' };
  }

  if (onlyWhenEmpty) {
    const userCount = db.prepare('SELECT COUNT(*) AS count FROM Users').get().count;
    const recipeCount = db.prepare('SELECT COUNT(*) AS count FROM Recipes').get().count;
    if (userCount > 0 || recipeCount > 0) {
      return { seeded: false, reason: 'database already populated' };
    }
  }

  const seedSql = fs.readFileSync(seedPath, 'utf8');
  runInTransaction(() => {
    db.exec(seedSql);
  });

  return { seeded: true };
}

/**
 * Initialize SQLite database: run pending migrations and conditionally seed dev data.
 */
export function initializeDatabase({ forceSeed = false } = {}) {
  const appliedMigrations = migrateDatabase();

  let seedResult = { seeded: false };
  if (env.isDevelopment || forceSeed) {
    seedResult = seedDatabase({ onlyWhenEmpty: !forceSeed });
  }

  return {
    appliedMigrations,
    seeded: seedResult.seeded,
  };
}

export function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
