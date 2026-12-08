import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Utensils } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fromLocation = location.state?.from;
  const redirectTo = fromLocation
    ? `${fromLocation.pathname || '/'}${fromLocation.search || ''}`
    : '/';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-section">
      <div className="auth-card">
        <div className="auth-card__header">
          <span className="brand__mark" aria-hidden="true">
            <Utensils size={18} />
          </span>
          <h1 className="auth-card__title">Welcome back to FoodieHub</h1>
          <p className="auth-card__subtitle">
            Sign in to publish recipes, save favorites, and keep your cookbook synced.
          </p>
        </div>

        {error && (
          <div className="auth-alert" role="alert">
            {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="login-email" className="form-label">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="elena@foodiehub.dev"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password" className="form-label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="btn btn--primary btn--lg auth-submit" disabled={submitting}>
            <LogIn size={18} />
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-demo-box">
          Sign in with your registered email or create a free account below.
        </div>

        <p className="auth-card__footer">
          New to FoodieHub?{' '}
          <Link to="/register" state={location.state} className="auth-link">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

