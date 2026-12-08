import { closeDb, getDb, initializeDatabase } from '../src/config/database.js';

try {
  const { appliedMigrations, seeded } = initializeDatabase();
  const db = getDb();
  const users = db.prepare('SELECT COUNT(*) AS count FROM Users').get().count;
  const recipes = db.prepare('SELECT COUNT(*) AS count FROM Recipes').get().count;
  const ingredients = db.prepare('SELECT COUNT(*) AS count FROM Ingredients').get().count;

  console.log(
    `Database initialized (migrations applied: ${appliedMigrations.length}, initial seed: ${seeded}).`
  );
  console.log(`Counts -> Users: ${users}, Recipes: ${recipes}, Ingredients: ${ingredients}`);
} finally {
  closeDb();
}
