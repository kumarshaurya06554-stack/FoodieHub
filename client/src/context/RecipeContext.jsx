import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  addFavoriteRecipe,
  createRecipe as createRecipeApi,
  deleteRecipe as deleteRecipeApi,
  fetchRecipes,
  fetchUserFavorites,
  likeRecipe,
  removeFavoriteRecipe,
  unlikeRecipe,
  updateRecipe as updateRecipeApi,
} from '../services/recipeService';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const RecipeContext = createContext(null);

const KITCHEN_STORAGE_KEY = 'foodiehub_kitchen_ingredients_v1';

function readStoredKitchenIngredients() {
  try {
    const raw = window.localStorage.getItem(KITCHEN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : ['Tomato', 'Onion', 'Garlic'];
  } catch {
    return ['Tomato', 'Onion', 'Garlic'];
  }
}

export function RecipeProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();

  const [recipes, setRecipes] = useState([]);
  const [favoriteRecipes, setFavoriteRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pendingIds, setPendingIds] = useState([]);
  const [kitchenIngredients, setKitchenIngredients] = useState(() =>
    readStoredKitchenIngredients()
  );

  const loadRecipes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchRecipes({ limit: 50, sort: 'popular' });
      setRecipes(result.recipes);
    } catch (err) {
      setError(err.message || 'Unable to load recipes right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadFavorites = useCallback(async () => {
    if (!isAuthenticated) {
      setFavoriteRecipes([]);
      return [];
    }

    setFavoritesLoading(true);
    try {
      const items = await fetchUserFavorites();
      setFavoriteRecipes(items);
      return items;
    } catch (err) {
      showToast(err.message || 'Could not load your saved recipes.', 'error');
      return [];
    } finally {
      setFavoritesLoading(false);
    }
  }, [isAuthenticated, showToast]);

  useEffect(() => {
    loadRecipes();
  }, [loadRecipes, user?.id]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  useEffect(() => {
    try {
      window.localStorage.setItem(KITCHEN_STORAGE_KEY, JSON.stringify(kitchenIngredients));
    } catch {
      // Ignore storage errors
    }
  }, [kitchenIngredients]);

  const favoriteIds = useMemo(() => {
    const ids = new Set(favoriteRecipes.map((r) => String(r.id)));
    for (const r of recipes) {
      if (r.isFavorited) ids.add(String(r.id));
    }
    return Array.from(ids);
  }, [favoriteRecipes, recipes]);

  const likedIds = useMemo(
    () => recipes.filter((r) => r.isLiked).map((r) => String(r.id)),
    [recipes]
  );

  const isFavorite = useCallback(
    (recipeId) => favoriteIds.includes(String(recipeId)),
    [favoriteIds]
  );

  const isLiked = useCallback(
    (recipeId) => likedIds.includes(String(recipeId)),
    [likedIds]
  );

  const toggleFavorite = useCallback(
    async (recipeId) => {
      const targetId = String(recipeId);
      if (!isAuthenticated) {
        showToast('Please sign in to save recipes to your cookbook.', 'info');
        return false;
      }

      if (pendingIds.includes(`fav-${targetId}`)) return false;

      const currentlySaved = isFavorite(targetId);
      const prevRecipes = recipes;
      const prevFavs = favoriteRecipes;

      setPendingIds((prev) => [...prev, `fav-${targetId}`]);

      // Optimistic update
      setRecipes((prev) =>
        prev.map((r) =>
          String(r.id) === targetId ? { ...r, isFavorited: !currentlySaved } : r
        )
      );
      if (currentlySaved) {
        setFavoriteRecipes((prev) => prev.filter((r) => String(r.id) !== targetId));
      } else {
        const match = recipes.find((r) => String(r.id) === targetId);
        if (match) {
          setFavoriteRecipes((prev) => [{ ...match, isFavorited: true }, ...prev]);
        }
      }

      try {
        if (currentlySaved) {
          await removeFavoriteRecipe(targetId);
          showToast('Removed from saved recipes.', 'info');
        } else {
          await addFavoriteRecipe(targetId);
          showToast('Saved to your cookbook!', 'success');
        }
        return true;
      } catch (err) {
        // Revert optimistic update on failure
        setRecipes(prevRecipes);
        setFavoriteRecipes(prevFavs);
        showToast(err.message || 'Unable to update favorites.', 'error');
        return false;
      } finally {
        setPendingIds((prev) => prev.filter((key) => key !== `fav-${targetId}`));
      }
    },
    [isAuthenticated, pendingIds, isFavorite, recipes, favoriteRecipes, showToast]
  );

  const toggleLike = useCallback(
    async (recipeId) => {
      const targetId = String(recipeId);
      if (!isAuthenticated) {
        showToast('Please sign in to like community recipes.', 'info');
        return false;
      }

      if (pendingIds.includes(`like-${targetId}`)) return false;

      const currentlyLiked = isLiked(targetId);
      const prevRecipes = recipes;
      const prevFavs = favoriteRecipes;

      setPendingIds((prev) => [...prev, `like-${targetId}`]);

      const applyOptimistic = (list) =>
        list.map((r) => {
          if (String(r.id) !== targetId) return r;
          return {
            ...r,
            isLiked: !currentlyLiked,
            likes: Math.max(0, (r.likes || 0) + (currentlyLiked ? -1 : 1)),
          };
        });

      setRecipes(applyOptimistic);
      setFavoriteRecipes(applyOptimistic);

      try {
        const res = currentlyLiked
          ? await unlikeRecipe(targetId)
          : await likeRecipe(targetId);

        const syncCount = (list) =>
          list.map((r) =>
            String(r.id) === targetId
              ? { ...r, isLiked: res.isLiked, likes: res.likesCount }
              : r
          );
        setRecipes(syncCount);
        setFavoriteRecipes(syncCount);
        return true;
      } catch (err) {
        // Revert optimistic update on failure
        setRecipes(prevRecipes);
        setFavoriteRecipes(prevFavs);
        showToast(err.message || 'Unable to update like.', 'error');
        return false;
      } finally {
        setPendingIds((prev) => prev.filter((key) => key !== `like-${targetId}`));
      }
    },
    [isAuthenticated, pendingIds, isLiked, recipes, favoriteRecipes, showToast]
  );

  const addRecipe = useCallback(
    async (payload) => {
      const created = await createRecipeApi(payload);
      setRecipes((prev) => [created, ...prev]);
      showToast('Recipe published to FoodieHub!', 'success');
      return created;
    },
    [showToast]
  );

  const editRecipe = useCallback(
    async (recipeId, payload) => {
      const targetId = String(recipeId);
      const updated = await updateRecipeApi(targetId, payload);
      const replaceRecipe = (list) =>
        list.map((r) => (String(r.id) === targetId ? updated : r));
      setRecipes(replaceRecipe);
      setFavoriteRecipes(replaceRecipe);
      showToast('Recipe updated!', 'success');
      return updated;
    },
    [showToast]
  );

  const removeRecipe = useCallback(
    async (recipeId) => {
      const targetId = String(recipeId);
      await deleteRecipeApi(targetId);
      setRecipes((prev) => prev.filter((r) => String(r.id) !== targetId));
      setFavoriteRecipes((prev) => prev.filter((r) => String(r.id) !== targetId));
      showToast('Recipe deleted.', 'info');
    },
    [showToast]
  );

  const toggleKitchenIngredient = useCallback((ingredient) => {
    const trimmed = ingredient.trim();
    if (!trimmed) return;
    const normalized = trimmed.toLowerCase();

    setKitchenIngredients((prev) => {
      const exists = prev.some((item) => item.toLowerCase() === normalized);
      return exists
        ? prev.filter((item) => item.toLowerCase() !== normalized)
        : [...prev, trimmed];
    });
  }, []);

  const clearKitchenIngredients = useCallback(() => {
    setKitchenIngredients([]);
  }, []);

  const value = useMemo(
    () => ({
      recipes,
      loading,
      favoritesLoading,
      error,
      favoriteIds,
      favoriteRecipes,
      likedIds,
      kitchenIngredients,
      isFavorite,
      isLiked,
      toggleFavorite,
      toggleLike,
      addRecipe,
      editRecipe,
      removeRecipe,
      setKitchenIngredients,
      toggleKitchenIngredient,
      clearKitchenIngredients,
      refreshRecipes: loadRecipes,
      refreshFavorites: loadFavorites,
    }),
    [
      recipes,
      loading,
      favoritesLoading,
      error,
      favoriteIds,
      favoriteRecipes,
      likedIds,
      kitchenIngredients,
      isFavorite,
      isLiked,
      toggleFavorite,
      toggleLike,
      addRecipe,
      editRecipe,
      removeRecipe,
      toggleKitchenIngredient,
      clearKitchenIngredients,
      loadRecipes,
      loadFavorites,
    ]
  );

  return <RecipeContext.Provider value={value}>{children}</RecipeContext.Provider>;
}

export function useRecipeContext() {
  const context = useContext(RecipeContext);
  if (!context) {
    throw new Error('useRecipeContext must be used inside a RecipeProvider');
  }
  return context;
}
