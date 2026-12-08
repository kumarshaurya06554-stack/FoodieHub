import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChefHat,
  Compass,
  Heart,
  Home,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  User,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRecipeContext } from '../../context/RecipeContext';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { favoriteIds } = useRecipeContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/kitchen', label: "What's in My Kitchen", icon: ChefHat },
    {
      to: '/favorites',
      label: 'Favorites',
      icon: Heart,
      badge: isAuthenticated ? favoriteIds.length : 0,
    },
  ];

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="brand" onClick={() => setMobileMenuOpen(false)}>
          <span className="brand__mark" aria-hidden="true">
            <Utensils size={18} />
          </span>
          <span className="brand__text">
            Foodie<span className="brand__accent">Hub</span>
          </span>
        </Link>

        <nav className="navbar__links" aria-label="Primary navigation">
          {navItems.map(({ to, label, end, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'navbar__link--active' : ''}`
              }
            >
              <span>{label}</span>
              {typeof badge === 'number' && badge > 0 && (
                <span className="navbar__badge">{badge}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="navbar__actions">
          {isAuthenticated ? (
            <>
              <Link to="/favorites" className="navbar__user" title={`${user.email} — View Saved`}>
                <User size={15} />
                <span>{user.name.split(' ')[0]}</span>
              </Link>
              <Link to="/create" className="btn btn--primary btn--sm navbar__cta">
                <PlusCircle size={16} />
                <span>Share Recipe</span>
              </Link>
              <button
                type="button"
                className="btn btn--ghost btn--sm navbar__logout"
                onClick={handleLogout}
                aria-label="Sign out"
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn--ghost btn--sm navbar__cta">
                <LogIn size={15} />
                <span>Sign In</span>
              </Link>
              <Link to="/register" className="btn btn--primary btn--sm navbar__cta">
                <span>Join Free</span>
              </Link>
            </>
          )}

          <button
            type="button"
            className="navbar__toggle"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="navbar__drawer">
          <div className="container navbar__drawer-inner">
            {navItems.map(({ to, label, icon: Icon, end, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `navbar__drawer-link ${isActive ? 'navbar__drawer-link--active' : ''}`
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                <Icon size={18} />
                <span>{label}</span>
                {typeof badge === 'number' && badge > 0 && (
                  <span className="navbar__badge">{badge}</span>
                )}
              </NavLink>
            ))}

            {isAuthenticated ? (
              <>
                <Link
                  to="/create"
                  className="btn btn--primary navbar__drawer-cta"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <PlusCircle size={18} />
                  Share a Recipe
                </Link>
                <button
                  type="button"
                  className="btn btn--outline navbar__drawer-cta"
                  onClick={handleLogout}
                >
                  <LogOut size={17} />
                  Sign Out ({user.name})
                </button>
              </>
            ) : (
              <div className="navbar__drawer-auth">
                <Link
                  to="/login"
                  className="btn btn--outline"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <LogIn size={17} />
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn btn--primary"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
