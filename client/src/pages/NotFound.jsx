import { Link } from 'react-router-dom';
import { ChefHat, Compass, Home, UtensilsCrossed } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container page-section">
      <div className="not-found">
        <div className="not-found__icon" aria-hidden="true">
          <UtensilsCrossed size={28} />
        </div>
        <span className="not-found__code">404</span>
        <h1 className="not-found__title">This page isn&apos;t on the menu</h1>
        <p className="not-found__text">
          The recipe or page you&apos;re looking for may have moved or been removed. Let&apos;s
          bring you back to the kitchen.
        </p>
        <div className="not-found__actions">
          <Link to="/" className="btn btn--primary">
            <Home size={16} />
            Back to Home
          </Link>
          <Link to="/explore" className="btn btn--outline">
            <Compass size={16} />
            Explore Recipes
          </Link>
          <Link to="/kitchen" className="btn btn--ghost">
            <ChefHat size={16} />
            My Kitchen
          </Link>
        </div>
      </div>
    </div>
  );
}
