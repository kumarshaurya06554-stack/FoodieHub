import { Heart } from 'lucide-react';
import { useRecipeContext } from '../../context/RecipeContext';

export default function LikeButton({ recipeId, likes = 0, showLabel = false, size = 'sm' }) {
  const { isLiked, toggleLike } = useRecipeContext();
  const liked = isLiked(recipeId);

  const handleClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggleLike(recipeId);
  };

  return (
    <button
      type="button"
      className={`like-btn like-btn--${size} ${liked ? 'like-btn--active' : ''}`}
      onClick={handleClick}
      aria-pressed={liked}
      aria-label={liked ? 'Unlike recipe' : 'Like recipe'}
    >
      <Heart size={size === 'md' ? 18 : 15} fill={liked ? 'currentColor' : 'none'} />
      <span>{likes}</span>
      {showLabel && <span>{liked ? 'Liked' : 'Like'}</span>}
    </button>
  );
}
