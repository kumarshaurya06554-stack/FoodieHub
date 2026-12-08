import RecipeCard from './RecipeCard';
import EmptyState from '../common/EmptyState';

export default function RecipeGrid({ recipes = [], emptyProps }) {
  if (!recipes.length) {
    return <EmptyState {...emptyProps} />;
  }

  return (
    <div className="recipe-grid">
      {recipes.map((recipe) => (
        <RecipeCard key={recipe.id} recipe={recipe} />
      ))}
    </div>
  );
}
