import { findAllRecipesForMatching } from '../models/recipeModel.js';
import {
  evaluateRecipeIngredientMatch,
  normalizeIngredientName,
} from '../utils/ingredientMatcher.js';

/**
 * Match available kitchen ingredients against all recipes and rank best matches first.
 */
export function matchRecipesByIngredients(ingredients = [], currentUserId = null) {
  const normalizedUserIngredients = Array.from(
    new Set(ingredients.map(normalizeIngredientName).filter(Boolean))
  );

  if (normalizedUserIngredients.length === 0) {
    return [];
  }

  const allRecipes = findAllRecipesForMatching(currentUserId);

  return allRecipes
    .map((recipe) => evaluateRecipeIngredientMatch(recipe, normalizedUserIngredients))
    .filter((entry) => entry.matchedCount > 0)
    .sort((a, b) => {
      if (b.matchPercentage !== a.matchPercentage) {
        return b.matchPercentage - a.matchPercentage;
      }
      if (a.missingIngredients.length !== b.missingIngredients.length) {
        return a.missingIngredients.length - b.missingIngredients.length;
      }
      return (b.recipe.likesCount || 0) - (a.recipe.likesCount || 0);
    });
}
