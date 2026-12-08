import { useState } from 'react';
import { Check, Plus, Search, Trash2, X } from 'lucide-react';
import { PANTRY_GROUPS } from '../../utils/ingredientUtils';

export default function IngredientSelector({
  selectedIngredients = [],
  onToggleIngredient,
  onClearAll,
}) {
  const [customInput, setCustomInput] = useState('');
  const [pantrySearch, setPantrySearch] = useState('');

  const handleAddCustom = (event) => {
    event.preventDefault();
    const cleaned = customInput.trim();
    if (!cleaned) return;

    const alreadySelected = selectedIngredients.some(
      (item) => item.toLowerCase() === cleaned.toLowerCase()
    );
    if (!alreadySelected) {
      onToggleIngredient(cleaned);
    }
    setCustomInput('');
  };

  const isSelected = (item) =>
    selectedIngredients.some((selected) => selected.toLowerCase() === item.toLowerCase());

  const query = pantrySearch.trim().toLowerCase();

  return (
    <section className="kitchen-selector" aria-label="Pantry ingredient selector">
      <div className="kitchen-selector__header">
        <div>
          <h2 className="kitchen-selector__title">Your Pantry Basket</h2>
          <p className="kitchen-selector__subtitle">
            Tap what you already have on hand to find instant recipe matches.
          </p>
        </div>

        {selectedIngredients.length > 0 && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClearAll}>
            <Trash2 size={14} />
            Clear ({selectedIngredients.length})
          </button>
        )}
      </div>

      {selectedIngredients.length > 0 && (
        <div className="selected-basket">
          {selectedIngredients.map((item) => (
            <button
              key={item}
              type="button"
              className="selected-chip"
              onClick={() => onToggleIngredient(item)}
              aria-label={`Remove ${item}`}
            >
              <span>{item}</span>
              <X size={13} />
            </button>
          ))}
        </div>
      )}

      <form className="custom-ingredient-form" onSubmit={handleAddCustom}>
        <input
          type="text"
          className="form-input"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          placeholder="Add any custom ingredient (e.g. Zucchini, Honey)..."
          aria-label="Add custom ingredient"
        />
        <button type="submit" className="btn btn--secondary">
          <Plus size={16} />
          Add
        </button>
      </form>

      <div className="pantry-filter-input">
        <Search size={15} className="pantry-filter-input__icon" />
        <input
          type="text"
          value={pantrySearch}
          onChange={(e) => setPantrySearch(e.target.value)}
          placeholder="Filter pantry list..."
          aria-label="Filter pantry ingredients"
        />
      </div>

      <div className="pantry-groups">
        {PANTRY_GROUPS.map((group) => {
          const items = query
            ? group.items.filter((item) => item.toLowerCase().includes(query))
            : group.items;

          if (items.length === 0) return null;

          return (
            <div key={group.category} className="pantry-group">
              <h3 className="pantry-group__title">{group.category}</h3>
              <div className="pantry-chips">
                {items.map((item) => {
                  const active = isSelected(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      className={`pantry-chip ${active ? 'pantry-chip--active' : ''}`}
                      onClick={() => onToggleIngredient(item)}
                      aria-pressed={active}
                    >
                      {active && <Check size={13} />}
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
