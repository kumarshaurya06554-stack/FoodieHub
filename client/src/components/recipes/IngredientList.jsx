import { Minus, Plus, Users } from 'lucide-react';
import { formatIngredientLine } from '../../utils/ingredientUtils';

export default function IngredientList({
  ingredients = [],
  baseServings = 2,
  servings,
  onChangeServings,
}) {
  const activeServings = servings || baseServings;
  const scale = baseServings > 0 ? activeServings / baseServings : 1;

  return (
    <div className="ingredient-panel">
      <div className="ingredient-panel__header">
        <div>
          <h3 className="ingredient-panel__title">Ingredients</h3>
          <p className="ingredient-panel__subtitle">Scaled for {activeServings} servings</p>
        </div>

        {onChangeServings && (
          <div className="servings-control" aria-label="Adjust servings">
            <button
              type="button"
              className="servings-control__btn"
              onClick={() => onChangeServings(Math.max(1, activeServings - 1))}
              aria-label="Decrease servings"
            >
              <Minus size={14} />
            </button>
            <span className="servings-control__value">
              <Users size={14} />
              {activeServings}
            </span>
            <button
              type="button"
              className="servings-control__btn"
              onClick={() => onChangeServings(Math.min(20, activeServings + 1))}
              aria-label="Increase servings"
            >
              <Plus size={14} />
            </button>
          </div>
        )}
      </div>

      <ul className="ingredient-list">
        {ingredients.map((ingredient, index) => (
          <li key={`${index}-${ingredient.item || ingredient}`} className="ingredient-list__item">
            <span className="ingredient-list__bullet" aria-hidden="true" />
            <span>{formatIngredientLine(ingredient, scale)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
