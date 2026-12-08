import { UtensilsCrossed } from 'lucide-react';

export default function EmptyState({
  icon: Icon = UtensilsCrossed,
  title = 'No recipes found',
  description = 'Try clearing a filter or searching for another ingredient.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="state-box">
      <div className="state-box__icon">
        <Icon size={28} />
      </div>
      <h3 className="state-box__title">{title}</h3>
      <p className="state-box__text">{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn--secondary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
