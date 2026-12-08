import { Link } from 'react-router-dom';
import { Bookmark, ChefHat, Clock } from 'lucide-react';
import { useRecipeContext } from '../../context/RecipeContext';
import { formatTime, getDifficultyClass, getTotalTime, handleImageError } from '../../utils/formatTime';
import LikeButton from './LikeButton';

export default function RecipeCard({ recipe }) {
  const { isFavorite, toggleFavorite } = useRecipeContext();
  const saved = isFavorite(recipe.id);
  const totalMinutes = getTotalTime(recipe.prepTime, recipe.cookTime);

  const handleFavoriteClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggleFavorite(recipe.id);
  };

  return (
    <article className="recipe-card">
      <Link to={`/recipes/${recipe.id}`} className="recipe-card__link">
        <div className="recipe-card__media">
          <img
            src={recipe.image}
            alt={recipe.title}
            className="recipe-card__image"
            loading="lazy"
            decoding="async"
            onError={handleImageError}
          />
          <div className="recipe-card__top-overlay">
            <span className="recipe-card__category">{recipe.category}</span>
            <button
              type="button"
              className={`bookmark-btn ${saved ? 'bookmark-btn--active' : ''}`}
              onClick={handleFavoriteClick}
              aria-pressed={saved}
              aria-label={saved ? 'Remove from favorites' : 'Save to favorites'}
            >
              <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        <div className="recipe-card__body">
          <div className="recipe-card__meta-top">
            <span className="recipe-card__cuisine">{recipe.cuisine}</span>
            <span className={`badge-difficulty ${getDifficultyClass(recipe.difficulty)}`}>
              {recipe.difficulty}
            </span>
          </div>

          <h3 className="recipe-card__title">{recipe.title}</h3>
          <p className="recipe-card__subtitle">{recipe.subtitle || recipe.description}</p>

          <div className="recipe-card__footer">
            <div className="recipe-card__stats">
              <span className="recipe-card__stat">
                <Clock size={14} />
                {formatTime(totalMinutes)}
              </span>
              <span className="recipe-card__stat">
                <ChefHat size={14} />
                {recipe.author?.name || 'Community Chef'}
              </span>
            </div>

            <LikeButton recipeId={recipe.id} likes={recipe.likes} />
          </div>
        </div>
      </Link>
    </article>
  );
}
