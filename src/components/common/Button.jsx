import { isValidElement } from 'react';
import '../../styles/components/Button.css';

function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  loading = false,
  children,
  icon,
  onClick,
  type = 'button',
  className = '',
  ...rest
}) {
  const isDisabled = disabled || loading;

  const classes = [
    'oppora-btn',
    `oppora-btn--${variant}`,
    `oppora-btn--${size}`,
    fullWidth ? 'oppora-btn--full' : '',
    loading ? 'oppora-btn--loading' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const renderIcon = () => {
    if (!icon) return null;
    if (isValidElement(icon)) return icon;
    const IconComponent = icon;
    if (typeof IconComponent === 'function' || (typeof IconComponent === 'object' && IconComponent.$$typeof)) {
      return <IconComponent size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} aria-hidden="true" />;
    }
    return icon;
  };

  return (
    <button
      type={type}
      className={classes}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={onClick}
      {...rest}
    >
      {loading && (
        <span className="oppora-btn__spinner" aria-hidden="true" />
      )}
      {!loading && icon && (
        <span className="oppora-btn__icon" aria-hidden="true">
          {renderIcon()}
        </span>
      )}
      {children && <span className="oppora-btn__label">{children}</span>}
    </button>
  );
}

export default Button;
