import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookOpenCheck, Pencil, PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRecipeContext } from '../context/RecipeContext';
import { useToast } from '../context/ToastContext';
import { fetchRecipeById } from '../services/recipeService';
import RecipeForm from '../components/recipes/RecipeForm';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';

export default function CreateRecipe() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addRecipe, editRecipe } = useRecipeContext();
  const { showToast } = useToast();

  const [initialRecipe, setInitialRecipe] = useState(null);
  const [loadingRecipe, setLoadingRecipe] = useState(isEditMode);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (!isEditMode) {
      setInitialRecipe(null);
      setLoadingRecipe(false);
      setLoadError('');
      return;
    }

    const controller = new AbortController();
    setLoadingRecipe(true);
    setLoadError('');

    fetchRecipeById(id, { signal: controller.signal })
      .then((recipe) => {
        if (user && Number(user.id) !== Number(recipe.userId)) {
          setLoadError('You can only edit recipes that you created.');
          return;
        }
        setInitialRecipe(recipe);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setLoadError(err.message || 'Unable to load recipe for editing.');
      })
      .finally(() => setLoadingRecipe(false));

    return () => controller.abort();
  }, [id, isEditMode, user]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      const saved = isEditMode
        ? await editRecipe(id, payload)
        : await addRecipe(payload);
      navigate(`/recipes/${saved.id}`);
    } catch (err) {
      const message =
        err.message || (isEditMode ? 'Unable to update your recipe.' : 'Unable to publish your recipe.');
      setServerError(message);
      showToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingRecipe) {
    return (
      <div className="container page-section">
        <Loading message="Loading recipe editor..." />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="container page-section">
        <ErrorMessage title="Cannot edit recipe" message={loadError} />
        <div className="center-action">
          <Link to={id ? `/recipes/${id}` : '/explore'} className="btn btn--primary">
            Back to Recipe
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section">
      <header className="page-header">
        <span className="eyebrow">
          {isEditMode ? <Pencil size={14} /> : <PlusCircle size={14} />}
          {isEditMode ? 'Edit Recipe' : 'Contribute'}
        </span>
        <h1 className="page-title">
          {isEditMode ? 'Update Your Recipe' : 'Share a Recipe With FoodieHub'}
        </h1>
        <p className="page-subtitle">
          {isEditMode
            ? 'Refine ingredients, timings, or cooking steps and save changes directly to SQLite.'
            : 'Publish your favorite weeknight staple or heirloom dessert directly to the community database.'}
        </p>
      </header>

      {serverError && (
        <div className="auth-alert" role="alert" style={{ marginBottom: '1.5rem' }}>
          {serverError}
        </div>
      )}

      <div className="create-layout">
        <RecipeForm
          onSubmit={handleSubmit}
          isSubmitting={submitting}
          initialValues={initialRecipe}
          submitLabel={isEditMode ? 'Save Changes' : 'Publish to FoodieHub'}
          submittingLabel={isEditMode ? 'Saving Changes...' : 'Publishing Recipe...'}
        />

        <aside className="create-tips">
          <div className="tips-card">
            <div className="tips-card__header">
              <BookOpenCheck size={20} />
              <h2>Editorial Guidelines</h2>
            </div>
            <ul className="tips-card__list">
              <li>
                <strong>Clear ingredient names:</strong> Keep base names simple (e.g.
                &ldquo;Garlic&rdquo;, &ldquo;Salmon Fillet&rdquo;) so What&apos;s in My Kitchen can
                match your recipe accurately.
              </li>
              <li>
                <strong>Actionable steps:</strong> Include sensory cues like &ldquo;until golden at
                the edges&rdquo; or &ldquo;about 3 minutes&rdquo; so every cook succeeds.
              </li>
              <li>
                <strong>Honest timings:</strong> Enter total active &amp; cook duration in minutes.
              </li>
              <li>
                <strong>Saved to your profile:</strong> Recipes you publish are stored in SQLite
                under your account.
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
