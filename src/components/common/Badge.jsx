import { isValidElement } from 'react';
import '../../styles/components/Badge.css';

const VARIANT_ALIASES = {
  'open-source': 'opensource',
  open_source: 'opensource',
  neutral: 'default',
};

function Badge({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  icon,
  className = '',
  ...rest
}) {
  const normalizedVariant = VARIANT_ALIASES[String(variant).toLowerCase()] || String(variant).toLowerCase();

  const classes = [
    'oppora-badge',
    `oppora-badge--${normalizedVariant}`,
    `oppora-badge--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const renderIcon = () => {
    if (!icon) return null;
    if (isValidElement(icon)) return icon;
    const IconComponent = icon;
    if (typeof IconComponent === 'function' || (typeof IconComponent === 'object' && IconComponent.$$typeof)) {
      return <IconComponent size={size === 'sm' ? 11 : 13} aria-hidden="true" />;
    }
    return icon;
  };

  return (
    <span className={classes} {...rest}>
      {dot && <span className="oppora-badge__dot" aria-hidden="true" />}
      {icon && <span className="oppora-badge__icon" aria-hidden="true">{renderIcon()}</span>}
      <span className="oppora-badge__label">{children}</span>
    </span>
  );
}

export default Badge;
