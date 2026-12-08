import { Link } from 'react-router-dom';
import { Utensils } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Link to="/" className="brand">
            <span className="brand__mark" aria-hidden="true">
              <Utensils size={18} />
            </span>
            <span className="brand__text">
              Foodie<span className="brand__accent">Hub</span>
            </span>
          </Link>
          <p className="footer__tagline">
            An editorial table for home cooks—discover tested community recipes, save kitchen
            favorites, and cook smarter with ingredients already in your pantry.
          </p>
        </div>

        <div className="footer__col">
          <h4 className="footer__heading">Discover</h4>
          <ul className="footer__list">
            <li>
              <Link to="/">Featured Journal</Link>
            </li>
            <li>
              <Link to="/explore">Explore Recipes</Link>
            </li>
            <li>
              <Link to="/kitchen">What&apos;s in My Kitchen</Link>
            </li>
          </ul>
        </div>

        <div className="footer__col">
          <h4 className="footer__heading">Community</h4>
          <ul className="footer__list">
            <li>
              <Link to="/create">Share a Recipe</Link>
            </li>
            <li>
              <Link to="/favorites">Saved Collection</Link>
            </li>
            <li>
              <Link to="/explore?category=Quick%20%26%20Easy">30-Minute Meals</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="container footer__bottom">
        <span>FoodieHub Community Recipe Platform</span>
        <span>Crafted with Warm Ivory, Terracotta &amp; Olive</span>
      </div>
    </footer>
  );
}
