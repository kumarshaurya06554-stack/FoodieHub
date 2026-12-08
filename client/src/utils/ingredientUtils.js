/**
 * Curated pantry groups for the "What's in My Kitchen?" selector.
 */
export const PANTRY_GROUPS = [
  {
    category: 'Proteins',
    items: [
      'Paneer',
      'Chicken Thighs',
      'Salmon Fillet',
      'Eggs',
      'Feta Cheese',
      'Burrata Cheese',
      'Parmesan Cheese',
      'Mascarpone Cheese',
    ],
  },
  {
    category: 'Produce',
    items: [
      'Garlic',
      'Tomato',
      'Onion',
      'Potato',
      'Spinach',
      'Avocado',
      'Carrots',
      'Ginger',
      'Lemon',
      'Bok Choy',
      'Bell Pepper',
      'Scallions',
    ],
  },
  {
    category: 'Pantry & Grains',
    items: [
      'Rigatoni Pasta',
      'Basmati Rice',
      'Jasmine Rice',
      'Sourdough Bread',
      'Olive Oil',
      'Sun-Dried Tomatoes',
      'Miso Paste',
      'Soy Sauce',
      'Coconut Milk',
      'Dark Chocolate',
      'Pistachios',
      'Peanuts',
    ],
  },
  {
    category: 'Spices & Dairy',
    items: [
      'Garam Masala',
      'Smoked Paprika',
      'Honey',
      'Butter',
      'Heavy Cream',
      'Yogurt',
      'Cocoa Powder',
    ],
  },
];

/**
 * Normalize an ingredient label for consistent matching.
 */
export function normalizeIngredient(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extract the searchable core name from either a string or an ingredient object.
 */
export function getIngredientDisplayName(ingredient) {
  if (!ingredient) return '';
  if (typeof ingredient === 'string') return ingredient.trim();
  return (ingredient.ingredient_name || ingredient.item || ingredient.name || '').trim();
}

function scaleQuantityString(quantity, scale) {
  const raw = String(quantity || '').trim();
  if (!raw || scale === 1) return raw;

  return raw.replace(/^(\d+(?:\.\d+)?)/, (match) => {
    const num = Number(match);
    if (!Number.isFinite(num)) return match;
    const scaled = Math.round(num * scale * 100) / 100;
    return Number.isInteger(scaled) ? String(scaled) : scaled.toFixed(1).replace(/\.0$/, '');
  });
}

/**
 * Format an ingredient object or string for display, scaling quantities when servings change.
 */
export function formatIngredientLine(ingredient, scale = 1) {
  if (typeof ingredient === 'string') return ingredient;

  if (ingredient.ingredient_name !== undefined) {
    const scaledQty = scaleQuantityString(ingredient.quantity, scale);
    return [scaledQty, ingredient.ingredient_name].filter(Boolean).join(' ').trim();
  }

  const { amount, unit, item, name } = ingredient;
  const label = item || name || '';

  if (amount === undefined || amount === null || amount === '') {
    return `${unit ? `${unit} ` : ''}${label}`.trim();
  }

  const numericAmount = Number(amount);
  let displayAmount = amount;
  if (Number.isFinite(numericAmount) && scale !== 1) {
    const scaled = Math.round(numericAmount * scale * 100) / 100;
    displayAmount = Number.isInteger(scaled) ? scaled : scaled.toFixed(1).replace(/\.0$/, '');
  }

  return [displayAmount, unit, label].filter(Boolean).join(' ').trim();
}
