import '../../styles/components/Card.css';

function Card({
  children,
  className = '',
  padding = 'md',
  hoverable = false,
  onClick,
  ...rest
}) {
  const isInteractive = Boolean(onClick);

  const classes = [
    'oppora-card',
    `oppora-card--pad-${padding}`,
    hoverable || isInteractive ? 'oppora-card--hoverable' : '',
    isInteractive ? 'oppora-card--clickable' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleKeyDown = (event) => {
    if (rest.onKeyDown) {
      rest.onKeyDown(event);
    }
    if (isInteractive && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      onClick(event);
    }
  };

  return (
    <div
      className={classes}
      onClick={onClick}
      onKeyDown={isInteractive ? handleKeyDown : rest.onKeyDown}
      role={isInteractive && !rest.role ? 'button' : rest.role}
      tabIndex={isInteractive && rest.tabIndex === undefined ? 0 : rest.tabIndex}
      {...rest}
    >
      {children}
    </div>
  );
}

export default Card;
