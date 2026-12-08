import { useEffect, useState } from 'react';
import { ImagePlus, Plus, Sparkles, Trash2 } from 'lucide-react';
import { RECIPE_CATEGORIES } from '../../services/recipeService';
import { handleImageError } from '../../utils/formatTime';

const IMAGE_PRESETS = [
  { label: 'Tuscan Pasta', url: '/images/tuscan-garlic-pasta.jpg' },
  { label: 'Miso Salmon Bowl', url: '/images/miso-glazed-salmon.jpg' },
  { label: 'Skillet Shakshuka', url: '/images/shakshuka-skillet.jpg' },
  { label: 'Sourdough Tartine', url: '/images/avocado-burrata-toast.jpg' },
  { label: 'Herb Roast Chicken', url: '/images/lemon-herb-chicken.jpg' },
  { label: 'Carrot Soup', url: '/images/roasted-carrot-soup.jpg' },
];

export default function RecipeForm({
  onSubmit,
  isSubmitting = false,
  initialValues = null,
  submitLabel = 'Publish to FoodieHub',
  submittingLabel = 'Publishing Recipe...',
}) {
  const [title, setTitle] = useState(initialValues?.title || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [category, setCategory] = useState(initialValues?.category || 'Mains');
  const [cuisine, setCuisine] = useState(initialValues?.cuisine || '');
  const [difficulty, setDifficulty] = useState(initialValues?.difficulty || 'Easy');
  const [cookingTime, setCookingTime] = useState(initialValues?.cooking_time ?? 25);
  const [servings, setServings] = useState(initialValues?.servings ?? 4);
  const [image, setImage] = useState(initialValues?.image || IMAGE_PRESETS[0].url);
  const [ingredients, setIngredients] = useState(
    initialValues?.ingredients?.length
      ? initialValues.ingredients.map((ing) => ({
          quantity: ing.quantity || '',
          ingredient_name: ing.ingredient_name || '',
        }))
      : [
          { quantity: '2 tbsp', ingredient_name: 'Olive Oil' },
          { quantity: '3 cloves', ingredient_name: 'Garlic' },
        ]
  );
  const [instructions, setInstructions] = useState(
    initialValues?.instructions?.length ? initialValues.instructions : ['']
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!initialValues) return;
    setTitle(initialValues.title || '');
    setDescription(initialValues.description || '');
    setCategory(initialValues.category || 'Mains');
    setCuisine(initialValues.cuisine || '');
    setDifficulty(initialValues.difficulty || 'Easy');
    setCookingTime(initialValues.cooking_time ?? 25);
    setServings(initialValues.servings ?? 4);
    setImage(initialValues.image || IMAGE_PRESETS[0].url);
    setIngredients(
      initialValues.ingredients?.length
        ? initialValues.ingredients.map((ing) => ({
            quantity: ing.quantity || '',
            ingredient_name: ing.ingredient_name || '',
          }))
        : [{ quantity: '', ingredient_name: '' }]
    );
    setInstructions(initialValues.instructions?.length ? initialValues.instructions : ['']);
  }, [initialValues]);

  const availableCategories = RECIPE_CATEGORIES.filter((cat) => cat !== 'All');

  const handleIngredientChange = (index, field, value) => {
    setIngredients((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const addIngredientRow = () => {
    setIngredients((prev) => [...prev, { quantity: '', ingredient_name: '' }]);
  };

  const removeIngredientRow = (index) => {
    if (ingredients.length <= 1) return;
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  const handleInstructionChange = (index, value) => {
    setInstructions((prev) => prev.map((step, i) => (i === index ? value : step)));
  };

  const addInstructionStep = () => {
    setInstructions((prev) => [...prev, '']);
  };

  const removeInstructionStep = (index) => {
    if (instructions.length <= 1) return;
    setInstructions((prev) => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const nextErrors = {};
    if (title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.';
    }
    if (description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }
    if (cuisine.trim().length < 2) {
      nextErrors.cuisine = 'Please specify a cuisine (e.g. Italian, Indian, Chinese).';
    }
    if (Number(cookingTime) < 1 || !Number.isFinite(Number(cookingTime))) {
      nextErrors.cookingTime = 'Cooking time must be at least 1 minute.';
    }

    const validIngredients = ingredients.filter(
      (row) => row.ingredient_name.trim().length > 0
    );
    if (validIngredients.length === 0) {
      nextErrors.ingredients = 'Add at least one ingredient.';
    }

    const validSteps = instructions.filter((step) => step.trim().length > 0);
    if (validSteps.length === 0) {
      nextErrors.instructions = 'Add at least one cooking step.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const cleanIngredients = ingredients
      .filter((row) => row.ingredient_name.trim().length > 0)
      .map((row) => ({
        quantity: row.quantity.trim(),
        ingredient_name: row.ingredient_name.trim(),
      }));

    const cleanInstructions = instructions
      .map((step) => step.trim())
      .filter((step) => step.length > 0);

    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      category,
      cuisine: cuisine.trim(),
      difficulty,
      cooking_time: Number(cookingTime),
      servings: Number(servings),
      image: image.trim(),
      ingredients: cleanIngredients,
      instructions: cleanInstructions,
    });
  };

  return (
    <form className="recipe-form" onSubmit={handleSubmit} noValidate>
      <div className="form-section">
        <h2 className="form-section__title">Dish Essentials</h2>

        <div className="form-grid">
          <div className="form-field form-field--full">
            <label htmlFor="recipe-title" className="form-label">
              Recipe Title *
            </label>
            <input
              id="recipe-title"
              type="text"
              className={`form-input ${errors.title ? 'form-input--error' : ''}`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Charred Broccolini & Lemon Ricotta Pasta"
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          <div className="form-field form-field--full">
            <label htmlFor="recipe-description" className="form-label">
              Story &amp; Description *
            </label>
            <textarea
              id="recipe-description"
              rows={3}
              className={`form-textarea ${errors.description ? 'form-input--error' : ''}`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share what makes this dish special, flavor notes, or when you love to serve it..."
            />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="recipe-category" className="form-label">
              Category
            </label>
            <select
              id="recipe-category"
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="recipe-cuisine" className="form-label">
              Cuisine *
            </label>
            <input
              id="recipe-cuisine"
              type="text"
              className={`form-input ${errors.cuisine ? 'form-input--error' : ''}`}
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              placeholder="e.g. Italian, Indian, Chinese"
            />
            {errors.cuisine && <span className="form-error">{errors.cuisine}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="recipe-difficulty" className="form-label">
              Difficulty
            </label>
            <select
              id="recipe-difficulty"
              className="form-select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="recipe-cook-time" className="form-label">
              Cooking Time (min) *
            </label>
            <input
              id="recipe-cook-time"
              type="number"
              min="1"
              max="1440"
              className={`form-input ${errors.cookingTime ? 'form-input--error' : ''}`}
              value={cookingTime}
              onChange={(e) => setCookingTime(e.target.value)}
            />
            {errors.cookingTime && <span className="form-error">{errors.cookingTime}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="recipe-servings" className="form-label">
              Servings
            </label>
            <input
              id="recipe-servings"
              type="number"
              min="1"
              max="100"
              className="form-input"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="form-section">
        <div className="form-section__header">
          <h2 className="form-section__title">Dish Photography</h2>
          <span className="form-hint">Choose an editorial photo or paste your own image URL</span>
        </div>

        <div className="image-picker">
          <div className="image-picker__preview">
            <img src={image} alt="Recipe preview" onError={handleImageError} />
          </div>

          <div className="image-picker__controls">
            <div className="image-picker__presets">
              {IMAGE_PRESETS.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  className={`preset-chip ${image === preset.url ? 'preset-chip--active' : ''}`}
                  onClick={() => setImage(preset.url)}
                >
                  <ImagePlus size={14} />
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="form-field">
              <label htmlFor="recipe-image-url" className="form-label">
                Image URL or Path
              </label>
              <input
                id="recipe-image-url"
                type="text"
                className="form-input"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="/images/tuscan-garlic-pasta.jpg"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="form-section">
        <div className="form-section__header">
          <div>
            <h2 className="form-section__title">Ingredients *</h2>
            {errors.ingredients && <span className="form-error">{errors.ingredients}</span>}
          </div>
          <button type="button" className="btn btn--outline btn--sm" onClick={addIngredientRow}>
            <Plus size={15} />
            Add Ingredient
          </button>
        </div>

        <div className="dynamic-list">
          {ingredients.map((row, index) => (
            <div key={index} className="ingredient-row ingredient-row--two">
              <input
                type="text"
                className="form-input"
                placeholder="Quantity (e.g. 2 tbsp, 300g)"
                value={row.quantity}
                onChange={(e) => handleIngredientChange(index, 'quantity', e.target.value)}
                aria-label={`Ingredient ${index + 1} quantity`}
              />
              <input
                type="text"
                className="form-input ingredient-row__name"
                placeholder="Ingredient name (e.g. Garlic)"
                value={row.ingredient_name}
                onChange={(e) => handleIngredientChange(index, 'ingredient_name', e.target.value)}
                aria-label={`Ingredient ${index + 1} name`}
              />
              <button
                type="button"
                className="icon-btn icon-btn--danger"
                onClick={() => removeIngredientRow(index)}
                disabled={ingredients.length <= 1}
                aria-label="Remove ingredient"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="form-section">
        <div className="form-section__header">
          <div>
            <h2 className="form-section__title">Method &amp; Steps *</h2>
            {errors.instructions && <span className="form-error">{errors.instructions}</span>}
          </div>
          <button type="button" className="btn btn--outline btn--sm" onClick={addInstructionStep}>
            <Plus size={15} />
            Add Step
          </button>
        </div>

        <div className="dynamic-list">
          {instructions.map((step, index) => (
            <div key={index} className="step-row">
              <span className="step-row__number">{index + 1}</span>
              <textarea
                rows={2}
                className="form-textarea"
                placeholder={`Describe step ${index + 1}...`}
                value={step}
                onChange={(e) => handleInstructionChange(index, e.target.value)}
                aria-label={`Step ${index + 1}`}
              />
              <button
                type="button"
                className="icon-btn icon-btn--danger"
                onClick={() => removeInstructionStep(index)}
                disabled={instructions.length <= 1}
                aria-label={`Remove step ${index + 1}`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn--primary btn--lg" disabled={isSubmitting}>
          <Sparkles size={18} />
          {isSubmitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
