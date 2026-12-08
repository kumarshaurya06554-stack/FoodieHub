import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChefHat,
  Clock,
  Pencil,
  Printer,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRecipeContext } from '../context/RecipeContext';
import { useToast } from '../context/ToastContext';
import { fetchRecipeById } from '../services/recipeService';
import { formatTime, getDifficultyClass, handleImageError } from '../utils/formatTime';
import IngredientChecklist from '../components/recipes/IngredientChecklist';
import LikeButton from '../components/recipes/LikeButton';
import RecipeCard from '../components/recipes/RecipeCard';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';

export default function RecipeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { recipes, isFavorite, toggleFavorite, removeRecipe } = useRecipeContext();

  const [fetchedRecipe, setFetchedRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [servings, setServings] = useState(2);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setCompletedSteps([]);

    fetchRecipeById(id, { signal: controller.signal })
      .then((data) => {
        setFetchedRecipe(data);
        setServings(data.servings || 2);
        document.title = `${data.title} — FoodieHub`;
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Recipe not found.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [id]);

  // Keep likes and favorite state synchronized with RecipeContext
  const recipe = useMemo(() => {
    if (!fetchedRecipe) return null;
    const latest = recipes.find((r) => String(r.id) === String(fetchedRecipe.id));
    return latest
      ? {
          ...fetchedRecipe,
          likes: latest.likes,
          isLiked: latest.isLiked,
          isFavorited: latest.isFavorited,
        }
      : fetchedRecipe;
  }, [fetchedRecipe, recipes]);

  const relatedRecipes = useMemo(() => {
    if (!recipe) return [];
    return recipes
      .filter((item) => String(item.id) !== String(recipe.id))
      .sort((a, b) => {
        const aMatch = a.category === recipe.category || a.cuisine === recipe.cuisine ? 1 : 0;
        const bMatch = b.category === recipe.category || b.cuisine === recipe.cuisine ? 1 : 0;
        return bMatch - aMatch;
      })
      .slice(0, 3);
  }, [recipes, recipe]);

  if (loading) {
    return (
      <div className="container page-section">
        <Loading variant="detail" message="Opening recipe journal..." />
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="container page-section">
        <ErrorMessage
          title="Recipe not found"
          message={error || 'This recipe may have been removed or the link is incorrect.'}
        />
        <div className="center-action">
          <Link to="/explore" className="btn btn--primary">
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const saved = isFavorite(recipe.id);
  const isOwner = Boolean(user && Number(user.id) === Number(recipe.userId));

  const toggleStep = (index) => {
    setCompletedSteps((prev) =>
      prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]
    );
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to permanently delete this recipe?')) {
      return;
    }
    setDeleting(true);
    try {
      await removeRecipe(recipe.id);
      navigate('/explore', { replace: true });
    } catch (err) {
      showToast(err.message || 'Unable to delete recipe.', 'error');
      setDeleting(false);
    }
  };

  return (
    <article className="container page-section recipe-detail">
      <div className="recipe-detail__nav">
        <Link to="/explore" className="back-link">
          <ArrowLeft size={16} />
          Back to Explore
        </Link>

        <div className="recipe-detail__actions">
          <LikeButton recipeId={recipe.id} likes={recipe.likes} showLabel size="md" />
          <button
            type="button"
            className={`btn btn--sm ${saved ? 'btn--secondary' : 'btn--outline'}`}
            onClick={() => toggleFavorite(recipe.id)}
          >
            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
            {saved ? 'Saved' : 'Save Recipe'}
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm no-print"
            onClick={() => window.print()}
          >
            <Printer size={16} />
            Print
          </button>
          {isOwner && (
            <>
              <Link
                to={`/recipes/${recipe.id}/edit`}
                className="btn btn--outline btn--sm no-print"
              >
                <Pencil size={15} />
                Edit
              </Link>
              <button
                type="button"
                className="btn btn--ghost btn--sm btn--danger no-print"
                onClick={handleDelete}
                disabled={deleting}
              >
                <Trash2 size={15} />
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </>
          )}
        </div>
      </div>

      <header className="recipe-detail__header">
        <div className="recipe-detail__badges">
          <span className="recipe-card__category">{recipe.category}</span>
          <span className="recipe-card__cuisine">{recipe.cuisine}</span>
          <span className={`badge-difficulty ${getDifficultyClass(recipe.difficulty)}`}>
            {recipe.difficulty}
          </span>
        </div>

        <h1 className="recipe-detail__title">{recipe.title}</h1>
        <p className="recipe-detail__description">{recipe.description}</p>

        <div className="recipe-detail__author">
          <span className="author-avatar" aria-hidden="true">
            <ChefHat size={18} />
          </span>
          <div>
            <strong>{recipe.author?.name || 'Community Chef'}</strong>
            <span>
              {recipe.author?.role || 'Community Cook'} &middot;{' '}
              {recipe.author?.handle || '@foodiehub'}
            </span>
          </div>
        </div>
      </header>

      <div className="recipe-detail__hero-wrap">
        <img
          src={recipe.image}
          alt={recipe.title}
          className="recipe-detail__hero"
          decoding="async"
          fetchPriority="high"
          onError={handleImageError}
        />
      </div>

      <div className="recipe-meta-strip">
        <div className="recipe-meta-strip__item">
          <Clock size={18} />
          <div>
            <span>Cooking Time</span>
            <strong>{formatTime(recipe.cooking_time)}</strong>
          </div>
        </div>
        <div className="recipe-meta-strip__item">
          <ChefHat size={18} />
          <div>
            <span>Difficulty</span>
            <strong>{recipe.difficulty}</strong>
          </div>
        </div>
        <div className="recipe-meta-strip__item">
          <Users size={18} />
          <div>
            <span>Yield</span>
            <strong>{servings} servings</strong>
          </div>
        </div>
        <div className="recipe-meta-strip__item">
          <Bookmark size={18} />
          <div>
            <span>Cuisine</span>
            <strong>{recipe.cuisine}</strong>
          </div>
        </div>
      </div>

      <div className="recipe-detail__content">
        <aside className="recipe-detail__sidebar">
          <IngredientChecklist
            ingredients={recipe.ingredients}
            baseServings={recipe.servings}
            servings={servings}
            onChangeServings={setServings}
          />

          {recipe.tags?.length > 0 && (
            <div className="tag-cloud">
              {recipe.tags.map((tag) => (
                <Link
                  key={tag}
                  to={`/explore?q=${encodeURIComponent(tag)}`}
                  className="tag-pill"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </aside>

        <section className="recipe-detail__method" aria-label="Cooking instructions">
          <h2 className="method-title">Preparation &amp; Method</h2>
          <ol className="method-steps">
            {recipe.instructions.map((step, index) => {
              const done = completedSteps.includes(index);
              return (
                <li
                  key={index}
                  className={`method-step ${done ? 'method-step--done' : ''}`}
                  onClick={() => toggleStep(index)}
                >
                  <button
                    type="button"
                    className="method-step__num"
                    aria-pressed={done}
                    aria-label={`Mark step ${index + 1} complete`}
                  >
                    {done ? <Check size={16} strokeWidth={3} /> : index + 1}
                  </button>
                  <p className="method-step__text">{step}</p>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      {relatedRecipes.length > 0 && (
        <section className="related-section">
          <h2 className="section-title">More From the Community</h2>
          <div className="recipe-grid">
            {relatedRecipes.map((item) => (
              <RecipeCard key={item.id} recipe={item} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
