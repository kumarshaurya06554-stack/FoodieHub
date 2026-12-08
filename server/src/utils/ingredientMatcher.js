/**
 * Normalize an ingredient string for resilient matching across plurals and casing.
 */
export function normalizeIngredientName(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Determine whether a pantry ingredient matches a required recipe ingredient.
 */
export function ingredientsMatch(userIngredientNorm, recipeIngredientNorm) {
  if (!userIngredientNorm || !recipeIngredientNorm) return false;
  if (
    recipeIngredientNorm.includes(userIngredientNorm) ||
    userIngredientNorm.includes(recipeIngredientNorm)
  ) {
    return true;
  }

  const singularUser = userIngredientNorm.replace(/s$/, '');
  const singularRecipe = recipeIngredientNorm.replace(/s$/, '');
  if (!singularUser || !singularRecipe) return false;

  return (
    singularRecipe.includes(singularUser) ||
    singularUser.includes(singularRecipe)
  );
}

/**
 * Match a single recipe against normalized pantry ingredients.
 */
export function evaluateRecipeIngredientMatch(recipe, normalizedUserIngredients) {
  const required = recipe.ingredients || [];
  const availableIngredients = [];
  const missingIngredients = [];

  for (const ing of required) {
    const name = ing.ingredient_name || '';
    const norm = normalizeIngredientName(name);
    const hasIngredient = normalizedUserIngredients.some((userNorm) =>
      ingredientsMatch(userNorm, norm)
    );

    if (hasIngredient) {
      availableIngredients.push(name);
    } else {
      missingIngredients.push(name);
    }
  }

  const totalIngredients = required.length;
  const matchedCount = availableIngredients.length;
  const matchPercentage =
    totalIngredients > 0 ? Math.round((matchedCount / totalIngredients) * 100) : 0;

  return {
    recipe,
    availableIngredients,
    missingIngredients,
    matchedCount,
    totalIngredients,
    matchPercentage,
  };
}
