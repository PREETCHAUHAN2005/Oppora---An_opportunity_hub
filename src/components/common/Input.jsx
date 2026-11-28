import { forwardRef, isValidElement, useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import '../../styles/components/Input.css';

const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    icon,
    type = 'text',
    id,
    name,
    disabled = false,
    required = false,
    fullWidth = true,
    className = '',
    inputClassName = '',
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || name || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const describedBy = [
    error ? errorId : null,
    !error && helperText ? helperId : null,
  ]
    .filter(Boolean)
    .join(' ');

  const wrapperClasses = [
    'oppora-input-field',
    fullWidth ? 'oppora-input-field--full' : '',
    error ? 'oppora-input-field--error' : '',
    disabled ? 'oppora-input-field--disabled' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const controlClasses = [
    'oppora-input-control',
    icon ? 'oppora-input-control--with-icon' : '',
    isPassword ? 'oppora-input-control--with-toggle' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const renderIcon = () => {
    if (!icon) return null;
    if (isValidElement(icon)) return icon;
    const IconComponent = icon;
    if (typeof IconComponent === 'function' || (typeof IconComponent === 'object' && IconComponent.$$typeof)) {
      return <IconComponent size={16} aria-hidden="true" />;
    }
    return icon;
  };

  return (
    <div className={wrapperClasses}>
      {label && (
        <label htmlFor={inputId} className="oppora-input-label">
          <span>{label}</span>
          {required && (
            <span className="oppora-input-required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className={controlClasses}>
        {icon && (
          <span className="oppora-input-icon" aria-hidden="true">
            {renderIcon()}
          </span>
        )}

        <input
          ref={ref}
          id={inputId}
          name={name}
          type={resolvedType}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy || undefined}
          className={`oppora-input ${inputClassName}`.trim()}
          {...rest}
        />

        {isPassword && (
          <button
            type="button"
            className="oppora-input-toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={disabled}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} className="oppora-input-error" role="alert">
          {error}
        </p>
      )}

      {!error && helperText && (
        <p id={helperId} className="oppora-input-helper">
          {helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
