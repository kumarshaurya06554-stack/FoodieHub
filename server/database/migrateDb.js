import { closeDb, getDb, migrateDatabase } from '../src/config/database.js';

try {
  const applied = migrateDatabase();
  const db = getDb();
  const migrations = db
    .prepare('SELECT name, applied_at FROM SchemaMigrations ORDER BY id ASC')
    .all();

  if (applied.length > 0) {
    console.log(`Applied migrations: ${applied.join(', ')}`);
  } else {
    console.log('Database schema is already up to date.');
  }
  console.log(`Total migrations recorded: ${migrations.length}`);
} finally {
  closeDb();
}

