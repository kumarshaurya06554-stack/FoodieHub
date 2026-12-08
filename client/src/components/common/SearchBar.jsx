import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search by dish, ingredient (e.g. garlic, salmon), or cuisine...',
  size = 'md',
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    if (onSubmit) onSubmit(value);
  };

  return (
    <form className={`search-bar search-bar--${size}`} onSubmit={handleSubmit} role="search">
      <Search className="search-bar__icon" size={18} aria-hidden="true" />
      <input
        type="text"
        className="search-bar__input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search recipes"
      />
      {value && (
        <button
          type="button"
          className="search-bar__clear"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={16} />
        </button>
      )}
      {onSubmit && (
        <button type="submit" className="btn btn--primary btn--sm search-bar__submit">
          Search
        </button>
      )}
    </form>
  );
}
