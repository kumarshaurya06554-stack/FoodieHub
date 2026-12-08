import { findFavoritedRecipesByUser } from '../models/recipeModel.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function getUserFavorites(req, res, next) {
  try {
    const favorites = findFavoritedRecipesByUser(req.user.id);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Favorite recipes fetched successfully',
      data: favorites,
    });
  } catch (error) {
    return next(error);
  }
}

