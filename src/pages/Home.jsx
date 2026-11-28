import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  ArrowUpRight,
  ArrowRight,
  Compass,
  BookmarkCheck,
  Kanban,
  CalendarClock,
  Layers,
  Target,
  BellRing,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { useOpportunities } from '../context/OpportunityContext';
import { useAuth } from '../context/AuthContext';
import OpportunityCard from '../components/opportunities/OpportunityCard';
import { useToast } from '../components/common/Toast';
import { CATEGORIES } from '../utils/filterUtils';
import '../styles/components/Home.css';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Discover curated listings',
    description:
      'Browse curated internships, scholarships, hackathons, fellowships, and open-source programs tailored for students.',
    icon: Compass
  },
  {
    step: '02',
    title: 'Save what fits your goals',
    description:
      'Bookmark promising opportunities in one click and compare stipends, eligibility, and deadlines side by side.',
    icon: BookmarkCheck
  },
  {
    step: '03',
    title: 'Track every application',
    description:
      'Move applications across Saved, Applied, Shortlisted, and Selected stages on your personal Kanban board.',
    icon: Kanban
  },
  {
    step: '04',
    title: 'Stay ahead of deadlines',
    description:
      'Get clear countdowns and urgent alerts for opportunities closing within 7 days so you never miss a cutoff.',
    icon: CalendarClock
  }
];

const KANBAN_PREVIEW_COLUMNS = [
  {
    stage: 'Saved',
    tone: 'neutral',
    items: [
      { title: 'Open Source Contributor Program', org: 'CodeForge', meta: '₹30,000 stipend' },
      { title: 'Campus Fellowship Program', org: 'BrightPath Institute', meta: 'Hybrid · India' }
    ]
  },
  {
    stage: 'Applied',
    tone: 'info',
    items: [
      { title: 'Software Engineering Intern', org: 'TechNova', meta: '₹25,000/month' },
      { title: 'Build for Tomorrow', org: 'DevSphere', meta: 'Due in 5 days' }
    ]
  },
  {
    stage: 'Shortlisted',
    tone: 'warning',
    items: [
      { title: 'Future Engineers Grant', org: 'Elevate Foundation', meta: 'Interview scheduled' }
    ]
  },
  {
    stage: 'Selected',
    tone: 'success',
    items: [
      { title: 'Product Design Mentorship', org: 'CraftLabs', meta: 'Offer accepted' }
    ]
  }
];

const BENEFITS = [
  {
    title: 'Centralized Discovery',
    description:
      'No more scattered spreadsheets or endless tabs. Every student opportunity lives in one structured, searchable hub.',
    icon: Layers
  },
  {
    title: 'Smart Tracking',
    description:
      'Visual Kanban workflows and application notes keep your submissions, interviews, and follow-ups organized effortlessly.',
    icon: Target
  },
  {
    title: 'Deadline Radar',
    description:
      'Built-in urgency indicators and a unified deadline calendar highlight closing opportunities before time runs out.',
    icon: BellRing
  },
  {
    title: 'Personalized Matches',
    description:
      'Filter by degree, academic year, work mode, and skills to surface programs where you are already eligible to thrive.',
    icon: Sparkles
  }
];

/**
 * Oppora public landing page featuring hero search, featured opportunities,
 * workflow steps, tracker preview, platform benefits, and primary CTA.
 */
