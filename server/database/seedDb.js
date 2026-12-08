import { closeDb, getDb, migrateDatabase, seedDatabase } from '../src/config/database.js';

try {
  migrateDatabase();
  const result = seedDatabase({ onlyWhenEmpty: false });
  const db = getDb();

  const counts = {
    users: db.prepare('SELECT COUNT(*) AS count FROM Users').get().count,
    recipes: db.prepare('SELECT COUNT(*) AS count FROM Recipes').get().count,
    ingredients: db.prepare('SELECT COUNT(*) AS count FROM Ingredients').get().count,
    favorites: db.prepare('SELECT COUNT(*) AS count FROM Favorites').get().count,
    likes: db.prepare('SELECT COUNT(*) AS count FROM Likes').get().count,
  };

  console.log(
    result.seeded
      ? 'Development seed script applied safely (existing rows preserved).'
      : 'Seed skipped.'
  );
  console.log('Counts:', counts);
} finally {
  closeDb();
}

