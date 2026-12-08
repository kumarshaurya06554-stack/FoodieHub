import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Compass, SlidersHorizontal } from 'lucide-react';
import { useRecipes } from '../hooks/useRecipes';
import { fetchRecipes } from '../services/recipeService';
import SearchBar from '../components/common/SearchBar';
import CategoryFilter from '../components/common/CategoryFilter';
import RecipeGrid from '../components/recipes/RecipeGrid';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';

const PAGE_LIMIT = 6;

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get('q') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(() => searchParams.get('q') || '');
  const [category, setCategory] = useState(() => searchParams.get('category') || 'All');
  const [cuisine, setCuisine] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [maxCookingTime, setMaxCookingTime] = useState('All');
  const [sortBy, setSortBy] = useState('popular');
  const [page, setPage] = useState(1);

  const [results, setResults] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { recipes: contextRecipes, cuisines } = useRecipes();

  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    const catParam = searchParams.get('category') || 'All';
    setSearch(qParam);
    setDebouncedSearch(qParam);
    setCategory(catParam);
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadExploreRecipes = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchRecipes(
          {
            search: debouncedSearch,
            category,
            cuisine,
            difficulty,
            maxCookingTime,
            sort: sortBy,
            page,
            limit: PAGE_LIMIT,
          },
          { signal }
        );
        setResults(data.recipes);
        setPagination(data.pagination);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to load recipes.');
      } finally {
        setLoading(false);
      }
    },
    [debouncedSearch, category, cuisine, difficulty, maxCookingTime, sortBy, page]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadExploreRecipes(controller.signal);
    return () => controller.abort();
  }, [loadExploreRecipes]);

  // Keep local likes/favorites in sync with RecipeContext optimistic updates
  const syncedResults = useMemo(() => {
    const contextMap = new Map(contextRecipes.map((r) => [String(r.id), r]));
    return results.map((item) => {
      const latest = contextMap.get(String(item.id));
      return latest
        ? {
            ...item,
            likes: latest.likes,
            isLiked: latest.isLiked,
            isFavorited: latest.isFavorited,
          }
        : item;
    });
  }, [results, contextRecipes]);

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    setPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (nextCategory === 'All') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', nextCategory);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const resetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setCategory('All');
    setCuisine('All');
    setDifficulty('All');
    setMaxCookingTime('All');
    setSortBy('popular');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    category !== 'All' ||
    cuisine !== 'All' ||
    difficulty !== 'All' ||
    maxCookingTime !== 'All';

  return (
    <div className="container page-section">
      <header className="page-header">
        <span className="eyebrow">
          <Compass size={14} />
          Recipe Archive
        </span>
        <h1 className="page-title">Explore Community Recipes</h1>
        <p className="page-subtitle">
          Search across dish titles and ingredients, or filter by cuisine, difficulty, and cooking
          time.
        </p>
      </header>

      <div className="explore-toolbar">
        <SearchBar value={search} onChange={setSearch} />

        <div className="explore-toolbar__filters">
          <CategoryFilter selectedCategory={category} onSelectCategory={handleCategoryChange} />

          <div className="explore-selects">
            <label className="select-pill">
              <SlidersHorizontal size={14} />
              <select
                value={cuisine}
                onChange={(e) => {
                  setCuisine(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by cuisine"
              >
                {cuisines.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Cuisines' : c}
                  </option>
                ))}
              </select>
            </label>

            <label className="select-pill">
              <select
                value={difficulty}
                onChange={(e) => {
                  setDifficulty(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by difficulty"
              >
                <option value="All">All Levels</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </label>

            <label className="select-pill">
              <select
                value={maxCookingTime}
                onChange={(e) => {
                  setMaxCookingTime(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by cooking time"
              >
                <option value="All">Any Time</option>
                <option value="15">Under 15 min</option>
                <option value="30">Under 30 min</option>
                <option value="45">Under 45 min</option>
              </select>
            </label>

            <label className="select-pill">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort recipes"
              >
                <option value="popular">Most Popular</option>
                <option value="quickest">Quickest Time</option>
                <option value="newest">Newest First</option>
              </select>
            </label>
          </div>
        </div>

        <div className="explore-summary">
          <span>
            Showing <strong>{syncedResults.length}</strong> of{' '}
            <strong>{pagination.total}</strong>{' '}
            {pagination.total === 1 ? 'recipe' : 'recipes'}
          </span>
          {hasActiveFilters && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={resetFilters}>
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <Loading variant="grid" count={6} message="Fetching recipes from FoodieHub..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={() => loadExploreRecipes()} />
      ) : (
        <>
          <RecipeGrid
            recipes={syncedResults}
            emptyProps={{
              title: 'No matching recipes found',
              description: 'Try searching a broader ingredient or resetting your active filters.',
              actionLabel: 'Reset Filters',
              onAction: resetFilters,
            }}
          />

          {pagination.totalPages > 1 && (
            <nav className="pagination" aria-label="Recipe pagination">
              <button
                type="button"
                className="btn btn--outline btn--sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <span className="pagination__info">
                Page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages}</strong>
              </span>

              <button
                type="button"
                className="btn btn--outline btn--sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              >
                Next
                <ChevronRight size={16} />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