function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const { opportunities, deadlines, isSaved, toggleSaved } = useOpportunities();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    if (location.hash === '#categories') {
      const el = document.getElementById('categories');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  const featuredOpportunities = useMemo(() => {
    const pool =
      activeCategory === 'All'
        ? opportunities
        : opportunities.filter((opp) => opp.category === activeCategory);

    const prioritized = [...pool].sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return (a.deadlineOffsetDays || 0) - (b.deadlineOffsetDays || 0);
    });

    return prioritized.slice(0, 3);
  }, [opportunities, activeCategory]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/explore?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/explore');
    }
  };

  const handleSaveOpportunity = (oppId) => {
    if (!isAuthenticated) {
      toast.info('Please log in to save opportunities to your workspace.');
      navigate('/login');
      return;
    }
    const wasSaved = isSaved(oppId);
    toggleSaved(oppId);
    if (wasSaved) {
      toast.info('Removed from saved opportunities.');
    } else {
      toast.success('Saved to your bookmarks.');
    }
  };

  return (
    <div className="home-page">
      {/* ── Hero Section ── */}
      <section className="home-hero-section">
        <div className="container">
          <div className="home-hero">
            <div className="home-hero__content">
              <span className="home-hero__eyebrow">YOUR NEXT BIG OPPORTUNITY</span>
              <h1 className="home-hero__title">
                Great futures begin
                <span className="home-hero__title-accent">with a discovery.</span>
              </h1>
              <p className="home-hero__subtitle">
                Discover curated internships, scholarships, hackathons, fellowships,
                and open-source programs built for ambitious students — and track every
                application in one calm workspace.
              </p>

              <form
                className="home-hero__search"
                onSubmit={handleSearchSubmit}
                role="search"
                aria-label="Search student opportunities"
              >
                <div className="home-hero__search-field">
                  <Search
                    size={18}
                    className="home-hero__search-icon"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search internships, scholarships, skills..."
                    aria-label="Search opportunities"
                    className="home-hero__search-input"
                  />
                </div>
                <button type="submit" className="home-hero__search-btn">
                  <span>Explore</span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </button>
              </form>

              <div className="home-hero__meta">
                <span className="home-hero__meta-item">
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>{opportunities.length}+ sample student opportunities</span>
                </span>
                <span className="home-hero__meta-item">
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Built-in application Kanban &amp; deadline radar</span>
                </span>
              </div>
            </div>

            <div className="home-hero__visual" aria-hidden="true">
              <div className="home-orbit">
                <div className="home-orbit__ring home-orbit__ring--outer">
                  <span className="home-orbit__dot home-orbit__dot--one" />
                  <span className="home-orbit__dot home-orbit__dot--two" />
                </div>
                <div className="home-orbit__ring home-orbit__ring--middle">
                  <span className="home-orbit__dot home-orbit__dot--three" />
                </div>
                <div className="home-orbit__ring home-orbit__ring--inner" />
                <div className="home-orbit__core">
                  <ArrowUpRight size={36} strokeWidth={2.2} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Explore Opportunities Section ── */}
      <section id="categories" className="home-section">
        <div className="container">
          <div className="home-section__header">
            <div>
              <span className="home-section__kicker">CURATED FOR STUDENTS</span>
              <h2 className="home-section__title">Explore opportunities</h2>
            </div>
            <Link to="/explore" className="home-section__view-all">
              <span>View all</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div
            className="home-category-pills"
            role="tablist"
            aria-label="Filter featured opportunities by category"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`home-category-pill${
                    isActive ? ' home-category-pill--active' : ''
                  }`}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="opportunity-grid">
            {featuredOpportunities.map((opp) => (
              <OpportunityCard
                key={opp.id}
                opportunity={opp}
                deadline={deadlines[opp.id]}
                onSave={handleSaveOpportunity}
                isSaved={isSaved(opp.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works Section ── */}
      <section className="home-section home-section--tinted">
        <div className="container">
          <div className="home-section__header home-section__header--centered">
            <span className="home-section__kicker">SIMPLE WORKFLOW</span>
            <h2 className="home-section__title">How Oppora works</h2>
            <p className="home-section__subtitle">
              From finding the right program to celebrating your acceptance, every step
              stays structured and stress-free.
            </p>
          </div>

          <div className="home-steps-grid">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const StepIcon = item.icon;
              return (
                <article key={item.step} className="home-step-card">
                  <div className="home-step-card__top">
                    <div className="home-step-card__icon">
                      <StepIcon size={22} aria-hidden="true" />
                    </div>
                    <span className="home-step-card__number">{item.step}</span>
                  </div>
                  <h3 className="home-step-card__title">{item.title}</h3>
                  <p className="home-step-card__desc">{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Tracker Preview Section ── */}
      <section className="home-section">
        <div className="container">
          <div className="home-tracker-preview">
            <div className="home-tracker-preview__copy">
              <span className="home-section__kicker">APPLICATION TRACKER</span>
              <h2 className="home-section__title">
                See every application move forward at a glance
              </h2>
              <p className="home-tracker-preview__text">
                Keep your pipeline clear with a visual Kanban workspace built for
                student applications. Save drafts, log submissions, attach notes, and
                track shortlists from one board.
              </p>
              <div className="home-tracker-preview__actions">
                <Link
                  to={isAuthenticated ? '/tracker' : '/signup'}
                  className="home-btn home-btn--primary"
                >
                  <span>{isAuthenticated ? 'Open Tracker' : 'Try the Tracker'}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/explore" className="home-btn home-btn--ghost">
                  <span>Browse listings</span>
                </Link>
              </div>
            </div>

            <div className="home-kanban-preview" aria-label="Application tracker preview">
              {KANBAN_PREVIEW_COLUMNS.map((col) => (
                <div key={col.stage} className="home-kanban-col">
                  <div className="home-kanban-col__header">
                    <span
                      className={`home-kanban-col__dot home-kanban-col__dot--${col.tone}`}
                      aria-hidden="true"
                    />
                    <span className="home-kanban-col__title">{col.stage}</span>
                    <span className="home-kanban-col__count">{col.items.length}</span>
                  </div>
                  <div className="home-kanban-col__cards">
                    {col.items.map((card) => (
                      <div key={card.title} className="home-kanban-mini-card">
                        <span className="home-kanban-mini-card__org">{card.org}</span>
                        <p className="home-kanban-mini-card__title">{card.title}</p>
                        <span className="home-kanban-mini-card__meta">{card.meta}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Benefits Section ── */}
      <section className="home-section home-section--tinted">
        <div className="container">
          <div className="home-section__header home-section__header--centered">
            <span className="home-section__kicker">WHY STUDENTS CHOOSE OPPORA</span>
            <h2 className="home-section__title">Built for clarity and momentum</h2>
            <p className="home-section__subtitle">
              Everything you need to discover high-impact opportunities and manage
              deadlines without overwhelm.
            </p>
          </div>

          <div className="home-benefits-grid">
            {BENEFITS.map((benefit) => {
              const BenefitIcon = benefit.icon;
              return (
                <article key={benefit.title} className="home-benefit-card">
                  <div className="home-benefit-card__icon">
                    <BenefitIcon size={22} aria-hidden="true" />
                  </div>
                  <h3 className="home-benefit-card__title">{benefit.title}</h3>
                  <p className="home-benefit-card__desc">{benefit.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Final CTA Section ── */}
      <section className="home-cta-section">
        <div className="container">
          <div className="home-cta">
            <div className="home-cta__content">
              <span className="home-cta__eyebrow">READY WHEN YOU ARE</span>
              <h2 className="home-cta__title">Start discovering</h2>
              <p className="home-cta__subtitle">
                Explore curated opportunities, bookmark your top picks, and organize your
                applications in minutes.
              </p>
            </div>
            <div className="home-cta__actions">
              <Link
                to={isAuthenticated ? '/dashboard' : '/signup'}
                className="home-btn home-btn--accent"
              >
                <span>{isAuthenticated ? 'Go to Dashboard' : 'Get started'}</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/explore" className="home-btn home-btn--inverse-outline">
                <span>Explore all</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
