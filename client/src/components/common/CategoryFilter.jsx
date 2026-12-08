import { RECIPE_CATEGORIES } from '../../services/recipeService';

export default function CategoryFilter({
  categories = RECIPE_CATEGORIES,
  selectedCategory,
  onSelectCategory,
}) {
  return (
    <div className="category-filter" role="tablist" aria-label="Recipe categories">
      {categories.map((category) => {
        const active = selectedCategory === category;
        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={active}
            className={`category-pill ${active ? 'category-pill--active' : ''}`}
            onClick={() => onSelectCategory(category)}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
