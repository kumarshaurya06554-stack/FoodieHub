import { AlertCircle, RotateCcw } from 'lucide-react';

export default function ErrorMessage({
  title = 'Something went wrong',
  message = 'We could not load those recipes right now.',
  onRetry,
}) {
  return (
    <div className="state-box state-box--error" role="alert">
      <div className="state-box__icon state-box__icon--error">
        <AlertCircle size={26} />
      </div>
      <h3 className="state-box__title">{title}</h3>
      <p className="state-box__text">{message}</p>
      {onRetry && (
        <button type="button" className="btn btn--primary" onClick={onRetry}>
          <RotateCcw size={16} />
          Try Again
        </button>
      )}
    </div>
  );
}
