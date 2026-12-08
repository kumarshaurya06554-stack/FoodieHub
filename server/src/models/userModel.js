import { getDb } from '../config/database.js';

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    profile_image: row.profile_image || '',
    created_at: row.created_at,
  };
}

export function findUserByEmail(email) {
  const db = getDb();
  const row = db
    .prepare(
      'SELECT id, name, email, password, profile_image, created_at FROM Users WHERE LOWER(email) = LOWER(?)'
    )
    .get(email.trim());

  return row ? { ...row } : null;
}

export function findUserById(id) {
  const db = getDb();
  const row = db
    .prepare('SELECT id, name, email, profile_image, created_at FROM Users WHERE id = ?')
    .get(id);

  return sanitizeUser(row);
}

export function createUser({ name, email, passwordHash, profileImage = '' }) {
  const db = getDb();
  const result = db
    .prepare(
      'INSERT INTO Users (name, email, password, profile_image) VALUES (?, ?, ?, ?)'
    )
    .run(name.trim(), email.trim().toLowerCase(), passwordHash, profileImage.trim());

  return findUserById(Number(result.lastInsertRowid));
}

export function getUserProfileWithStats(id) {
  const db = getDb();
  const user = findUserById(id);
  if (!user) return null;

  const stats = db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM Recipes WHERE user_id = ?) AS recipesCount,
        (SELECT COUNT(*) FROM Favorites WHERE user_id = ?) AS favoritesCount,
        (SELECT COUNT(*) FROM Likes WHERE user_id = ?) AS likesCount`
    )
    .get(id, id, id);

  return {
    ...user,
    stats: {
      recipesCount: stats.recipesCount,
      favoritesCount: stats.favoritesCount,
      likesCount: stats.likesCount,
    },
  };
}

