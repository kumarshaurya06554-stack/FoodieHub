import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

// Browser environment shims for testing actual frontend service modules
const memStorage = new Map();
globalThis.window = {
  localStorage: {
    getItem: (k) => (memStorage.has(k) ? memStorage.get(k) : null),
    setItem: (k, v) => memStorage.set(k, String(v)),
    removeItem: (k) => memStorage.delete(k),
  },
};

const {
  FALLBACK_RECIPE_IMAGE,
  formatTime,
  getDifficultyClass,
  getTotalTime,
  handleImageError,
} = await import('../src/utils/formatTime.js');
const {
  formatIngredientLine,
  getIngredientDisplayName,
  normalizeIngredient,
} = await import('../src/utils/ingredientUtils.js');
const apiClientMod = await import('../src/services/apiClient.js');
const authServiceMod = await import('../src/services/authService.js');
const recipeServiceMod = await import('../src/services/recipeService.js');

describe('Frontend Utility Unit Tests', () => {
  it('formats durations, total times, and difficulty badges accurately', () => {
    assert.equal(formatTime(25), '25 min');
    assert.equal(formatTime(60), '1 hr');
    assert.equal(formatTime(75), '1 hr 15 min');
    assert.equal(getTotalTime(10, 25), 35);
    assert.equal(getDifficultyClass('Easy'), 'badge-difficulty--easy');
    assert.equal(getDifficultyClass('Medium'), 'badge-difficulty--medium');
    assert.equal(getDifficultyClass('Hard'), 'badge-difficulty--hard');
  });

  it('applies fallback image once and prevents infinite onError loop', () => {
    const img = { src: 'https://broken.invalid/pic.jpg', dataset: {} };
    handleImageError({ currentTarget: img });
    assert.equal(img.src, FALLBACK_RECIPE_IMAGE);
    assert.equal(img.dataset.fallbackApplied, 'true');

    img.src = 'custom';
    handleImageError({ currentTarget: img });
    assert.equal(img.src, 'custom');
  });

  it('normalizes and scales ingredient lines across servings', () => {
    assert.equal(normalizeIngredient('  Sun-Dried Tomatoes! '), 'sun dried tomatoes');
    assert.equal(
      getIngredientDisplayName({ ingredient_name: 'Garlic', quantity: '4 cloves' }),
      'Garlic'
    );
    assert.equal(
      formatIngredientLine({ ingredient_name: 'Olive Oil', quantity: '2 tbsp' }, 1.5),
      '3 tbsp Olive Oil'
    );
  });
});

