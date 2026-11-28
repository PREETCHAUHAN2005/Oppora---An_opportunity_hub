/**
 * Form validation utilities for Oppora.
 */

/**
 * Validate email format.
 */
export function validateEmail(email) {
  if (!email || !email.trim()) {
    return 'Email address is required';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return 'Please enter a valid email address';
  }
  return null;
}

/**
 * Validate demo password.
 */
export function validatePassword(password) {
  if (!password) {
    return 'Demo password is required';
  }
  if (password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  return null;
}

/**
 * Validate name.
 */
export function validateName(name) {
  if (!name || !name.trim()) {
    return 'Full name is required';
  }
  if (name.trim().length < 2) {
    return 'Name must be at least 2 characters';
  }
  return null;
}

/**
 * Validate confirm password.
 */
export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) {
    return 'Please confirm your demo password';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match';
  }
  return null;
}

/**
 * Validate login form.
 */
export function validateLoginForm(values) {
  const errors = {};
  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;
  const passwordError = validatePassword(values.password);
  if (passwordError) errors.password = passwordError;
  return errors;
}

/**
 * Validate signup form.
 */
export function validateSignupForm(values) {
  const errors = {};
  const nameError = validateName(values.name);
  if (nameError) errors.name = nameError;
  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;
  const passwordError = validatePassword(values.password);
  if (passwordError) errors.password = passwordError;
  const confirmError = validateConfirmPassword(values.password, values.confirmPassword);
  if (confirmError) errors.confirmPassword = confirmError;
  return errors;
}

/**
 * Validate profile form.
 */
export function validateProfileForm(values) {
  const errors = {};
  const nameError = validateName(values.name);
  if (nameError) errors.name = nameError;
  return errors;
}
