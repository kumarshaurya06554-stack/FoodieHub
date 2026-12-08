import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChefHat, Clock, Flame, PlusCircle, Sparkles } from 'lucide-react';
import { useRecipes } from '../hooks/useRecipes';
import { formatTime, getTotalTime, handleImageError } from '../utils/formatTime';
import SearchBar from '../components/common/SearchBar';
import CategoryFilter from '../components/common/CategoryFilter';
import RecipeGrid from '../components/recipes/RecipeGrid';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';

export default function Home() {
  const navigate = useNavigate();
  const [heroSearch, setHeroSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const { recipes, filteredRecipes, loading, error, refreshRecipes } = useRecipes({
    category: activeCategory,
    sortBy: 'popular',
  });

  const spotlight = recipes.find((r) => r.featured) || recipes[0];
  const communityPick = filteredRecipes.slice(0, 6);

  const handleHeroSearch = (query) => {
    const trimmed = query.trim();
    navigate(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore');
  };

  return (
    <div className="page-home">
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__content">
            <span className="eyebrow">
              <Sparkles size={14} />
              Seasonal Community Table
            </span>
            <h1 className="hero__title">
              Thoughtful recipes shared by home cooks, built for real kitchens.
            </h1>
            <p className="hero__subtitle">
              Discover vibrant seasonal dishes, check off ingredients as you prep, or match meals
              instantly with what is already sitting in your pantry.
            </p>

            <div className="hero__search">
              <SearchBar
                value={heroSearch}
                onChange={setHeroSearch}
                onSubmit={handleHeroSearch}
                placeholder="Search pasta, salmon, garlic, Italian..."
                size="lg"
              />
            </div>

            <div className="hero__actions">
              <Link to="/kitchen" className="btn btn--secondary">
                <ChefHat size={17} />
                What&apos;s in My Kitchen?
              </Link>
              <Link to="/create" className="btn btn--outline">
                <PlusCircle size={17} />
                Share Your Recipe
              </Link>
            </div>
          </div>

          {spotlight && (
            <Link to={`/recipes/${spotlight.id}`} className="hero__spotlight">
              <div className="hero__spotlight-media">
                <img
                  src={spotlight.image}
                  alt={spotlight.title}
                  decoding="async"
                  fetchPriority="high"
                  onError={handleImageError}
                />
                <span className="hero__spotlight-tag">Editor&apos;s Pick</span>
              </div>
              <div className="hero__spotlight-body">
                <div className="hero__spotlight-meta">
                  <span>{spotlight.cuisine}</span>
                  <span>&middot;</span>
                  <span>
                    <Clock size={13} /> {formatTime(getTotalTime(spotlight.prepTime, spotlight.cookTime))}
                  </span>
                </div>
                <h2 className="hero__spotlight-title">{spotlight.title}</h2>
                <p className="hero__spotlight-desc">{spotlight.subtitle}</p>
                <span className="hero__spotlight-cta">
                  Cook this dish <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="kitchen-banner">
            <div className="kitchen-banner__copy">
              <span className="eyebrow eyebrow--olive">
                <ChefHat size={14} />
                Smart Pantry Matcher
              </span>
              <h2 className="kitchen-banner__title">
                Have garlic, eggs, or tomatoes on the counter?
              </h2>
              <p className="kitchen-banner__text">
                Select ingredients from your fridge and pantry to immediately see which community
                recipes you can make tonight—and what few items are missing.
              </p>
            </div>
            <Link to="/kitchen" className="btn btn--primary btn--lg">
              Open My Kitchen
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">
                <Flame size={14} />
                Community Favorites
              </span>
              <h2 className="section-title">Trending in the FoodieHub Kitchen</h2>
            </div>

            <Link to="/explore" className="section-link">
              View all recipes <ArrowRight size={16} />
            </Link>
          </div>

          <div className="section-filter">
            <CategoryFilter
              selectedCategory={activeCategory}
              onSelectCategory={setActiveCategory}
            />
          </div>

          {loading ? (
            <Loading variant="grid" count={6} message="Setting the FoodieHub table..." />
          ) : error ? (
            <ErrorMessage message={error} onRetry={refreshRecipes} />
          ) : (
            <RecipeGrid
              recipes={communityPick}
              emptyProps={{
                title: `No recipes in ${activeCategory} yet`,
                description: 'Try selecting another category or be the first to share one!',
                actionLabel: 'Show All Recipes',
                onAction: () => setActiveCategory('All'),
              }}
            />
          )}
        </div>
      </section>
    </div>
  );
}
