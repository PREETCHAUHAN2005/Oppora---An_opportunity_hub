import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronRight,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  CheckCircle2,
  Clock,
  Calendar,
  MapPin,
  Sparkles,
  GraduationCap,
  Award,
  FileText,
  Info,
  Share2,
  Check,
  ExternalLink,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOpportunities } from '../context/OpportunityContext';
import { formatDisplayDate, getTimeRemaining, isExpired } from '../utils/dateUtils';
import { formatBenefits, getCategoryColor } from '../utils/filterUtils';
import Badge from '../components/common/Badge';
import OpportunityCard from '../components/opportunities/OpportunityCard';
import { useToast } from '../components/common/Toast';
import '../styles/components/OpportunityDetails.css';

function formatAcademicYears(years = []) {
  if (!years || years.length === 0) return 'All academic years';
  if (years.length === 4 && [1, 2, 3, 4].every((y) => years.includes(y))) {
    return 'All undergraduate years (1st – 4th Year)';
  }
  const labels = {
    1: '1st Year',
    2: '2nd Year',
    3: '3rd Year',
    4: '4th Year'
  };
  return years
    .slice()
    .sort((a, b) => a - b)
    .map((y) => labels[y] || `Year ${y}`)
    .join(', ');
}

export default function OpportunityDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, loginWithDemo } = useAuth();
  const { toast } = useToast();
  const {
    opportunities,
    deadlines,
    getOpportunity,
    toggleSaved,
    isSaved,
    addApplication,
    isTracked,
    getApplication
  } = useOpportunities();

  const [copied, setCopied] = useState(false);
  const [authNotice, setAuthNotice] = useState(false);

  const opportunity = getOpportunity(id);

  const relatedOpportunities = useMemo(() => {
    if (!opportunity) return [];
    return opportunities
      .filter((item) => item.category === opportunity.category && item.id !== opportunity.id)
      .slice(0, 3);
  }, [opportunities, opportunity]);

  if (!opportunity) {
    return (
      <div className="opp-detail-page">
        <div className="container">
          <div className="opp-not-found">
            <div className="opp-not-found__icon">
              <AlertCircle size={36} />
            </div>
            <h1 className="opp-not-found__title">Opportunity not found</h1>
            <p className="opp-not-found__text">
              The opportunity you are looking for may have been removed or the link might be incorrect.
            </p>
            <div className="opp-not-found__actions">
              <Link to="/explore" className="opp-btn opp-btn--primary">
                Explore Opportunities
              </Link>
              <button
                type="button"
                className="opp-btn opp-btn--secondary"
                onClick={() => navigate(-1)}
              >
                <ArrowLeft size={16} />
                <span>Go back</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const deadline = deadlines[opportunity.id];
  const remainingText = deadline ? getTimeRemaining(deadline) : 'Rolling deadline';
  const expired = deadline ? isExpired(deadline) : false;
  const saved = isSaved(opportunity.id);
  const tracked = isTracked(opportunity.id);
  const application = getApplication(opportunity.id);
  const categoryColor = getCategoryColor(opportunity.category);
  const benefitsText = formatBenefits(opportunity.benefits);

  const handleSaveToggle = () => {
    if (!isAuthenticated) {
      setAuthNotice(true);
      toast.info('Sign in to bookmark opportunities.');
      return;
    }
    setAuthNotice(false);
    const wasSaved = isSaved(opportunity.id);
    toggleSaved(opportunity.id);
    if (wasSaved) {
      toast.info(`Removed "${opportunity.title}" from saved.`);
    } else {
      toast.success(`Saved "${opportunity.title}" to bookmarks.`);
    }
  };

  const handleTrackOpportunity = () => {
    if (!isAuthenticated) {
      setAuthNotice(true);
      toast.info('Sign in to track applications in your workspace.');
      return;
    }
    setAuthNotice(false);
    if (!tracked) {
      addApplication(opportunity.id, 'Saved');
      toast.success(`Added "${opportunity.title}" to your Application Tracker.`);
    } else {
      navigate('/tracker');
    }
  };

  const handleQuickDemoSignIn = () => {
    loginWithDemo();
    setAuthNotice(false);
    toast.success('Signed in with demo student account.');
  };

  const handleShare = async () => {
    try {
      if (navigator.clipboard && window.location?.href) {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Clipboard access unavailable
    }
  };

  return (
    <div className="opp-detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="opp-breadcrumb" aria-label="Breadcrumb">
          <Link to="/" className="opp-breadcrumb__link">
            Home
          </Link>
          <ChevronRight size={14} className="opp-breadcrumb__sep" aria-hidden="true" />
          <Link to="/explore" className="opp-breadcrumb__link">
            Explore
          </Link>
          <ChevronRight size={14} className="opp-breadcrumb__sep" aria-hidden="true" />
          <Link
            to={`/explore?category=${encodeURIComponent(opportunity.category)}`}
            className="opp-breadcrumb__link"
          >
            {opportunity.category}
          </Link>
          <ChevronRight size={14} className="opp-breadcrumb__sep" aria-hidden="true" />
          <span className="opp-breadcrumb__current" aria-current="page">
            {opportunity.title}
          </span>
        </nav>

        {/* Demo Notice Banner */}
        {opportunity.isDemo && (
          <div className="demo-notice opp-detail-demo-banner" role="note">
            <Info size={16} aria-hidden="true" />
            <span>
              <strong>Sample Data Notice:</strong> This is fictional sample data curated for academic demonstration. No external application is submitted from this page.
            </span>
          </div>
        )}

        {/* Two-Column Detail Layout */}
        <div className="opp-detail-layout">
          {/* Left 2/3 Content */}
          <div className="opp-detail-main">
            {/* Hero / Overview Card */}
            <section className="opp-detail-card opp-detail-hero">
              <div className="opp-detail-hero__top">
                <div
                  className="opp-detail-org-avatar"
                  style={{ backgroundColor: categoryColor }}
                  aria-hidden="true"
                >
                  {opportunity.orgInitial || opportunity.organization?.[0] || 'O'}
                </div>

                <div className="opp-detail-hero__badges">
                  <Badge
                    variant={opportunity.category}
                    className="opp-detail-category-badge"
                  >
                    {opportunity.category}
                  </Badge>
                  {opportunity.featured && (
                    <span className="opp-featured-tag">
                      <Sparkles size={13} aria-hidden="true" />
                      Featured
                    </span>
                  )}
                </div>
              </div>

              <h1 className="opp-detail-title">{opportunity.title}</h1>

              <div className="opp-detail-org-row">
                <span className="opp-detail-org-name">{opportunity.organization}</span>
                <span className="opp-detail-meta-dot" aria-hidden="true">•</span>
                <span className="opp-detail-meta-inline">
                  <MapPin size={15} aria-hidden="true" />
                  {opportunity.location}
                </span>
                <span className="opp-detail-meta-dot" aria-hidden="true">•</span>
                <span className="opp-detail-meta-inline">
                  <Briefcase size={15} aria-hidden="true" />
                  {opportunity.workMode}
                </span>
              </div>
            </section>

            {/* Description */}
            <section className="opp-detail-card">
              <h2 className="opp-section-heading">
                <FileText size={18} aria-hidden="true" />
                <span>About this Opportunity</span>
              </h2>
              <p className="opp-detail-description">{opportunity.description}</p>
            </section>

            {/* Eligibility */}
            <section className="opp-detail-card">
              <h2 className="opp-section-heading">
                <GraduationCap size={18} aria-hidden="true" />
                <span>Eligibility Criteria</span>
              </h2>
              <div className="opp-eligibility-grid">
                <div className="opp-eligibility-item">
                  <span className="opp-eligibility-item__label">Eligible Degrees</span>
                  <div className="opp-tag-list">
                    {(opportunity.eligibleDegrees || []).length > 0 ? (
                      opportunity.eligibleDegrees.map((degree) => (
                        <span key={degree} className="opp-info-chip">
                          {degree}
                        </span>
                      ))
                    ) : (
                      <span className="opp-muted-text">Open to all degree programs</span>
                    )}
                  </div>
                </div>

                <div className="opp-eligibility-item">
                  <span className="opp-eligibility-item__label">Academic Year</span>
                  <p className="opp-eligibility-item__value">
                    {formatAcademicYears(opportunity.eligibleYears)}
                  </p>
                </div>
              </div>
            </section>

            {/* Required Skills & Topics */}
            <section className="opp-detail-card">
              <h2 className="opp-section-heading">
                <Sparkles size={18} aria-hidden="true" />
                <span>Skills &amp; Focus Areas</span>
              </h2>

              <div className="opp-skills-block">
                <span className="opp-eligibility-item__label">Required Skills</span>
                {(opportunity.requiredSkills || []).length > 0 ? (
                  <div className="opp-tag-list">
                    {opportunity.requiredSkills.map((skill) => (
                      <Badge key={skill} variant="skill" className="opp-skill-badge">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="opp-muted-text">
                    No prior specialized technical skills required. Beginners are welcome to apply.
                  </p>
                )}
              </div>

              {(opportunity.interests || []).length > 0 && (
                <div className="opp-skills-block opp-skills-block--spaced">
                  <span className="opp-eligibility-item__label">Related Topics</span>
                  <div className="opp-tag-list">
                    {opportunity.interests.map((interest) => (
                      <span key={interest} className="opp-topic-tag">
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Perks */}
            {(opportunity.perks || []).length > 0 && (
              <section className="opp-detail-card">
                <h2 className="opp-section-heading">
                  <Award size={18} aria-hidden="true" />
                  <span>Perks &amp; Takeaways</span>
                </h2>
                <ul className="opp-perks-list">
                  {opportunity.perks.map((perk) => (
                    <li key={perk} className="opp-perks-list__item">
                      <CheckCircle2 size={16} className="opp-perks-list__icon" aria-hidden="true" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Application Instructions */}
            <section className="opp-detail-card opp-detail-instructions">
              <h2 className="opp-section-heading">
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>How to Apply</span>
              </h2>
              <p className="opp-detail-description">
                {opportunity.applicationInstructions ||
                  'Prepare your resume and relevant portfolio links, then track your progress using the Oppora Application Tracker.'}
              </p>
            </section>
          </div>

          {/* Right 1/3 Sticky Sidebar */}
          <aside className="opp-detail-sidebar" aria-label="Opportunity summary and actions">
            <div className="opp-sidebar-card">
              {/* Deadline Header */}
              <div className={`opp-sidebar-deadline ${expired ? 'is-expired' : ''}`}>
                <div className="opp-sidebar-deadline__row">
                  <span className="opp-sidebar-deadline__label">Application Deadline</span>
                  <span className={`opp-countdown-pill ${expired ? 'is-expired' : ''}`}>
                    <Clock size={13} aria-hidden="true" />
                    {remainingText}
                  </span>
                </div>
                <div className="opp-sidebar-deadline__date">
                  <Calendar size={17} aria-hidden="true" />
                  <span>{deadline ? formatDisplayDate(deadline) : 'Open / Rolling'}</span>
                </div>
              </div>

              {/* Key Facts */}
              <dl className="opp-sidebar-facts">
                <div className="opp-sidebar-fact">
                  <dt>Benefits / Stipend</dt>
                  <dd className="opp-sidebar-fact__highlight">{benefitsText}</dd>
                </div>
                <div className="opp-sidebar-fact">
                  <dt>Location</dt>
                  <dd>{opportunity.location}</dd>
                </div>
                <div className="opp-sidebar-fact">
                  <dt>Work Mode</dt>
                  <dd>{opportunity.workMode}</dd>
                </div>
                <div className="opp-sidebar-fact">
                  <dt>Category</dt>
                  <dd>{opportunity.category}</dd>
                </div>
              </dl>

              {/* Action Buttons */}
              <div className="opp-sidebar-actions">
                <button
                  type="button"
                  className={`opp-btn opp-btn--primary opp-btn--full ${tracked ? 'is-tracked' : ''}`}
                  onClick={handleTrackOpportunity}
                  disabled={expired && !tracked}
                >
                  {tracked ? (
                    <>
                      <CheckCircle2 size={18} aria-hidden="true" />
                      <span>Tracked ({application?.stage || 'Saved'}) — Open Tracker</span>
                    </>
                  ) : (
                    <>
                      <ExternalLink size={18} aria-hidden="true" />
                      <span>{expired ? 'Applications Closed' : 'Track Application'}</span>
                    </>
                  )}
                </button>

                <div className="opp-sidebar-secondary-row">
                  <button
                    type="button"
                    className={`opp-btn opp-btn--secondary opp-btn--flex ${saved ? 'is-saved' : ''}`}
                    onClick={handleSaveToggle}
                    aria-pressed={saved}
                  >
                    {saved ? (
                      <>
                        <BookmarkCheck size={17} aria-hidden="true" />
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        <Bookmark size={17} aria-hidden="true" />
                        <span>Save</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className="opp-btn opp-btn--ghost"
                    onClick={handleShare}
                    aria-label="Copy opportunity link"
                  >
                    {copied ? <Check size={17} /> : <Share2 size={17} />}
                    <span>{copied ? 'Copied' : 'Share'}</span>
                  </button>
                </div>
              </div>

              {/* Prompt if user tries to save/track while signed out */}
              {authNotice && !isAuthenticated && (
                <div className="opp-auth-prompt" role="alert">
                  <p className="opp-auth-prompt__text">
                    Sign in to save bookmarks and track applications in your personal workspace.
                  </p>
                  <div className="opp-auth-prompt__actions">
                    <button
                      type="button"
                      className="opp-auth-prompt__demo"
                      onClick={handleQuickDemoSignIn}
                    >
                      Continue as Demo Student
                    </button>
                    <Link to="/login" className="opp-auth-prompt__link">
                      Go to Login
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* Related Opportunities */}
        {relatedOpportunities.length > 0 && (
          <section className="opp-related" aria-label="Related opportunities">
            <div className="opp-related__header">
              <div>
                <h2 className="opp-related__title">Related {opportunity.category} Opportunities</h2>
                <p className="opp-related__subtitle">
                  Explore more opportunities in the same category.
                </p>
              </div>
              <Link
                to={`/explore?category=${encodeURIComponent(opportunity.category)}`}
                className="opp-related__view-all"
              >
                View all {opportunity.category}
                <ChevronRight size={16} />
              </Link>
            </div>

            <div className="opp-related__grid">
              {relatedOpportunities.map((relOpp) => (
                <OpportunityCard
                  key={relOpp.id}
                  opportunity={relOpp}
                  deadline={deadlines[relOpp.id]}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
