import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Send,
  Sparkles,
  Award,
  Clock,
  ArrowRight,
  Compass,
  UserCheck,
  Calendar,
  Activity,
  Kanban,
  AlertCircle,
  Database
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOpportunities } from '../context/OpportunityContext';
import { useToast } from '../components/common/Toast';
import { getRecommendations } from '../utils/recommendation';
import {
  daysBetween,
  formatDisplayDate,
  getTimeRemaining,
  getToday,
  isExpired
} from '../utils/dateUtils';
import { getCategoryColor } from '../utils/filterUtils';
import OpportunityCard from '../components/opportunities/OpportunityCard';
import '../styles/components/Dashboard.css';

function formatActivityTime(isoDate) {
  if (!isoDate) return '';
  const now = new Date();
  const then = new Date(isoDate);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDisplayDate(isoDate.slice(0, 10));
}

function getStageBadgeClass(stage) {
  switch (stage) {
    case 'Applied':
      return 'dashboard-activity__stage--applied';
    case 'Shortlisted':
      return 'dashboard-activity__stage--shortlisted';
    case 'Selected':
      return 'dashboard-activity__stage--selected';
    case 'Rejected':
      return 'dashboard-activity__stage--rejected';
    case 'Saved':
    default:
      return 'dashboard-activity__stage--saved';
  }
}

