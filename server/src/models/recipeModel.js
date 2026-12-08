import { getDb, runInTransaction } from '../config/database.js';

function parseInstructions(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== 'string') return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback to newline splitting when stored as plain text
  }
  return raw
    .split(/\r?\n/)
    .map((step) => step.trim())
    .filter(Boolean);
}

function hydrateRecipes(rows, currentUserId = null) {
  if (!rows.length) return [];

  const db = getDb();
  const recipeIds = rows.map((r) => r.id);
  const placeholders = recipeIds.map(() => '?').join(', ');

  const ingredientRows = db
    .prepare(
      `SELECT id, recipe_id, ingredient_name, quantity
       FROM Ingredients
       WHERE recipe_id IN (${placeholders})
       ORDER BY id ASC`
    )
    .all(...recipeIds);

  const ingredientsByRecipe = new Map();
  for (const ing of ingredientRows) {
    if (!ingredientsByRecipe.has(ing.recipe_id)) {
      ingredientsByRecipe.set(ing.recipe_id, []);
    }
    ingredientsByRecipe.get(ing.recipe_id).push({
      id: ing.id,
      ingredient_name: ing.ingredient_name,
      quantity: ing.quantity,
    });
  }

  let likedSet = new Set();
  let favoritedSet = new Set();

  if (currentUserId) {
    const likedRows = db
      .prepare(
        `SELECT recipe_id FROM Likes WHERE user_id = ? AND recipe_id IN (${placeholders})`
      )
      .all(currentUserId, ...recipeIds);
    likedSet = new Set(likedRows.map((row) => row.recipe_id));

    const favRows = db
      .prepare(
        `SELECT recipe_id FROM Favorites WHERE user_id = ? AND recipe_id IN (${placeholders})`
      )
      .all(currentUserId, ...recipeIds);
    favoritedSet = new Set(favRows.map((row) => row.recipe_id));
  }

  return rows.map((row) => ({
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    description: row.description,
    image: row.image || '',
    cuisine: row.cuisine,
    category: row.category,
    cooking_time: row.cooking_time,
    difficulty: row.difficulty,
    servings: row.servings,
    instructions: parseInstructions(row.instructions),
    created_at: row.created_at,
    updated_at: row.updated_at || row.created_at,
    likesCount: row.likesCount ?? 0,
    favoritesCount: row.favoritesCount ?? 0,
    isLiked: likedSet.has(row.id),
    isFavorited: favoritedSet.has(row.id),
    author: {
      id: row.author_id,
      name: row.author_name,
      profile_image: row.author_profile_image || '',
    },
    ingredients: ingredientsByRecipe.get(row.id) || [],
  }));
}

const BASE_SELECT = `
  SELECT
    r.id,
    r.user_id,
    r.title,
    r.description,
    r.image,
    r.cuisine,
    r.category,
    r.cooking_time,
    r.difficulty,
    r.servings,
    r.instructions,
    r.created_at,
    r.updated_at,
    u.id AS author_id,
    u.name AS author_name,
    u.profile_image AS author_profile_image,
    (SELECT COUNT(*) FROM Likes l WHERE l.recipe_id = r.id) AS likesCount,
    (SELECT COUNT(*) FROM Favorites f WHERE f.recipe_id = r.id) AS favoritesCount
  FROM Recipes r
  INNER JOIN Users u ON u.id = r.user_id
`;

