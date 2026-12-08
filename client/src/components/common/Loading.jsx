export default function Loading({
  message = 'Setting the table...',
  variant = 'spinner',
  count = 6,
}) {
  if (variant === 'grid') {
    return (
      <div className="recipe-grid" role="status" aria-live="polite" aria-label={message}>
        {Array.from({ length: count }).map((_, index) => (
          <div key={index} className="skeleton-card" aria-hidden="true">
            <div className="skeleton-card__media skeleton-shimmer" />
            <div className="skeleton-card__body">
              <div className="skeleton-line skeleton-line--xs skeleton-shimmer" />
              <div className="skeleton-line skeleton-line--lg skeleton-shimmer" />
              <div className="skeleton-line skeleton-line--md skeleton-shimmer" />
              <div className="skeleton-card__footer">
                <div className="skeleton-line skeleton-line--sm skeleton-shimmer" />
                <div className="skeleton-line skeleton-line--xs skeleton-shimmer" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'detail') {
    return (
      <div className="skeleton-detail" role="status" aria-live="polite" aria-label={message}>
        <div className="skeleton-line skeleton-line--sm skeleton-shimmer" />
        <div className="skeleton-line skeleton-line--xl skeleton-shimmer" />
        <div className="skeleton-line skeleton-line--md skeleton-shimmer" />
        <div className="skeleton-detail__hero skeleton-shimmer" />
      </div>
    );
  }

  return (
    <div className="state-box" role="status" aria-live="polite">
      <div className="loading-spinner" aria-hidden="true" />
      <p className="state-box__text">{message}</p>
    </div>
  );
}
