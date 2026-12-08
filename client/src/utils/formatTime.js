/**
 * Format duration in minutes into a concise readable label.
 * @param {number} minutes
 * @returns {string}
 */
export function formatTime(minutes) {
  const numeric = Number(minutes);
  if (!Number.isFinite(numeric) || numeric < 0) return '';
  if (numeric === 0) return '0 min';
  if (numeric < 60) return `${numeric} min`;

  const hours = Math.floor(numeric / 60);
  const mins = numeric % 60;
  return mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`;
}

/**
 * Compute total cooking duration from prep and cook minutes.
 * @param {number} prepTime
 * @param {number} cookTime
 * @returns {number}
 */
export function getTotalTime(prepTime = 0, cookTime = 0) {
  return (Number(prepTime) || 0) + (Number(cookTime) || 0);
}

export const FALLBACK_RECIPE_IMAGE = '/images/tuscan-garlic-pasta.jpg';

/**
 * Fallback handler for broken or missing recipe images without triggering infinite loops.
 */
export function handleImageError(event) {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  img.src = FALLBACK_RECIPE_IMAGE;
}

/**
 * Map recipe difficulty to consistent CSS modifier classes.
 * @param {string} difficulty
 * @returns {string}
 */
export function getDifficultyClass(difficulty = 'Easy') {
  const normalized = difficulty.toLowerCase();
  if (normalized === 'hard' || normalized === 'challenging') return 'badge-difficulty--hard';
  if (normalized === 'medium') return 'badge-difficulty--medium';
  return 'badge-difficulty--easy';
}
