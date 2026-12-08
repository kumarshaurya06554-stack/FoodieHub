import { apiRequest } from './apiClient.js';

export const RECIPE_CATEGORIES = [
  'All',
  'Breakfast',
  'Mains',
  'Healthy',
  'Desserts',
  'Vegetarian',
  'Quick & Easy',
];

/**
 * Normalize backend SQLite recipe payload into the shape expected by FoodieHub UI components.
 */
export function normalizeRecipe(recipe) {
  if (!recipe) return null;

  const cookingTime = Number(recipe.cooking_time ?? recipe.cookTime ?? 0);
  const authorName = recipe.author?.name || 'Community Chef';
  const handleBase = authorName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'chef';

  return {
    id: String(recipe.id),
    userId: recipe.user_id,
    title: recipe.title,
    subtitle: recipe.subtitle || recipe.description,
    description: recipe.description,
    image: recipe.image || '/images/tuscan-garlic-pasta.jpg',
    cuisine: recipe.cuisine,
    category: recipe.category,
    cooking_time: cookingTime,
    prepTime: 0,
    cookTime: cookingTime,
    servings: Number(recipe.servings) || 2,
    difficulty: recipe.difficulty || 'Easy',
    instructions: Array.isArray(recipe.instructions) ? recipe.instructions : [],
    ingredients: Array.isArray(recipe.ingredients)
      ? recipe.ingredients.map((ing) => ({
          id: ing.id,
          ingredient_name: ing.ingredient_name || ing.item || ing.name || '',
          quantity: ing.quantity ?? [ing.amount, ing.unit].filter(Boolean).join(' ').trim(),
        }))
      : [],
    likes: Number(recipe.likesCount ?? recipe.likes ?? 0),
    favoritesCount: Number(recipe.favoritesCount ?? 0),
    isLiked: Boolean(recipe.isLiked),
    isFavorited: Boolean(recipe.isFavorited),
    featured: Number(recipe.id) === 2,
    createdAt: recipe.created_at,
    updatedAt: recipe.updated_at,
    author: {
      id: recipe.author?.id,
      name: authorName,
      handle: `@${handleBase}`,
      role: 'Community Cook',
      profile_image: recipe.author?.profile_image || '',
    },
    tags: [recipe.cuisine, recipe.category, recipe.difficulty].filter(Boolean),
  };
}

/**
 * Fetch paginated, filtered, and searched recipes from Express + SQLite.
 */
export async function fetchRecipes(params = {}, { signal } = {}) {
  const searchParams = new URLSearchParams();

  if (params.search?.trim()) searchParams.set('search', params.search.trim());
  if (params.category && params.category !== 'All') {
    searchParams.set('category', params.category);
  }
  if (params.cuisine && params.cuisine !== 'All') {
    searchParams.set('cuisine', params.cuisine);
  }
  if (params.difficulty && params.difficulty !== 'All') {
    searchParams.set('difficulty', params.difficulty);
  }
  if (params.maxCookingTime && params.maxCookingTime !== 'All') {
    searchParams.set('maxCookingTime', String(params.maxCookingTime));
  }
  if (params.sort) searchParams.set('sort', params.sort);
  if (params.page) searchParams.set('page', String(params.page));
  if (params.limit) searchParams.set('limit', String(params.limit));

  const query = searchParams.toString();
  const res = await apiRequest(`/recipes${query ? `?${query}` : ''}`, { signal });

  return {
    recipes: (res.data || []).map(normalizeRecipe),
    pagination: res.pagination || {
      page: 1,
      limit: 12,
      total: (res.data || []).length,
      totalPages: 1,
    },
  };
}

/**
 * Fetch a single recipe by ID.
 */
export async function fetchRecipeById(id, { signal } = {}) {
  const res = await apiRequest(`/recipes/${encodeURIComponent(id)}`, { signal });
  return normalizeRecipe(res.data);
}

function buildRecipeRequestBody(payload) {
  return {
    title: payload.title.trim(),
    description: payload.description.trim(),
    image: payload.image?.trim() || '/images/tuscan-garlic-pasta.jpg',
    cuisine: payload.cuisine.trim(),
    category: payload.category,
    cooking_time: Number(payload.cooking_time ?? payload.cookTime) || 20,
    difficulty: payload.difficulty || 'Easy',
    servings: Number(payload.servings) || 2,
    instructions: payload.instructions,
    ingredients: (payload.ingredients || []).map((ing) => ({
      ingredient_name: ing.ingredient_name || ing.item || ing.name || '',
      quantity: ing.quantity ?? [ing.amount, ing.unit].filter(Boolean).join(' ').trim(),
    })),
  };
}

/**
 * Create a new recipe in SQLite via authenticated POST /api/recipes.
 */
export async function createRecipe(payload) {
  const res = await apiRequest('/recipes', {
    method: 'POST',
    body: buildRecipeRequestBody(payload),
  });
  return normalizeRecipe(res.data);
}

/**
 * Update an owned recipe in SQLite via authenticated PUT /api/recipes/:id.
 */
export async function updateRecipe(id, payload) {
  const res = await apiRequest(`/recipes/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: buildRecipeRequestBody(payload),
  });
  return normalizeRecipe(res.data);
}

/**
 * Delete an owned recipe by ID.
 */
export async function deleteRecipe(id) {
  await apiRequest(`/recipes/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

/**
 * Match available pantry ingredients via POST /api/recipes/match.
 */
export async function matchKitchenRecipes(ingredients = [], { signal } = {}) {
  const res = await apiRequest('/recipes/match', {
    method: 'POST',
    body: { ingredients },
    signal,
  });

  return (res.data || []).map((entry) => ({
    recipe: normalizeRecipe(entry.recipe),
    availableIngredients: entry.availableIngredients || [],
    missingIngredients: entry.missingIngredients || [],
    matchedCount: entry.matchedCount || 0,
    totalIngredients: entry.totalIngredients || 0,
    matchPercentage: entry.matchPercentage || 0,
  }));
}

export async function addFavoriteRecipe(id) {
  const res = await apiRequest(`/recipes/${encodeURIComponent(id)}/favorite`, {
    method: 'POST',
  });
  return res.data;
}

export async function removeFavoriteRecipe(id) {
  const res = await apiRequest(`/recipes/${encodeURIComponent(id)}/favorite`, {
    method: 'DELETE',
  });
  return res.data;
}

export async function fetchUserFavorites({ signal } = {}) {
  const res = await apiRequest('/users/favorites', { signal });
  return (res.data || []).map(normalizeRecipe);
}

export async function likeRecipe(id) {
  const res = await apiRequest(`/recipes/${encodeURIComponent(id)}/like`, {
    method: 'POST',
  });
  return res.data;
}

export async function unlikeRecipe(id) {
  const res = await apiRequest(`/recipes/${encodeURIComponent(id)}/like`, {
    method: 'DELETE',
  });
  return res.data;
}