export function findRecipes({
  search = '',
  cuisine = '',
  category = '',
  difficulty = '',
  cookingTime = null,
  sort = 'newest',
  page = 1,
  limit = 12,
  currentUserId = null,
} = {}) {
  const db = getDb();
  const conditions = [];
  const params = [];

  if (search && search.trim()) {
    const pattern = `%${search.trim()}%`;
    conditions.push(`(
      LOWER(r.title) LIKE LOWER(?)
      OR EXISTS (
        SELECT 1 FROM Ingredients i
        WHERE i.recipe_id = r.id AND LOWER(i.ingredient_name) LIKE LOWER(?)
      )
    )`);
    params.push(pattern, pattern);
  }

  if (cuisine && cuisine.trim()) {
    conditions.push('LOWER(r.cuisine) = LOWER(?)');
    params.push(cuisine.trim());
  }

  if (category && category.trim()) {
    conditions.push('LOWER(r.category) = LOWER(?)');
    params.push(category.trim());
  }

  if (difficulty && difficulty.trim()) {
    conditions.push('LOWER(r.difficulty) = LOWER(?)');
    params.push(difficulty.trim());
  }

  if (cookingTime !== null && cookingTime !== undefined && cookingTime !== '') {
    const maxMinutes = Number(cookingTime);
    if (Number.isFinite(maxMinutes) && maxMinutes >= 0) {
      conditions.push('r.cooking_time <= ?');
      params.push(maxMinutes);
    }
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  let orderBy = 'r.created_at DESC, r.id DESC';
  if (sort === 'popular') {
    orderBy = 'likesCount DESC, r.created_at DESC, r.id DESC';
  } else if (sort === 'quickest') {
    orderBy = 'r.cooking_time ASC, r.id DESC';
  }

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS total FROM Recipes r ${whereClause}`)
    .get(...params);
  const total = totalRow.total;

  const safeLimit = Math.min(Math.max(Number(limit) || 12, 1), 50);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const rows = db
    .prepare(
      `${BASE_SELECT}
       ${whereClause}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`
    )
    .all(...params, safeLimit, offset);

  return {
    recipes: hydrateRecipes(rows, currentUserId),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(Math.ceil(total / safeLimit), 1),
    },
  };
}

export function findAllRecipesForMatching(currentUserId = null) {
  const db = getDb();
  const rows = db.prepare(`${BASE_SELECT} ORDER BY r.id ASC`).all();
  return hydrateRecipes(rows, currentUserId);
}

export function findRecipeById(id, currentUserId = null) {
  const db = getDb();
  const row = db.prepare(`${BASE_SELECT} WHERE r.id = ?`).get(id);
  if (!row) return null;
  return hydrateRecipes([row], currentUserId)[0];
}

export function recipeExists(id) {
  const db = getDb();
  const row = db.prepare('SELECT id, user_id FROM Recipes WHERE id = ?').get(id);
  return row ? { ...row } : null;
}

export function createRecipeWithIngredients({
  userId,
  title,
  description,
  image,
  cuisine,
  category,
  cookingTime,
  difficulty,
  servings,
  instructions,
  ingredients,
}) {
  const newRecipeId = runInTransaction((db) => {
    const result = db
      .prepare(
        `INSERT INTO Recipes (
          user_id, title, description, image, cuisine, category,
          cooking_time, difficulty, servings, instructions, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`
      )
      .run(
        userId,
        title,
        description,
        image,
        cuisine,
        category,
        cookingTime,
        difficulty,
        servings,
        JSON.stringify(instructions)
      );

    const recipeId = Number(result.lastInsertRowid);
    const insertIng = db.prepare(
      'INSERT INTO Ingredients (recipe_id, ingredient_name, quantity) VALUES (?, ?, ?)'
    );

    for (const ing of ingredients) {
      insertIng.run(recipeId, ing.ingredient_name, ing.quantity);
    }

    return recipeId;
  });

  return findRecipeById(newRecipeId, userId);
}

export function updateRecipeWithIngredients(
  recipeId,
  userId,
  {
    title,
    description,
    image,
    cuisine,
    category,
    cookingTime,
    difficulty,
    servings,
    instructions,
    ingredients,
  }
) {
  runInTransaction((db) => {
    db.prepare(
      `UPDATE Recipes
       SET title = ?, description = ?, image = ?, cuisine = ?, category = ?,
           cooking_time = ?, difficulty = ?, servings = ?, instructions = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`
    ).run(
      title,
      description,
      image,
      cuisine,
      category,
      cookingTime,
      difficulty,
      servings,
      JSON.stringify(instructions),
      recipeId,
      userId
    );

    db.prepare('DELETE FROM Ingredients WHERE recipe_id = ?').run(recipeId);
    const insertIng = db.prepare(
      'INSERT INTO Ingredients (recipe_id, ingredient_name, quantity) VALUES (?, ?, ?)'
    );
    for (const ing of ingredients) {
      insertIng.run(recipeId, ing.ingredient_name, ing.quantity);
    }
  });

  return findRecipeById(recipeId, userId);
}

export function deleteRecipeById(recipeId, userId) {
  const db = getDb();
  const result = db
    .prepare('DELETE FROM Recipes WHERE id = ? AND user_id = ?')
    .run(recipeId, userId);
  return result.changes > 0;
}

export function findFavoritedRecipesByUser(userId) {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
        r.id,
        r.user_id,
        r.title,
        r.description,
        r.image,
        r.cuisine,
        r.category,
        r.cooking_time,
        r.difficulty,
        r.servings,
        r.instructions,
        r.created_at,
        r.updated_at,
        u.id AS author_id,
        u.name AS author_name,
        u.profile_image AS author_profile_image,
        (SELECT COUNT(*) FROM Likes l WHERE l.recipe_id = r.id) AS likesCount,
        (SELECT COUNT(*) FROM Favorites f2 WHERE f2.recipe_id = r.id) AS favoritesCount
      FROM Favorites f
      INNER JOIN Recipes r ON r.id = f.recipe_id
      INNER JOIN Users u ON u.id = r.user_id
      WHERE f.user_id = ?
      ORDER BY f.created_at DESC, f.id DESC`
    )
    .all(userId);

  return hydrateRecipes(rows, userId);
}
