import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChefHat, Sparkles } from 'lucide-react';
import { useRecipeContext } from '../context/RecipeContext';
import { matchKitchenRecipes } from '../services/recipeService';
import IngredientSelector from '../components/kitchen/IngredientSelector';
import KitchenRecipeResults from '../components/kitchen/KitchenRecipeResults';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';

export default function MyKitchen() {
  const {
    kitchenIngredients,
    toggleKitchenIngredient,
    clearKitchenIngredients,
  } = useRecipeContext();

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [matchMode, setMatchMode] = useState('all');

  const runKitchenMatch = useCallback(
    async (signal) => {
      if (kitchenIngredients.length === 0) {
        setMatches([]);
        setError(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const data = await matchKitchenRecipes(kitchenIngredients, { signal });
        setMatches(data);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to match kitchen ingredients right now.');
      } finally {
        setLoading(false);
      }
    },
    [kitchenIngredients]
  );

  useEffect(() => {
    const controller = new AbortController();
    runKitchenMatch(controller.signal);
    return () => controller.abort();
  }, [runKitchenMatch]);

  const visibleMatches = useMemo(() => {
    if (matchMode === 'ready') {
      return matches.filter((m) => m.missingIngredients.length === 0);
    }
    if (matchMode === 'almost') {
      return matches.filter((m) => m.missingIngredients.length <= 2);
    }
    return matches;
  }, [matches, matchMode]);

  const readyCount = useMemo(
    () => matches.filter((m) => m.missingIngredients.length === 0).length,
    [matches]
  );

  return (
    <div className="container page-section">
      <header className="page-header">
        <span className="eyebrow eyebrow--olive">
          <ChefHat size={14} />
          Smart Pantry Engine
        </span>
        <h1 className="page-title">What&apos;s in My Kitchen?</h1>
        <p className="page-subtitle">
          Select the ingredients you already have to query SQLite recipes ranked by highest match
          percentage—plus exactly what is missing.
        </p>
      </header>

      <div className="kitchen-layout">
        <IngredientSelector
          selectedIngredients={kitchenIngredients}
          onToggleIngredient={toggleKitchenIngredient}
          onClearAll={clearKitchenIngredients}
        />

        <div className="kitchen-results-col">
          <div className="kitchen-results-header">
            <div className="kitchen-results-header__count">
              <Sparkles size={17} />
              <span>
                <strong>{visibleMatches.length}</strong>{' '}
                {visibleMatches.length === 1 ? 'recipe match' : 'recipe matches'}
                {readyCount > 0 && ` (${readyCount} ready to cook)`}
              </span>
            </div>

            <div className="match-tabs" role="tablist" aria-label="Filter kitchen matches">
              <button
                type="button"
                role="tab"
                aria-selected={matchMode === 'all'}
                className={`match-tab ${matchMode === 'all' ? 'match-tab--active' : ''}`}
                onClick={() => setMatchMode('all')}
              >
                All Matches
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={matchMode === 'ready'}
                className={`match-tab ${matchMode === 'ready' ? 'match-tab--active' : ''}`}
                onClick={() => setMatchMode('ready')}
              >
                100% Ready
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={matchMode === 'almost'}
                className={`match-tab ${matchMode === 'almost' ? 'match-tab--active' : ''}`}
                onClick={() => setMatchMode('almost')}
              >
                Missing &le; 2
              </button>
            </div>
          </div>

          {loading ? (
            <Loading message="Matching your pantry ingredients..." />
          ) : error ? (
            <ErrorMessage message={error} onRetry={() => runKitchenMatch()} />
          ) : (
            <KitchenRecipeResults
              matches={visibleMatches}
              selectedCount={kitchenIngredients.length}
              onClearIngredients={clearKitchenIngredients}
            />
          )}
        </div>
      </div>
    </div>
  );
}
