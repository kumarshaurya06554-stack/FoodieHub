import { Link } from 'react-router-dom';
import { ArrowRight, ChefHat, Clock, Sparkles } from 'lucide-react';
import { formatTime, getTotalTime, handleImageError } from '../../utils/formatTime';
import MissingIngredients from './MissingIngredients';
import EmptyState from '../common/EmptyState';

export default function KitchenRecipeResults({
  matches = [],
  selectedCount = 0,
  onClearIngredients,
}) {
  if (selectedCount === 0) {
    return (
      <EmptyState
        icon={ChefHat}
        title="Select ingredients to start matching"
        description="Pick items from your pantry basket on the left and we will instantly rank recipes you can cook right now."
      />
    );
  }

  if (matches.length === 0) {
    return (
      <EmptyState
        icon={Sparkles}
        title="No recipe matches yet"
        description="Try adding a staple like Garlic, Olive Oil, Eggs, Tomato, or Onion to discover dishes."
        actionLabel="Clear Selection"
        onAction={onClearIngredients}
      />
    );
  }

  return (
    <div className="kitchen-results">
      {matches.map((entry) => {
        const {
          recipe,
          availableIngredients,
          matchedIngredients,
          missingIngredients = [],
          matchPercentage = 0,
        } = entry;

        const haveList = availableIngredients || matchedIngredients || [];
        const readyToCook = missingIngredients.length === 0;
        const totalTime = getTotalTime(recipe.prepTime, recipe.cookTime);

        return (
          <article
            key={recipe.id}
            className={`kitchen-match-card ${readyToCook ? 'kitchen-match-card--ready' : ''}`}
          >
            <div className="kitchen-match-card__media">
              <img
                src={recipe.image}
                alt={recipe.title}
                loading="lazy"
                onError={handleImageError}
              />
              <span
                className={`match-badge ${
                  readyToCook ? 'match-badge--ready' : 'match-badge--partial'
                }`}
              >
                {readyToCook ? '100% Ready to Cook' : `${matchPercentage}% Match`}
              </span>
            </div>

            <div className="kitchen-match-card__body">
              <div className="kitchen-match-card__top">
                <span className="recipe-card__cuisine">
                  {recipe.cuisine} &middot; {recipe.category}
                </span>
                <span className="recipe-card__stat">
                  <Clock size={14} />
                  {formatTime(totalTime)}
                </span>
              </div>

              <h3 className="kitchen-match-card__title">
                <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
              </h3>

              <div className="progress-track" aria-hidden="true">
                <div
                  className={`progress-track__fill ${
                    readyToCook ? 'progress-track__fill--olive' : ''
                  }`}
                  style={{ width: `${matchPercentage}%` }}
                />
              </div>

              <MissingIngredients
                matchedIngredients={haveList}
                missingIngredients={missingIngredients}
              />

              <div className="kitchen-match-card__actions">
                <Link to={`/recipes/${recipe.id}`} className="btn btn--outline btn--sm">
                  View Full Recipe
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
