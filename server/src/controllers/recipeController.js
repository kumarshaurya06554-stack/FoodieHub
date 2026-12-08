import {
  addFavorite,
  addLike,
  countLikesForRecipe,
  isRecipeFavorited,
  isRecipeLiked,
  removeFavorite,
  removeLike,
} from '../models/favoriteLikeModel.js';
import {
  createRecipeWithIngredients,
  deleteRecipeById,
  findRecipeById,
  findRecipes,
  recipeExists,
  updateRecipeWithIngredients,
} from '../models/recipeModel.js';
import { matchRecipesByIngredients } from '../services/kitchenService.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

function parseRecipeId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Invalid recipe ID.', 400);
  }
  return id;
}

export function getAllRecipes(req, res, next) {
  try {
    const {
      search = '',
      cuisine = '',
      category = '',
      difficulty = '',
      cooking_time: cookingTimeParam,
      maxCookingTime,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const cookingTime = maxCookingTime ?? cookingTimeParam;
    if (cookingTime !== undefined && cookingTime !== '') {
      const parsedTime = Number(cookingTime);
      if (!Number.isFinite(parsedTime) || parsedTime < 0) {
        return next(new AppError('cooking_time filter must be a non-negative number.', 400));
      }
    }

    const result = findRecipes({
      search,
      cuisine,
      category,
      difficulty,
      cookingTime,
      sort,
      page,
      limit,
      currentUserId: req.user?.id || null,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Recipes fetched successfully',
      data: result.recipes,
      pagination: result.pagination,
    });
  } catch (error) {
    return next(error);
  }
}

export function getRecipeById(req, res, next) {
  try {
    const recipeId = parseRecipeId(req.params.id);
    const recipe = findRecipeById(recipeId, req.user?.id || null);

    if (!recipe) {
      return next(new AppError('Recipe not found.', 404));
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Recipe fetched successfully',
      data: recipe,
    });
  } catch (error) {
    return next(error);
  }
}

export function createRecipe(req, res, next) {
  try {
    const recipe = createRecipeWithIngredients({
      userId: req.user.id,
      ...req.validatedRecipe,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Recipe created successfully',
      data: recipe,
    });
  } catch (error) {
    return next(error);
  }
}

export function updateRecipe(req, res, next) {
  try {
    const recipeId = parseRecipeId(req.params.id);
    const existing = recipeExists(recipeId);

    if (!existing) {
      return next(new AppError('Recipe not found.', 404));
    }

    if (existing.user_id !== req.user.id) {
      return next(new AppError('You do not have permission to edit this recipe.', 403));
    }

    const updated = updateRecipeWithIngredients(recipeId, req.user.id, req.validatedRecipe);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Recipe updated successfully',
      data: updated,
    });
  } catch (error) {
    return next(error);
  }
}

export function deleteRecipe(req, res, next) {
  try {
    const recipeId = parseRecipeId(req.params.id);
    const existing = recipeExists(recipeId);

    if (!existing) {
      return next(new AppError('Recipe not found.', 404));
    }

    if (existing.user_id !== req.user.id) {
      return next(new AppError('You do not have permission to delete this recipe.', 403));
    }

    deleteRecipeById(recipeId, req.user.id);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Recipe deleted successfully',
      data: { id: recipeId },
    });
  } catch (error) {
    return next(error);
  }
}

export function matchKitchenRecipes(req, res, next) {
  try {
    const matches = matchRecipesByIngredients(
      req.validatedIngredients,
      req.user?.id || null
    );

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Kitchen ingredient matches generated successfully',
      data: matches,
    });
  } catch (error) {
    return next(error);
  }
}

export function favoriteRecipe(req, res, next) {
  try {
    const recipeId = parseRecipeId(req.params.id);
    if (!recipeExists(recipeId)) {
      return next(new AppError('Recipe not found.', 404));
    }

    if (isRecipeFavorited(req.user.id, recipeId)) {
      return next(new AppError('Recipe is already in your favorites.', 409));
    }

    addFavorite(req.user.id, recipeId);

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Recipe added to favorites',
      data: { recipeId, isFavorited: true },
    });
  } catch (error) {
    return next(error);
  }
}

export function unfavoriteRecipe(req, res, next) {
  try {
    const recipeId = parseRecipeId(req.params.id);
    if (!recipeExists(recipeId)) {
      return next(new AppError('Recipe not found.', 404));
    }

    const removed = removeFavorite(req.user.id, recipeId);
    if (!removed) {
      return next(new AppError('Recipe was not in your favorites.', 404));
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Recipe removed from favorites',
      data: { recipeId, isFavorited: false },
    });
  } catch (error) {
    return next(error);
  }
}

export function likeRecipe(req, res, next) {
  try {
    const recipeId = parseRecipeId(req.params.id);
    if (!recipeExists(recipeId)) {
      return next(new AppError('Recipe not found.', 404));
    }

    if (isRecipeLiked(req.user.id, recipeId)) {
      return next(new AppError('You have already liked this recipe.', 409));
    }

    addLike(req.user.id, recipeId);
    const likesCount = countLikesForRecipe(recipeId);

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Recipe liked successfully',
      data: { recipeId, isLiked: true, likesCount },
    });
  } catch (error) {
    return next(error);
  }
}

export function unlikeRecipe(req, res, next) {
  try {
    const recipeId = parseRecipeId(req.params.id);
    if (!recipeExists(recipeId)) {
      return next(new AppError('Recipe not found.', 404));
    }

    const removed = removeLike(req.user.id, recipeId);
    if (!removed) {
      return next(new AppError('You have not liked this recipe yet.', 404));
    }

    const likesCount = countLikesForRecipe(recipeId);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Recipe like removed',
      data: { recipeId, isLiked: false, likesCount },
    });
  } catch (error) {
    return next(error);
  }
}
