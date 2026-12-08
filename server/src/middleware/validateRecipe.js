import { AppError } from '../utils/apiResponse.js';

const ALLOWED_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

function normalizeDifficulty(value) {
  if (typeof value !== 'string') return '';
  const match = ALLOWED_DIFFICULTIES.find(
    (level) => level.toLowerCase() === value.trim().toLowerCase()
  );
  return match || '';
}

function normalizeIngredients(rawIngredients) {
  if (!Array.isArray(rawIngredients)) return null;

  const normalized = [];
  for (const entry of rawIngredients) {
    if (typeof entry === 'string') {
      const cleaned = entry.trim();
      if (cleaned) {
        normalized.push({ ingredient_name: cleaned, quantity: '' });
      }
      continue;
    }

    if (entry && typeof entry === 'object') {
      const name = String(entry.ingredient_name || entry.name || entry.item || '').trim();
      if (!name) continue;

      let quantity = '';
      if (entry.quantity !== undefined && entry.quantity !== null) {
        quantity = String(entry.quantity).trim();
      } else {
        quantity = [entry.amount, entry.unit].filter(Boolean).join(' ').trim();
      }

      normalized.push({
        ingredient_name: name.slice(0, 120),
        quantity: quantity.slice(0, 60),
      });
    }
  }

  return normalized;
}

function normalizeInstructions(rawInstructions) {
  if (Array.isArray(rawInstructions)) {
    return rawInstructions.map((step) => String(step).trim()).filter(Boolean);
  }
  if (typeof rawInstructions === 'string') {
    return rawInstructions
      .split(/\r?\n/)
      .map((step) => step.trim())
      .filter(Boolean);
  }
  return [];
}

function isSafeImagePath(value) {
  if (!value) return true;
  if (value.startsWith('/')) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateRecipe(req, res, next) {
  const body = req.body || {};
  const errors = [];

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const cuisine = typeof body.cuisine === 'string' ? body.cuisine.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const image = typeof body.image === 'string' ? body.image.trim() : '';
  const difficulty = normalizeDifficulty(body.difficulty || 'Easy');
  const cookingTime = Number(body.cooking_time ?? body.cookingTime);
  const servings = Number(body.servings ?? 2);
  const instructions = normalizeInstructions(body.instructions);
  const ingredients = normalizeIngredients(body.ingredients);

  if (title.length < 3 || title.length > 150) {
    errors.push('Title must be between 3 and 150 characters.');
  }

  if (description.length < 10 || description.length > 2000) {
    errors.push('Description must be between 10 and 2000 characters.');
  }

  if (cuisine.length < 2 || cuisine.length > 60) {
    errors.push('Cuisine is required (2–60 characters).');
  }

  if (category.length < 2 || category.length > 60) {
    errors.push('Category is required (2–60 characters).');
  }

  if (!Number.isInteger(cookingTime) || cookingTime < 1 || cookingTime > 1440) {
    errors.push('cooking_time must be a whole number of minutes between 1 and 1440.');
  }

  if (!difficulty) {
    errors.push('Difficulty must be one of: Easy, Medium, Hard.');
  }

  if (!Number.isInteger(servings) || servings < 1 || servings > 100) {
    errors.push('Servings must be a whole number between 1 and 100.');
  }

  if (!isSafeImagePath(image) || image.length > 500) {
    errors.push('Image must be a valid HTTP(S) URL or relative path under 500 characters.');
  }

  if (instructions.length === 0) {
    errors.push('At least one cooking instruction step is required.');
  }

  if (!ingredients || ingredients.length === 0) {
    errors.push('At least one ingredient is required.');
  }

  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, errors));
  }

  req.validatedRecipe = {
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
  };

  return next();
}

export function validateMatchPayload(req, res, next) {
  const { ingredients } = req.body || {};

  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    return next(
      new AppError('Please provide a non-empty array of ingredients.', 400)
    );
  }

  if (ingredients.length > 100) {
    return next(new AppError('You can match up to 100 ingredients at once.', 400));
  }

  const cleaned = ingredients
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim())
    .filter((item) => item.length > 0 && item.length <= 80);

  if (cleaned.length === 0) {
    return next(new AppError('Please provide at least one valid ingredient name.', 400));
  }

  req.validatedIngredients = cleaned;
  return next();
}
