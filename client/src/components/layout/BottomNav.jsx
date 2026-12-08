import { NavLink } from 'react-router-dom';
import { Bookmark, ChefHat, Compass, Home, LogIn, PlusCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRecipeContext } from '../../context/RecipeContext';

export default function BottomNav() {
  const { isAuthenticated } = useAuth();
  const { favoriteIds } = useRecipeContext();

  const items = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/create', label: 'Create', icon: PlusCircle },
    { to: '/kitchen', label: 'Kitchen', icon: ChefHat },
    isAuthenticated
      ? { to: '/favorites', label: 'Saved', icon: Bookmark, badge: favoriteIds.length }
      : { to: '/login', label: 'Sign In', icon: LogIn },
  ];

  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      {items.map(({ to, label, icon: Icon, end, badge }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `bottom-nav__item ${isActive ? 'bottom-nav__item--active' : ''}`
          }
        >
          <span className="bottom-nav__icon-wrap">
            <Icon size={20} />
            {typeof badge === 'number' && badge > 0 && (
              <span className="bottom-nav__badge">{badge}</span>
            )}
          </span>
          <span className="bottom-nav__label">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
