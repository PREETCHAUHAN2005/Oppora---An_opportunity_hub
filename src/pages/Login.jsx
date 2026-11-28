import { useState } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateLoginForm } from '../utils/validation';
import '../styles/components/Login.css';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    login,
    loginWithDemo,
    isAuthenticated,
    demoEmail,
    demoPassword,
  } = useAuth();

  const redirectTo = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/dashboard';

  const [formValues, setFormValues] = useState({
    email: '',
    password: '',
    remember: false,
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    const nextValue = type === 'checkbox' ? checked : value;

    setFormValues((prev) => ({
      ...prev,
      [name]: nextValue,
    }));

    if (errors[name]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }

    if (submitError) {
      setSubmitError('');
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitError('');

    const validationErrors = validateLoginForm({
      email: formValues.email,
      password: formValues.password,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    const result = login(
      formValues.email,
      formValues.password,
      formValues.remember
    );
    setIsSubmitting(false);

    if (!result.success) {
      setSubmitError(result.error || 'Unable to log in. Please try again.');
      return;
    }

    navigate(redirectTo, { replace: true });
  };

  const handleDemoLogin = () => {
    setSubmitError('');
    setErrors({});
    setIsSubmitting(true);
    const result = loginWithDemo();
    setIsSubmitting(false);

    if (result.success) {
      navigate(redirectTo, { replace: true });
    } else {
      setSubmitError('Unable to sign in with the demo account.');
    }
  };

  return (
    <div className="login-page">
      <aside className="login-brand-panel" aria-label="Oppora brand showcase">
        <div className="login-brand-panel__inner">
          <Link to="/" className="login-brand-logo">
            oppora.
          </Link>

          <div className="login-orbital" aria-hidden="true">
            <div className="login-orbital__ring login-orbital__ring--outer">
              <span className="login-orbital__node login-orbital__node--top" />
            </div>
            <div className="login-orbital__ring login-orbital__ring--middle">
              <span className="login-orbital__node login-orbital__node--right" />
            </div>
            <div className="login-orbital__ring login-orbital__ring--inner">
              <span className="login-orbital__node login-orbital__node--bottom" />
            </div>
            <div className="login-orbital__core">
              <ArrowUpRight className="login-orbital__arrow" size={28} strokeWidth={2.25} />
            </div>
          </div>

          <div className="login-brand-copy">
            <h2 className="login-brand-copy__headline">Your future starts here.</h2>
            <p className="login-brand-copy__tagline">Discover what&apos;s possible.</p>
          </div>
        </div>
      </aside>

      <main className="login-form-panel">
        <div className="login-form-container">
          <div className="login-top-bar">
            <Link to="/" className="login-mobile-logo">
              oppora.
            </Link>
            <Link to="/" className="login-back-home">
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to home</span>
            </Link>
          </div>

          <header className="login-header">
            <h1 className="login-header__title">Welcome back.</h1>
            <p className="login-header__subtitle">Your next opportunity awaits.</p>
          </header>

          {submitError && (
            <div className="login-alert" role="alert">
              <AlertCircle size={18} className="login-alert__icon" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="login-field">
              <label htmlFor="login-email" className="login-field__label">
                Email address
              </label>
              <div
                className={`login-input-wrap${
                  errors.email ? ' login-input-wrap--error' : ''
                }`}
              >
                <Mail size={18} className="login-input-wrap__icon" aria-hidden="true" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder={demoEmail}
                  value={formValues.email}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'login-email-error' : undefined}
                  className="login-input"
                />
              </div>
              {errors.email && (
                <p id="login-email-error" className="login-field__error" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="login-field">
              <label htmlFor="login-password" className="login-field__label">
                Demo password
              </label>
              <div
                className={`login-input-wrap${
                  errors.password ? ' login-input-wrap--error' : ''
                }`}
              >
                <Lock size={18} className="login-input-wrap__icon" aria-hidden="true" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter demo password"
                  value={formValues.password}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? 'login-password-error' : undefined
                  }
                  className="login-input login-input--with-toggle"
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p id="login-password-error" className="login-field__error" role="alert">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="login-options">
              <label className="login-checkbox">
                <input
                  type="checkbox"
                  name="remember"
                  checked={formValues.remember}
                  onChange={handleChange}
                  className="login-checkbox__input"
                />
                <span className="login-checkbox__label">Remember me on this browser</span>
              </label>
            </div>

            <div className="login-actions">
              <button
                type="submit"
                disabled={isSubmitting}
                className="login-btn login-btn--primary"
              >
                Log in
              </button>

              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={isSubmitting}
                className="login-btn login-btn--secondary"
              >
                Continue with demo account
              </button>
            </div>
          </form>

          <p className="login-switch">
            New to Oppora?{' '}
            <Link to="/signup" className="login-switch__link">
              Sign up
            </Link>
          </p>

          <div className="demo-notice login-demo-notice">
            <Info size={16} className="login-demo-notice__icon" aria-hidden="true" />
            <span>
              <strong>Demo simulation only:</strong> Enter sample information and do not use real passwords.
              Use <strong>{demoEmail}</strong> with password <strong>{demoPassword}</strong>. Locally stored
              accounts and workspace data can be accessed or modified in browser storage.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Login;
