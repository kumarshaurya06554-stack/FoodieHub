import { Router } from 'express';
import {
  createRecipe,
  deleteRecipe,
  favoriteRecipe,
  getAllRecipes,
  getRecipeById,
  likeRecipe,
  matchKitchenRecipes,
  unfavoriteRecipe,
  unlikeRecipe,
  updateRecipe,
} from '../controllers/recipeController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authMiddleware.js';
import { validateMatchPayload, validateRecipe } from '../middleware/validateRecipe.js';

const router = Router();

// Register /match before /:id so "match" is never parsed as a recipe ID
router.post('/match', optionalAuthenticate, validateMatchPayload, matchKitchenRecipes);

router.get('/', optionalAuthenticate, getAllRecipes);
router.get('/:id', optionalAuthenticate, getRecipeById);

router.post('/', authenticate, validateRecipe, createRecipe);
router.put('/:id', authenticate, validateRecipe, updateRecipe);
router.delete('/:id', authenticate, deleteRecipe);

router.post('/:id/favorite', authenticate, favoriteRecipe);
router.delete('/:id/favorite', authenticate, unfavoriteRecipe);

router.post('/:id/like', authenticate, likeRecipe);
router.delete('/:id/like', authenticate, unlikeRecipe);

export default router;
