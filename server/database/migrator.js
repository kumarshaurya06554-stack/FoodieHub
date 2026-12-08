import * as m001 from './migrations/001_initial_schema.js';
import * as m002 from './migrations/002_add_recipe_updated_at_and_indexes.js';

const MIGRATIONS = [m001, m002];

/**
 * Run all pending schema migrations atomically without altering existing user data.
 */
export function runMigrations(db, runInTransaction) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS SchemaMigrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const appliedRows = db.prepare('SELECT name FROM SchemaMigrations').all();
  const appliedSet = new Set(appliedRows.map((row) => row.name));
  const newlyApplied = [];

  for (const migration of MIGRATIONS) {
    if (appliedSet.has(migration.name)) {
      continue;
    }

    runInTransaction((txDb) => {
      migration.up(txDb);
      txDb.prepare('INSERT INTO SchemaMigrations (name) VALUES (?)').run(migration.name);
    });

    newlyApplied.push(migration.name);
  }

  return newlyApplied;
}

