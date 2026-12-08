import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Heart } from 'lucide-react';
import { useRecipeContext } from '../context/RecipeContext';
import RecipeGrid from '../components/recipes/RecipeGrid';
import SearchBar from '../components/common/SearchBar';
import Loading from '../components/common/Loading';

export default function Favorites() {
  const navigate = useNavigate();
  const { recipes, favoriteRecipes, likedIds, loading, favoritesLoading } = useRecipeContext();
  const [activeTab, setActiveTab] = useState('saved');
  const [search, setSearch] = useState('');

  const likedRecipes = useMemo(
    () => recipes.filter((recipe) => likedIds.includes(String(recipe.id))),
    [recipes, likedIds]
  );

  const displayedRecipes = useMemo(() => {
    const source = activeTab === 'saved' ? favoriteRecipes : likedRecipes;
    const q = search.trim().toLowerCase();
    if (!q) return source;
    return source.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
    );
  }, [activeTab, favoriteRecipes, likedRecipes, search]);

  return (
    <div className="container page-section">
      <header className="page-header">
        <span className="eyebrow">
          <Bookmark size={14} />
          Personal Cookbook
        </span>
        <h1 className="page-title">Your Saved Collection</h1>
        <p className="page-subtitle">
          Keep weeknight staples, weekend projects, and liked community dishes synced to your
          account.
        </p>
      </header>

      <div className="favorites-bar">
        <div className="match-tabs" role="tablist" aria-label="Collection tabs">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'saved'}
            className={`match-tab ${activeTab === 'saved' ? 'match-tab--active' : ''}`}
            onClick={() => setActiveTab('saved')}
          >
            <Bookmark size={14} />
            Saved ({favoriteRecipes.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'liked'}
            className={`match-tab ${activeTab === 'liked' ? 'match-tab--active' : ''}`}
            onClick={() => setActiveTab('liked')}
          >
            <Heart size={14} />
            Liked ({likedRecipes.length})
          </button>
        </div>

        <div className="favorites-bar__search">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Filter your saved recipes..."
          />
        </div>
      </div>

      {loading || favoritesLoading ? (
        <Loading variant="grid" count={3} message="Loading your personal cookbook..." />
      ) : (
        <RecipeGrid
          recipes={displayedRecipes}
          emptyProps={{
            icon: activeTab === 'saved' ? Bookmark : Heart,
            title:
              activeTab === 'saved'
                ? 'No saved recipes yet'
                : 'No liked recipes yet',
            description:
              activeTab === 'saved'
                ? 'Tap the bookmark icon on any recipe card to add it to your personal cookbook.'
                : 'Tap the heart button on recipes you love to keep track of them here.',
            actionLabel: 'Explore Recipes',
            onAction: () => navigate('/explore'),
          }}
        />
      )}
    </div>
  );
}
