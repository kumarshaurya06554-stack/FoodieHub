import { useState } from 'react';
import { Check, Minus, Plus, RotateCcw, Users } from 'lucide-react';
import { formatIngredientLine } from '../../utils/ingredientUtils';

export default function IngredientChecklist({
  ingredients = [],
  baseServings = 2,
  servings,
  onChangeServings,
}) {
  const [checkedIndices, setCheckedIndices] = useState([]);
  const activeServings = servings || baseServings;
  const scale = baseServings > 0 ? activeServings / baseServings : 1;

  const toggleItem = (index) => {
    setCheckedIndices((prev) =>
      prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]
    );
  };

  const checkedCount = checkedIndices.length;
  const progress = ingredients.length
    ? Math.round((checkedCount / ingredients.length) * 100)
    : 0;

  return (
    <div className="ingredient-panel">
      <div className="ingredient-panel__header">
        <div>
          <h3 className="ingredient-panel__title">Ingredient Checklist</h3>
          <p className="ingredient-panel__subtitle">
            {checkedCount} of {ingredients.length} prepped
          </p>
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

      <div className="progress-track" aria-hidden="true">
        <div className="progress-track__fill" style={{ width: `${progress}%` }} />
      </div>

      <ul className="checklist">
        {ingredients.map((ingredient, index) => {
          const checked = checkedIndices.includes(index);
          const line = formatIngredientLine(ingredient, scale);

          return (
            <li key={`${index}-${line}`}>
              <button
                type="button"
                className={`checklist__item ${checked ? 'checklist__item--checked' : ''}`}
                onClick={() => toggleItem(index)}
                aria-pressed={checked}
              >
                <span className="checklist__box" aria-hidden="true">
                  {checked && <Check size={13} strokeWidth={3} />}
                </span>
                <span className="checklist__text">{line}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {checkedCount > 0 && (
        <button
          type="button"
          className="checklist__reset"
          onClick={() => setCheckedIndices([])}
        >
          <RotateCcw size={14} />
          Reset checklist
        </button>
      )}
    </div>
  );
}
