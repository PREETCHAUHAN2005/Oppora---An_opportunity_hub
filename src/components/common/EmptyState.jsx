import { isValidElement } from 'react';
import { Link } from 'react-router-dom';
import { Inbox } from 'lucide-react';
import Button from './Button';
import '../../styles/components/EmptyState.css';

function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionTo,
  actionVariant = 'primary',
  actionIcon,
  action,
  compact = false,
  className = '',
}) {
  const classes = [
    'oppora-empty-state',
    compact ? 'oppora-empty-state--compact' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const renderIcon = () => {
    if (!icon) {
      return <Inbox size={28} aria-hidden="true" />;
    }
    if (isValidElement(icon)) return icon;
    const IconComponent = icon;
    if (typeof IconComponent === 'function' || (typeof IconComponent === 'object' && IconComponent.$$typeof)) {
      return <IconComponent size={28} aria-hidden="true" />;
    }
    return icon;
  };

  return (
    <div className={classes}>
      <div className="oppora-empty-state__icon" aria-hidden="true">
        {renderIcon()}
      </div>

      {title && <h3 className="oppora-empty-state__title">{title}</h3>}

      {description && (
        <p className="oppora-empty-state__description">{description}</p>
      )}

      {(action || (actionLabel && (onAction || actionTo))) && (
        <div className="oppora-empty-state__action">
          {action ||
            (actionTo ? (
              <Link to={actionTo} className={`oppora-btn oppora-btn--${actionVariant} oppora-btn--md`}>
                {actionLabel}
              </Link>
            ) : (
              <Button
                variant={actionVariant}
                icon={actionIcon}
                onClick={onAction}
              >
                {actionLabel}
              </Button>
            ))}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
