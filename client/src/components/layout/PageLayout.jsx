import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import BottomNav from './BottomNav';

const ROUTE_TITLES = [
  { match: (p) => p === '/', title: 'FoodieHub — Community Recipes & Smart Kitchen' },
  { match: (p) => p === '/explore', title: 'Explore Recipes — FoodieHub' },
  { match: (p) => p === '/kitchen', title: "What's in My Kitchen — FoodieHub" },
  { match: (p) => p === '/favorites', title: 'Saved Cookbook — FoodieHub' },
  { match: (p) => p === '/create', title: 'Share a Recipe — FoodieHub' },
  { match: (p) => /^\/recipes\/[^/]+\/edit$/.test(p), title: 'Edit Recipe — FoodieHub' },
  { match: (p) => p.startsWith('/recipes/'), title: 'Recipe Details — FoodieHub' },
  { match: (p) => p === '/login', title: 'Sign In — FoodieHub' },
  { match: (p) => p === '/register', title: 'Create Account — FoodieHub' },
];

export default function PageLayout({ children }) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const entry = ROUTE_TITLES.find((item) => item.match(pathname));
    document.title = entry ? entry.title : 'Page Not Found — FoodieHub';
  }, [pathname]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="app-main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
