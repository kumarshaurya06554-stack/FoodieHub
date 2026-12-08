import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function MissingIngredients({
  matchedIngredients = [],
  missingIngredients = [],
}) {
  return (
    <div className="missing-breakdown">
      {matchedIngredients.length > 0 && (
        <div className="missing-breakdown__group">
          <span className="missing-breakdown__label missing-breakdown__label--have">
            <CheckCircle2 size={14} />
            You have ({matchedIngredients.length})
          </span>
          <div className="missing-breakdown__pills">
            {matchedIngredients.map((item) => (
              <span key={item} className="ing-pill ing-pill--have">
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {missingIngredients.length > 0 && (
        <div className="missing-breakdown__group">
          <span className="missing-breakdown__label missing-breakdown__label--missing">
            <AlertTriangle size={14} />
            Missing ({missingIngredients.length})
          </span>
          <div className="missing-breakdown__pills">
            {missingIngredients.map((item) => (
              <span key={item} className="ing-pill ing-pill--missing">
                {item}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
