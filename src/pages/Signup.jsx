import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  Info,
  Lock,
  Mail,
  Plus,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateSignupForm } from '../utils/validation';
import { AVAILABLE_DEGREES } from '../utils/recommendation';
import '../styles/components/Signup.css';

const DEGREE_OPTIONS = [...AVAILABLE_DEGREES, 'M.Tech', 'M.Sc', 'Other'];

const ACADEMIC_YEAR_OPTIONS = [
  { value: '1', label: '1st Year' },
  { value: '2', label: '2nd Year' },
  { value: '3', label: '3rd Year' },
  { value: '4', label: '4th Year' },
];

const SIGNUP_INTEREST_OPTIONS = [
  'Web Development',
  'Data Science',
  'Machine Learning',
  'Open Source',
  'UI/UX Design',
  'Cloud Computing',
  'Cybersecurity',
  'Competitive Programming',
  'Hackathons',
  'Research',
  'Product Management',
  'Entrepreneurship',
];

function Signup() {
  const navigate = useNavigate();
  const { signup, isAuthenticated, demoPassword } = useAuth();

  const [formValues, setFormValues] = useState({
    name: '',
    email: '',
    degree: '',
    academicYear: '',
    interests: [],
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormValues((prev) => ({
      ...prev,
      [name]: value,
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

  const handleToggleInterest = (interest) => {
    setFormValues((prev) => {
      const exists = prev.interests.includes(interest);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((item) => item !== interest)
          : [...prev.interests, interest],
      };
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitError('');

    const validationErrors = validateSignupForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    const result = signup(formValues);
    setIsSubmitting(false);

    if (!result.success) {
      setSubmitError(result.error || 'Unable to create account. Please try again.');
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="signup-page">
      <aside className="signup-brand-panel" aria-label="Oppora brand showcase">
        <div className="signup-brand-panel__inner">
          <Link to="/" className="signup-brand-logo">
            oppora.
          </Link>

          <div className="signup-orbital" aria-hidden="true">
            <div className="signup-orbital__ring signup-orbital__ring--outer">
              <span className="signup-orbital__node signup-orbital__node--top" />
            </div>
            <div className="signup-orbital__ring signup-orbital__ring--middle">
              <span className="signup-orbital__node signup-orbital__node--right" />
            </div>
            <div className="signup-orbital__ring signup-orbital__ring--inner">
              <span className="signup-orbital__node signup-orbital__node--bottom" />
            </div>
            <div className="signup-orbital__core">
              <ArrowUpRight className="signup-orbital__arrow" size={28} strokeWidth={2.25} />
            </div>
          </div>

          <div className="signup-brand-copy">
            <h2 className="signup-brand-copy__headline">Your future starts here.</h2>
            <p className="signup-brand-copy__tagline">Discover what&apos;s possible.</p>
          </div>
        </div>
      </aside>

      <main className="signup-form-panel">
        <div className="signup-form-container">
          <div className="signup-top-bar">
            <Link to="/" className="signup-mobile-logo">
              oppora.
            </Link>
            <Link to="/" className="signup-back-home">
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to home</span>
            </Link>
          </div>

          <header className="signup-header">
            <h1 className="signup-header__title">Create your account.</h1>
            <p className="signup-header__subtitle">Start building your future.</p>
          </header>

          {submitError && (
            <div className="signup-alert" role="alert">
              <AlertCircle size={18} className="signup-alert__icon" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <form className="signup-form" onSubmit={handleSubmit} noValidate>
            <div className="signup-field">
              <label htmlFor="signup-name" className="signup-field__label">
                Full name
              </label>
              <div
                className={`signup-input-wrap${
                  errors.name ? ' signup-input-wrap--error' : ''
                }`}
              >
                <User size={18} className="signup-input-wrap__icon" aria-hidden="true" />
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Aarav Sharma"
                  value={formValues.name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'signup-name-error' : undefined}
                  className="signup-input"
                />
              </div>
              {errors.name && (
                <p id="signup-name-error" className="signup-field__error" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="signup-field">
              <label htmlFor="signup-email" className="signup-field__label">
                Email address
              </label>
              <div
                className={`signup-input-wrap${
                  errors.email ? ' signup-input-wrap--error' : ''
                }`}
              >
                <Mail size={18} className="signup-input-wrap__icon" aria-hidden="true" />
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="sample.student@example.com"
                  value={formValues.email}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'signup-email-error' : undefined}
                  className="signup-input"
                />
              </div>
              {errors.email && (
                <p id="signup-email-error" className="signup-field__error" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="signup-row">
              <div className="signup-field">
                <label htmlFor="signup-degree" className="signup-field__label">
                  Degree / Course
                </label>
                <div className="signup-select-wrap">
                  <GraduationCap
                    size={18}
                    className="signup-input-wrap__icon"
                    aria-hidden="true"
                  />
                  <select
                    id="signup-degree"
                    name="degree"
                    value={formValues.degree}
                    onChange={handleChange}
                    className={`signup-select${
                      !formValues.degree ? ' signup-select--placeholder' : ''
                    }`}
                  >
                    <option value="">Select degree</option>
                    {DEGREE_OPTIONS.map((degree) => (
                      <option key={degree} value={degree}>
                        {degree}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="signup-field">
                <label htmlFor="signup-academic-year" className="signup-field__label">
                  Academic year
                </label>
                <div className="signup-select-wrap">
                  <Calendar
                    size={18}
                    className="signup-input-wrap__icon"
                    aria-hidden="true"
                  />
                  <select
                    id="signup-academic-year"
                    name="academicYear"
                    value={formValues.academicYear}
                    onChange={handleChange}
                    className={`signup-select${
                      !formValues.academicYear ? ' signup-select--placeholder' : ''
                    }`}
                  >
                    <option value="">Select year</option>
                    {ACADEMIC_YEAR_OPTIONS.map((year) => (
                      <option key={year.value} value={year.value}>
                        {year.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="signup-field">
              <span className="signup-field__label">
                Areas of interest <span className="signup-field__optional">(optional)</span>
              </span>
              <div className="signup-interests" role="group" aria-label="Areas of interest">
                {SIGNUP_INTEREST_OPTIONS.map((interest) => {
                  const selected = formValues.interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      className={`signup-interest-chip${selected ? ' is-selected' : ''}`}
                      onClick={() => handleToggleInterest(interest)}
                      aria-pressed={selected}
                    >
                      {selected ? <Check size={12} aria-hidden="true" /> : <Plus size={12} aria-hidden="true" />}
                      <span>{interest}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="signup-field">
              <label htmlFor="signup-password" className="signup-field__label">
                Demo password
              </label>
              <div
                className={`signup-input-wrap${
                  errors.password ? ' signup-input-wrap--error' : ''
                }`}
              >
                <Lock size={18} className="signup-input-wrap__icon" aria-hidden="true" />
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Enter demo password"
                  value={formValues.password}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password
                      ? 'signup-password-error signup-password-helper'
                      : 'signup-password-helper'
                  }
                  className="signup-input signup-input--with-toggle"
                />
                <button
                  type="button"
                  className="signup-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p id="signup-password-helper" className="signup-field__helper">
                Public demo password: <strong>{demoPassword}</strong> (do not use real passwords)
              </p>
              {errors.password && (
                <p id="signup-password-error" className="signup-field__error" role="alert">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="signup-field">
              <label htmlFor="signup-confirm-password" className="signup-field__label">
                Confirm demo password
              </label>
              <div
                className={`signup-input-wrap${
                  errors.confirmPassword ? ' signup-input-wrap--error' : ''
                }`}
              >
                <Lock size={18} className="signup-input-wrap__icon" aria-hidden="true" />
                <input
                  id="signup-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter demo password"
                  value={formValues.confirmPassword}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={
                    errors.confirmPassword ? 'signup-confirm-password-error' : undefined
                  }
                  className="signup-input signup-input--with-toggle"
                />
                <button
                  type="button"
                  className="signup-password-toggle"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                  }
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p
                  id="signup-confirm-password-error"
                  className="signup-field__error"
                  role="alert"
                >
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="signup-btn signup-btn--primary"
            >
              Create account
            </button>
          </form>

          <p className="signup-switch">
            Already have an account?{' '}
            <Link to="/login" className="signup-switch__link">
              Log in
            </Link>
          </p>

          <div className="demo-notice signup-demo-notice">
            <Info size={16} className="signup-demo-notice__icon" aria-hidden="true" />
            <span>
              <strong>Demo simulation only:</strong> Enter sample details and never a real password.
              Demo accounts use <strong>{demoPassword}</strong> and locally stored data can be inspected
              or modified in your browser.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Signup;