describe('Frontend API Client Error Handling', () => {
  it('reports friendly network error when server is unreachable', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => {
      throw new TypeError('fetch failed');
    };
    try {
      await assert.rejects(
        () => apiClientMod.apiRequest('/recipes'),
        (err) => err.status === 0 && /unable to reach/i.test(err.message)
      );
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('handles invalid non-JSON error responses cleanly', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => ({
      ok: false,
      status: 502,
      json: async () => {
        throw new SyntaxError('Unexpected token <');
      },
    });
    try {
      await assert.rejects(
        () => apiClientMod.apiRequest('/recipes'),
        (err) => err.status === 502 && /502/.test(err.message)
      );
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('triggers unauthorized handler when an active token receives HTTP 401', async () => {
    const originalFetch = globalThis.fetch;
    let triggered = false;
    apiClientMod.setUnauthorizedHandler(() => {
      triggered = true;
    });
    apiClientMod.setAuthToken('stale-token');

    globalThis.fetch = async () => ({
      ok: false,
      status: 401,
      json: async () => ({ success: false, message: 'Token expired' }),
    });

    try {
      await assert.rejects(() => apiClientMod.apiRequest('/auth/me'));
      assert.equal(triggered, true);
    } finally {
      globalThis.fetch = originalFetch;
      apiClientMod.setUnauthorizedHandler(null);
      apiClientMod.clearAuthToken();
    }
  });
});

describe('Frontend <-> Backend Full User Journey', () => {
  it('normalizes backend recipe payload cleanly for UI components', () => {
    const normalized = recipeServiceMod.normalizeRecipe({
      id: 42,
      user_id: 7,
      title: 'Saffron Risotto',
      description: 'Creamy northern Italian rice dish.',
      image: '/images/tuscan-garlic-pasta.jpg',
      cuisine: 'Italian',
      category: 'Mains',
      cooking_time: 35,
      difficulty: 'Medium',
      servings: 4,
      instructions: ['Toast rice', 'Ladle stock'],
      ingredients: [{ id: 1, ingredient_name: 'Arborio Rice', quantity: '300g' }],
      likesCount: 19,
      favoritesCount: 5,
      isLiked: true,
      isFavorited: false,
      author: { id: 7, name: 'Marco Rossi', profile_image: '' },
    });

    assert.equal(normalized.id, '42');
    assert.equal(normalized.cookTime, 35);
    assert.equal(normalized.likes, 19);
    assert.equal(normalized.isLiked, true);
    assert.equal(normalized.isFavorited, false);
    assert.equal(normalized.author.name, 'Marco Rossi');
    assert.equal(normalized.ingredients[0].ingredient_name, 'Arborio Rice');
  });

  it('executes complete user journey against live FoodieHub API on localhost:5000', async () => {
    const probe = await fetch('http://localhost:5000/api/health');
    assert.equal(probe.ok, true);

    const email = `e2e_${Date.now()}@foodiehub.dev`;
    const reg = await authServiceMod.registerUser({
      name: 'Journey Tester',
      email,
      password: 'Password123!',
    });
    assert.equal(reg.user.email, email);

    const list = await recipeServiceMod.fetchRecipes({ search: 'garlic', page: 1, limit: 6 });
    assert.ok(list.recipes.length >= 1);

    const detail = await recipeServiceMod.fetchRecipeById(list.recipes[0].id);
    assert.ok(detail.ingredients.length > 0);

    const created = await recipeServiceMod.createRecipe({
      title: 'E2E Lemon Garlic Greens',
      description: 'Quick sautéed greens finished with lemon zest and toasted garlic.',
      cuisine: 'Mediterranean',
      category: 'Healthy',
      cooking_time: 15,
      difficulty: 'Easy',
      servings: 2,
      image: '/images/avocado-burrata-toast.jpg',
      ingredients: [
        { quantity: '200g', ingredient_name: 'Spinach' },
        { quantity: '3 cloves', ingredient_name: 'Garlic' },
      ],
      instructions: ['Sauté garlic.', 'Wilt spinach and finish with lemon.'],
    });

    const edited = await recipeServiceMod.updateRecipe(created.id, {
      title: 'E2E Charred Lemon Garlic Greens',
      description: 'Updated sautéed greens finished with charred lemon and crispy garlic.',
      cuisine: 'Mediterranean',
      category: 'Healthy',
      cooking_time: 18,
      difficulty: 'Easy',
      servings: 3,
      image: '/images/avocado-burrata-toast.jpg',
      ingredients: [
        { quantity: '250g', ingredient_name: 'Spinach' },
        { quantity: '4 cloves', ingredient_name: 'Garlic' },
      ],
      instructions: ['Crisp garlic.', 'Wilt spinach and squeeze charred lemon.'],
    });
    assert.equal(edited.title, 'E2E Charred Lemon Garlic Greens');
    assert.equal(edited.cooking_time, 18);

    await recipeServiceMod.addFavoriteRecipe(created.id);
    await recipeServiceMod.likeRecipe(created.id);

    const matches = await recipeServiceMod.matchKitchenRecipes(['Spinach', 'Garlic']);
    assert.ok(matches.some((m) => m.recipe.id === created.id && m.matchPercentage === 100));

    authServiceMod.logoutUser();
    assert.equal(apiClientMod.getAuthToken(), '');

    await authServiceMod.loginUser({ email, password: 'Password123!' });
    const favs = await recipeServiceMod.fetchUserFavorites();
    assert.ok(favs.some((f) => f.id === created.id));

    await recipeServiceMod.deleteRecipe(created.id);
    authServiceMod.logoutUser();
  });
});
