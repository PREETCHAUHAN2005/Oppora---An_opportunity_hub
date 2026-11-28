import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, ArrowRight, Clock, MapPin, Sparkles } from 'lucide-react';
import { formatBenefits, getCategoryColor } from '../../utils/filterUtils';
import {
  formatDisplayDate,
  getTimeRemaining,
  isExpired,
  daysBetween,
  getToday
} from '../../utils/dateUtils';
import { useAuth } from '../../context/AuthContext';
import { useOpportunities } from '../../context/OpportunityContext';
import { useToast } from '../common/Toast';
import '../../styles/components/OpportunityCard.css';

/**
 * Displays a single student opportunity card with organization badge,
 * category tag, bookmark action, deadline urgency, optional recommendation
 * compatibility explanation, and key benefits.
 */
function OpportunityCard({
  opportunity,
  deadline,
  onSave,
  isSaved: isSavedProp,
  compact = false,
  viewMode = 'grid',
  recommendation = null
}) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { isSaved: contextIsSaved, toggleSaved } = useOpportunities();
  const { toast } = useToast();

  if (!opportunity) return null;

  const {
    id,
    title,
    organization,
    orgInitial,
    category,
    location,
    workMode,
    benefits
  } = opportunity;

  const isSaved = isSavedProp !== undefined ? isSavedProp : contextIsSaved(id);
  const isListMode = viewMode === 'list';
  const categoryColor = getCategoryColor(category);
  const initial = (orgInitial || organization?.charAt(0) || 'O').toUpperCase();
  const benefitText = formatBenefits(benefits);

  const locationParts = [location, workMode].filter(Boolean);
  const locationText =
    locationParts.length === 2 && locationParts[0].toLowerCase() === locationParts[1].toLowerCase()
      ? locationParts[0]
      : locationParts.join(' · ');

  const hasDeadline = Boolean(deadline);
  const expired = hasDeadline ? isExpired(deadline) : false;
  const daysLeft = hasDeadline ? daysBetween(getToday(), deadline) : null;
  const isUrgent = hasDeadline && !expired && daysLeft !== null && daysLeft < 7;
  const remainingLabel = hasDeadline ? getTimeRemaining(deadline) : '';
  const formattedDate = hasDeadline ? formatDisplayDate(deadline) : '';

  const handleBookmarkClick = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (onSave) {
      onSave(id);
      return;
    }

    if (!isAuthenticated) {
      toast.info('Please log in to save opportunities to your workspace.');
      navigate('/login');
      return;
    }

    const wasSaved = contextIsSaved(id);
    toggleSaved(id);
    if (wasSaved) {
      toast.info(`Removed "${title}" from saved opportunities.`);
    } else {
      toast.success(`Saved "${title}" to your bookmarks.`);
    }
  };

  return (
    <article
      className={`opportunity-card${compact ? ' opportunity-card--compact' : ''}${
        isListMode ? ' opportunity-card--list' : ''
      }${expired ? ' opportunity-card--expired' : ''}`}
      style={{ '--card-category-color': categoryColor }}
    >
      <div className="opportunity-card__top">
        <div className="opportunity-card__org">
          <span
            className="opportunity-card__avatar"
            style={{
              backgroundColor: `color-mix(in srgb, ${categoryColor} 14%, transparent)`,
              color: categoryColor
            }}
            aria-hidden="true"
          >
            {initial}
          </span>
          <div className="opportunity-card__org-meta">
            <span
              className="opportunity-card__category"
              style={{ color: categoryColor }}
            >
              {category}
            </span>
            <span className="opportunity-card__org-name">{organization}</span>
          </div>
        </div>

        <button
          type="button"
          className={`opportunity-card__bookmark${
            isSaved ? ' opportunity-card__bookmark--saved' : ''
          }`}
          onClick={handleBookmarkClick}
          aria-label={isSaved ? `Remove ${title} from saved` : `Save ${title}`}
          aria-pressed={Boolean(isSaved)}
          title={isSaved ? 'Saved' : 'Save opportunity'}
        >
          <Bookmark
            size={17}
            strokeWidth={2}
            fill={isSaved ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      <div className="opportunity-card__body">
        <h3 className="opportunity-card__title">
          <Link to={`/opportunity/${id}`} className="opportunity-card__title-link">
            {title}
          </Link>
        </h3>

        {recommendation && recommendation.score > 0 && (
          <div className="opportunity-card__match">
            <span
              className="opportunity-card__match-score"
              title="Preference compatibility based on your profile (not a selection probability)"
            >
              <Sparkles size={12} aria-hidden="true" />
              <span>{recommendation.score}% compatibility</span>
            </span>
            {recommendation.reasons?.[0] && (
              <span className="opportunity-card__match-reason">
                {recommendation.reasons[0]}
              </span>
            )}
          </div>
        )}

        {hasDeadline && (isUrgent || expired || !compact) && (
          <div className="opportunity-card__deadline-row">
            {expired ? (
              <span className="opportunity-card__urgency opportunity-card__urgency--expired">
                <Clock size={13} aria-hidden="true" />
                <span>Expired · {formattedDate}</span>
              </span>
            ) : isUrgent ? (
              <span
                className={`opportunity-card__urgency${
                  daysLeft <= 2 ? ' opportunity-card__urgency--critical' : ''
                }`}
              >
                <Clock size={13} aria-hidden="true" />
                <span>{remainingLabel}</span>
                <span className="opportunity-card__deadline-dot" aria-hidden="true">
                  ·
                </span>
                <span>{formattedDate}</span>
              </span>
            ) : (
              <span className="opportunity-card__deadline-meta">
                <Clock size={13} aria-hidden="true" />
                <span>
                  Due {formattedDate} ({remainingLabel})
                </span>
              </span>
            )}
          </div>
        )}
      </div>

      <div className="opportunity-card__footer">
        <div className="opportunity-card__details">
          <span className="opportunity-card__benefit">{benefitText}</span>
          {locationText && (
            <>
              <span className="opportunity-card__separator" aria-hidden="true">
                ·
              </span>
              <span className="opportunity-card__location">
                <MapPin size={13} aria-hidden="true" />
                <span>{locationText}</span>
              </span>
            </>
          )}
        </div>

        <Link to={`/opportunity/${id}`} className="opportunity-card__link">
          <span>View opportunity</span>
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export default OpportunityCard;