function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const {
    opportunities,
    deadlines,
    savedIds,
    applications,
    stats,
    getOpportunity,
    loadSampleWorkspace
  } = useOpportunities();

  const handleLoadSample = () => {
    loadSampleWorkspace();
    toast.success('Sample workspace data loaded for demonstration.');
  };

  const isWorkspaceEmpty = stats.savedCount === 0 && stats.total === 0;

  const hasProfile = useMemo(() => {
    if (!user) return false;
    return Boolean(
      (user.skills && user.skills.length > 0) ||
      (user.interests && user.interests.length > 0) ||
      (user.preferredCategories && user.preferredCategories.length > 0) ||
      user.degree ||
      user.academicYear
    );
  }, [user]);

  const recommendedOpportunities = useMemo(() => {
    if (!hasProfile) return [];
    return getRecommendations(opportunities, user, deadlines, 4);
  }, [hasProfile, opportunities, user, deadlines]);

  const upcomingDeadlines = useMemo(() => {
    const today = getToday();
    const relevantIds = new Set([
      ...savedIds,
      ...applications.map(app => app.oppId)
    ]);

    return [...relevantIds]
      .map(id => {
        const opp = getOpportunity(id);
        const deadline = deadlines[id];
        if (!opp || !deadline || isExpired(deadline)) return null;
        return {
          ...opp,
          deadline,
          daysLeft: daysBetween(today, deadline)
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .slice(0, 5);
  }, [savedIds, applications, deadlines, getOpportunity]);

  const recentActivity = useMemo(() => {
    const entries = [];
    applications.forEach(app => {
      const opp = getOpportunity(app.oppId);
      const historyList = app.history || [];
      historyList.forEach((item, index) => {
        entries.push({
          id: `${app.id}-${index}-${item.date}`,
          oppId: app.oppId,
          title: opp ? opp.title : 'Opportunity',
          organization: opp ? opp.organization : '',
          stage: item.stage,
          action: item.action || `Moved to ${item.stage}`,
          date: item.date
        });
      });
    });

    return entries
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [applications, getOpportunity]);

  const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : 'Student';

  const statCards = [
    {
      key: 'saved',
      label: 'Saved',
      value: stats.savedCount,
      subtitle: 'Bookmarked to review',
      icon: Bookmark,
      to: '/saved',
      tone: 'saved'
    },
    {
      key: 'applied',
      label: 'Applied',
      value: stats.Applied,
      subtitle: 'Submitted applications',
      icon: Send,
      to: '/tracker',
      tone: 'applied'
    },
    {
      key: 'shortlisted',
      label: 'Shortlisted',
      value: stats.Shortlisted,
      subtitle: 'In active evaluation',
      icon: Sparkles,
      to: '/tracker',
      tone: 'shortlisted'
    },
    {
      key: 'selected',
      label: 'Selected',
      value: stats.Selected,
      subtitle: 'Offers & selections',
      icon: Award,
      to: '/tracker',
      tone: 'selected'
    }
  ];

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div className="dashboard-header__content">
          <div className="dashboard-breadcrumb" aria-label="Breadcrumb">
            <span>Workspace</span>
            <span className="dashboard-breadcrumb__sep" aria-hidden="true">/</span>
            <span className="dashboard-breadcrumb__current">Overview</span>
          </div>
          <h1 className="dashboard-header__title">Your opportunity workspace.</h1>
          <p className="dashboard-header__subtitle">
            Welcome back, {firstName}. Stay on top of upcoming deadlines, track your application pipeline, and explore opportunities matched to your profile.
          </p>
        </div>

        <div className="dashboard-quick-actions" aria-label="Quick actions">
          {isWorkspaceEmpty && (
            <button
              type="button"
              className="dashboard-btn dashboard-btn--secondary"
              onClick={handleLoadSample}
            >
              <Database size={16} aria-hidden="true" />
              <span>Load Sample Data</span>
            </button>
          )}
          <Link to="/explore" className="dashboard-btn dashboard-btn--primary">
            <Compass size={16} aria-hidden="true" />
            <span>Explore Opportunities</span>
          </Link>
          <Link to="/profile" className="dashboard-btn dashboard-btn--secondary">
            <UserCheck size={16} aria-hidden="true" />
            <span>{hasProfile ? 'Update Profile' : 'Complete Profile'}</span>
          </Link>
        </div>
      </header>

      <section className="dashboard-stats" aria-label="Application statistics">
        {statCards.map(card => {
          const IconComponent = card.icon;
          return (
            <Link
              key={card.key}
              to={card.to}
              className={`dashboard-stat-card dashboard-stat-card--${card.tone}`}
            >
              <div className="dashboard-stat-card__top">
                <span className="dashboard-stat-card__label">{card.label}</span>
                <span className="dashboard-stat-card__icon" aria-hidden="true">
                  <IconComponent size={18} />
                </span>
              </div>
              <div className="dashboard-stat-card__value">{card.value}</div>
              <p className="dashboard-stat-card__subtitle">{card.subtitle}</p>
            </Link>
          );
        })}
      </section>

      <div className="dashboard-grid">
        <div className="dashboard-main-stack">
          <section className="dashboard-panel dashboard-recommended" aria-labelledby="recommended-heading">
            <div className="dashboard-panel__header">
              <div>
                <h2 id="recommended-heading" className="dashboard-panel__title">
                  Recommended for you
                </h2>
                <p className="dashboard-panel__desc">
                  {hasProfile
                    ? 'Preference compatibility based on your skills, eligibility, interests, and location (not selection probability).'
                    : 'Personalize your feed by adding your skills, degree, and interests.'}
                </p>
              </div>
              <Link to="/explore" className="dashboard-panel__link">
                <span>View all</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            {!hasProfile ? (
              <div className="dashboard-profile-prompt">
                <div className="dashboard-profile-prompt__icon" aria-hidden="true">
                  <UserCheck size={24} />
                </div>
                <div className="dashboard-profile-prompt__body">
                  <h3>Complete your student profile</h3>
                  <p>
                    Add your degree, academic year, skills, and preferred categories so Oppora can surface the most relevant internships, scholarships, and hackathons.
                  </p>
                  <div className="dashboard-profile-prompt__actions">
                    <Link to="/profile" className="dashboard-btn dashboard-btn--primary">
                      <span>Complete Profile</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                    <Link to="/explore" className="dashboard-btn dashboard-btn--ghost">
                      <span>Browse All</span>
                    </Link>
                  </div>
                </div>
              </div>
            ) : recommendedOpportunities.length === 0 ? (
              <div className="dashboard-empty-box">
                <AlertCircle size={22} aria-hidden="true" />
                <p>
                  No active opportunities match your current profile filters. Try broadening your preferences or exploring all listings.
                </p>
                <div className="dashboard-empty-box__actions">
                  <Link to="/profile" className="dashboard-btn dashboard-btn--secondary">
                    Adjust Preferences
                  </Link>
                  <Link to="/explore" className="dashboard-btn dashboard-btn--primary">
                    Explore Opportunities
                  </Link>
                </div>
              </div>
            ) : (
              <div className="dashboard-recommended__grid">
                {recommendedOpportunities.map(opp => (
                  <OpportunityCard
                    key={opp.id}
                    opportunity={opp}
                    deadline={deadlines[opp.id]}
                    recommendation={opp.recommendation}
                    compact
                  />
                ))}
              </div>
            )}
          </section>

          <section className="dashboard-panel" aria-labelledby="pipeline-overview-heading">
            <div className="dashboard-panel__header">
              <div>
                <h2 id="pipeline-overview-heading" className="dashboard-panel__title">
                  Application pipeline overview
                </h2>
                <p className="dashboard-panel__desc">
                  Total tracked applications: <strong>{stats.total}</strong> across all stages.
                </p>
              </div>
              <Link to="/tracker" className="dashboard-panel__link">
                <Kanban size={15} aria-hidden="true" />
                <span>Open Tracker</span>
              </Link>
            </div>

            <div className="dashboard-pipeline-bars">
              {[
                { label: 'Saved', count: stats.Saved, tone: 'saved' },
                { label: 'Applied', count: stats.Applied, tone: 'applied' },
                { label: 'Shortlisted', count: stats.Shortlisted, tone: 'shortlisted' },
                { label: 'Selected', count: stats.Selected, tone: 'selected' }
              ].map((stage) => {
                const pct = stats.total > 0 ? Math.round((stage.count / stats.total) * 100) : 0;
                return (
                  <div key={stage.label} className="dashboard-pipeline-row">
                    <div className="dashboard-pipeline-row__meta">
                      <span className="dashboard-pipeline-row__label">{stage.label}</span>
                      <span className="dashboard-pipeline-row__count">
                        {stage.count} ({pct}%)
                      </span>
                    </div>
                    <div className="dashboard-pipeline-track">
                      <div
                        className={`dashboard-pipeline-fill dashboard-pipeline-fill--${stage.tone}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="dashboard-sidebar-stack">
          <section className="dashboard-panel" aria-labelledby="deadlines-heading">
            <div className="dashboard-panel__header">
              <div>
                <h2 id="deadlines-heading" className="dashboard-panel__title">
                  Upcoming deadlines
                </h2>
                <p className="dashboard-panel__desc">
                  Next deadlines from your saved &amp; tracked list.
                </p>
              </div>
              <Link to="/calendar" className="dashboard-panel__link">
                <Calendar size={15} aria-hidden="true" />
                <span>Calendar</span>
              </Link>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <div className="dashboard-empty-inline">
                <Clock size={20} aria-hidden="true" />
                <p>No upcoming deadlines from saved or tracked opportunities yet.</p>
                <Link to="/explore" className="dashboard-inline-link">
                  Discover opportunities <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ul className="dashboard-deadlines-list">
                {upcomingDeadlines.map(item => {
                  const categoryColor = getCategoryColor(item.category);
                  const isUrgent = item.daysLeft <= 5;
                  return (
                    <li key={item.id} className="dashboard-deadline-item">
                      <span
                        className="dashboard-deadline-item__accent"
                        style={{ backgroundColor: categoryColor }}
                        aria-hidden="true"
                      />
                      <div className="dashboard-deadline-item__main">
                        <div className="dashboard-deadline-item__top">
                          <Link
                            to={`/opportunity/${item.id}`}
                            className="dashboard-deadline-item__title"
                          >
                            {item.title}
                          </Link>
                          <span
                            className="dashboard-deadline-item__category"
                            style={{
                              color: categoryColor,
                              borderColor: categoryColor
                            }}
                          >
                            {item.category}
                          </span>
                        </div>
                        <div className="dashboard-deadline-item__meta">
                          <span className="dashboard-deadline-item__org">
                            {item.organization}
                          </span>
                          <span className="dashboard-deadline-item__dot" aria-hidden="true">·</span>
                          <span className="dashboard-deadline-item__date">
                            {formatDisplayDate(item.deadline)}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`dashboard-deadline-item__remaining ${
                          isUrgent ? 'dashboard-deadline-item__remaining--urgent' : ''
                        }`}
                      >
                        {getTimeRemaining(item.deadline)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="dashboard-panel" aria-labelledby="activity-heading">
            <div className="dashboard-panel__header">
              <div>
                <h2 id="activity-heading" className="dashboard-panel__title">
                  Recent activity
                </h2>
                <p className="dashboard-panel__desc">
                  Latest status updates in your tracker.
                </p>
              </div>
              <Link to="/tracker" className="dashboard-panel__link">
                <Kanban size={15} aria-hidden="true" />
                <span>Tracker</span>
              </Link>
            </div>

            {recentActivity.length === 0 ? (
              <div className="dashboard-empty-inline">
                <Activity size={20} aria-hidden="true" />
                <p>No application activity yet. Add an opportunity to your tracker to log progress.</p>
                <Link to="/tracker" className="dashboard-inline-link">
                  Go to Tracker <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ul className="dashboard-activity-list">
                {recentActivity.map(entry => (
                  <li key={entry.id} className="dashboard-activity-item">
                    <span className="dashboard-activity-item__bullet" aria-hidden="true" />
                    <div className="dashboard-activity-item__content">
                      <div className="dashboard-activity-item__row">
                        <Link
                          to={`/opportunity/${entry.oppId}`}
                          className="dashboard-activity-item__title"
                        >
                          {entry.title}
                        </Link>
                        <span className="dashboard-activity-item__time">
                          {formatActivityTime(entry.date)}
                        </span>
                      </div>
                      <div className="dashboard-activity-item__detail">
                        <span className="dashboard-activity-item__action">{entry.action}</span>
                        {entry.organization && (
                          <span className="dashboard-activity-item__org">
                            at {entry.organization}
                          </span>
                        )}
                        <span className={`dashboard-activity__stage ${getStageBadgeClass(entry.stage)}`}>
                          {entry.stage}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="dashboard-panel dashboard-actions-panel" aria-labelledby="quick-actions-heading">
            <h2 id="quick-actions-heading" className="dashboard-panel__title">
              Quick actions
            </h2>
            <div className="dashboard-actions-panel__list">
              <Link to="/explore" className="dashboard-action-tile">
                <div className="dashboard-action-tile__icon">
                  <Compass size={18} aria-hidden="true" />
                </div>
                <div className="dashboard-action-tile__text">
                  <span className="dashboard-action-tile__label">Explore Opportunities</span>
                  <span className="dashboard-action-tile__hint">
                    Filter {opportunities.length}+ curated student listings
                  </span>
                </div>
                <ArrowRight size={16} className="dashboard-action-tile__arrow" aria-hidden="true" />
              </Link>

              <Link to="/profile" className="dashboard-action-tile">
                <div className="dashboard-action-tile__icon">
                  <UserCheck size={18} aria-hidden="true" />
                </div>
                <div className="dashboard-action-tile__text">
                  <span className="dashboard-action-tile__label">
                    {hasProfile ? 'Manage Student Profile' : 'Complete Your Profile'}
                  </span>
                  <span className="dashboard-action-tile__hint">
                    Refine skills, degree &amp; match preferences
                  </span>
                </div>
                <ArrowRight size={16} className="dashboard-action-tile__arrow" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
