import { getDb } from '../config/database.js';

export function isRecipeFavorited(userId, recipeId) {
  const db = getDb();
  const row = db
    .prepare('SELECT id FROM Favorites WHERE user_id = ? AND recipe_id = ?')
    .get(userId, recipeId);
  return Boolean(row);
}

export function addFavorite(userId, recipeId) {
  const db = getDb();
  db.prepare('INSERT INTO Favorites (user_id, recipe_id) VALUES (?, ?)').run(
    userId,
    recipeId
  );
}

export function removeFavorite(userId, recipeId) {
  const db = getDb();
  const result = db
    .prepare('DELETE FROM Favorites WHERE user_id = ? AND recipe_id = ?')
    .run(userId, recipeId);
  return result.changes > 0;
}

export function isRecipeLiked(userId, recipeId) {
  const db = getDb();
  const row = db
    .prepare('SELECT id FROM Likes WHERE user_id = ? AND recipe_id = ?')
    .get(userId, recipeId);
  return Boolean(row);
}

export function addLike(userId, recipeId) {
  const db = getDb();
  db.prepare('INSERT INTO Likes (user_id, recipe_id) VALUES (?, ?)').run(userId, recipeId);
}

export function removeLike(userId, recipeId) {
  const db = getDb();
  const result = db
    .prepare('DELETE FROM Likes WHERE user_id = ? AND recipe_id = ?')
    .run(userId, recipeId);
  return result.changes > 0;
}

export function countLikesForRecipe(recipeId) {
  const db = getDb();
  return db
    .prepare('SELECT COUNT(*) AS count FROM Likes WHERE recipe_id = ?')
    .get(recipeId).count;
}

