import { useMemo } from 'react';
import { useRecipeContext } from '../context/RecipeContext';
import { getIngredientDisplayName, normalizeIngredient } from '../utils/ingredientUtils';
import { getTotalTime } from '../utils/formatTime';

/**
 * Custom hook exposing RecipeContext plus local filtering & available cuisines for Home/preview sections.
 */
export function useRecipes({
  search = '',
  category = 'All',
  cuisine = 'All',
  difficulty = 'All',
  sortBy = 'popular',
} = {}) {
  const context = useRecipeContext();
  const { recipes } = context;

  const cuisines = useMemo(() => {
    const unique = Array.from(new Set(recipes.map((r) => r.cuisine).filter(Boolean)));
    return ['All', ...unique.sort()];
  }, [recipes]);

  const filteredRecipes = useMemo(() => {
    const query = normalizeIngredient(search);

    const matched = recipes.filter((recipe) => {
      if (category !== 'All' && recipe.category !== category) {
        return false;
      }

      if (cuisine !== 'All' && recipe.cuisine !== cuisine) {
        return false;
      }

      if (difficulty !== 'All' && recipe.difficulty !== difficulty) {
        return false;
      }

      if (!query) return true;

      const inTitle = normalizeIngredient(recipe.title).includes(query);
      const inCuisine = normalizeIngredient(recipe.cuisine).includes(query);
      const inCategory = normalizeIngredient(recipe.category).includes(query);
      const inIngredients = (recipe.ingredients || []).some((ing) =>
        normalizeIngredient(getIngredientDisplayName(ing)).includes(query)
      );

      return inTitle || inCuisine || inCategory || inIngredients;
    });

    const sorted = [...matched];
    if (sortBy === 'quickest') {
      sorted.sort(
        (a, b) => getTotalTime(a.prepTime, a.cookTime) - getTotalTime(b.prepTime, b.cookTime)
      );
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      sorted.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    }

    return sorted;
  }, [recipes, search, category, cuisine, difficulty, sortBy]);

  return {
    ...context,
    cuisines,
    filteredRecipes,
  };
}
