import { Link } from 'react-router-dom';
import {
  Target,
  AlertCircle,
  Lightbulb,
  Compass,
  Sparkles,
  Kanban,
  CalendarDays,
  Bookmark,
  SlidersHorizontal,
  Code2,
  GraduationCap,
  ShieldAlert,
  Rocket,
  ArrowRight
} from 'lucide-react';
import '../styles/components/About.css';

const FEATURES = [
  {
    icon: Compass,
    title: 'Multi-Filter Opportunity Discovery',
    description:
      'Search and filter internships, scholarships, hackathons, open-source programs, fellowships, and mentorships by skills, work mode, stipend, and academic year.'
  },
  {
    icon: Sparkles,
    title: 'Transparent Rule-Based Matching',
    description:
      'Every recommendation displays a 0–100% compatibility score weighted across skills, eligibility, interests, and location preferences with clear match explanations.'
  },
  {
    icon: Kanban,
    title: '5-Stage Application Tracker',
    description:
      'Organize applications across Saved, Applied, Shortlisted, Selected, and Rejected stages with personal notes and full stage transition history.'
  },
  {
    icon: CalendarDays,
    title: 'Interactive Deadline Calendar',
    description:
      'Visualize upcoming deadlines on a color-coded monthly grid and inspect daily details alongside a prioritized upcoming countdown sidebar.'
  },
  {
    icon: Bookmark,
    title: 'Quick Bookmarks & Saved Queue',
    description:
      'Shortlist promising opportunities while browsing and promote any saved item directly into your active application tracker.'
  },
  {
    icon: SlidersHorizontal,
    title: 'Student Profile Personalization',
    description:
      'Tailor your degree, academic year, skill tags, and areas of interest with a real-time completeness indicator to refine match quality.'
  }
];

const TECH_STACK = [
  { name: 'React 19', detail: 'Functional components, Hooks, Context API, and lazy route splitting' },
  { name: 'React Router v7', detail: 'Public and protected workspace routing with nested layouts' },
  { name: 'Vite', detail: 'Fast development server and optimized production bundling' },
  { name: 'Vanilla CSS3', detail: 'Design tokens, 8pt spacing system, CSS Grid, and responsive breakpoints' },
  { name: 'Lucide React', detail: 'Consistent, accessible vector iconography across all views' },
  { name: 'Browser Storage', detail: 'Client-side persistence via localStorage and sessionStorage' }
];

const LIMITATIONS = [
  'Uses a curated static dataset of representative student opportunities rather than live external scraping or third-party API feeds.',
  'Authentication and data persistence are simulated locally in the browser; data does not sync across devices or browsers.',
  'Recommendation scores reflect profile compatibility (skills, eligibility, interests, preferences) and do not predict selection probability.',
  'Notifications and email reminders are not dispatched because there is no backend server or mail service.'
];

const ROADMAP = [
  {
    phase: 'Phase 1',
    title: 'Backend Persistence & Cloud Sync',
    description: 'Connect user profiles, saved lists, and application stages to a REST/GraphQL API with secure OAuth sign-in.'
  },
  {
    phase: 'Phase 2',
    title: 'Verified Partner Feeds & Alerts',
    description: 'Integrate live opportunity feeds from universities and partner organizations with configurable deadline reminders.'
  },
  {
    phase: 'Phase 3',
    title: 'Collaborative Peer Reviews',
    description: 'Add resume checklist templates, peer essay feedback circles, and campus club announcement boards.'
  }
];

export default function About() {
  return (
    <div className="about-page">
      {/* Hero / Mission */}
      <section className="about-hero">
        <div className="container">
          <span className="about-eyebrow">About Oppora</span>
          <h1 className="about-hero__title">
            Helping students discover and organize career-defining opportunities.
          </h1>
          <p className="about-hero__lead">
            Oppora is a student opportunity discovery and application management platform built to replace scattered spreadsheets, missed deadlines, and noisy chat groups with one calm, structured workspace.
          </p>
        </div>
      </section>

      <div className="container about-content">
        {/* Mission, Problem, Solution */}
        <section className="about-trio" aria-label="Mission, problem, and solution">
          <article className="about-trio__card about-trio__card--mission">
            <div className="about-icon-badge">
              <Target size={20} aria-hidden="true" />
            </div>
            <h2>Our Mission</h2>
            <p>
              Equalize access to internships, scholarships, hackathons, fellowships, and open-source programs by giving every student clear eligibility visibility and reliable deadline tracking.
            </p>
          </article>

          <article className="about-trio__card">
            <div className="about-icon-badge">
              <AlertCircle size={20} aria-hidden="true" />
            </div>
            <h2>The Problem</h2>
            <p>
              Valuable student opportunities are fragmented across dozens of portals, college notice boards, and social channels—leading students to miss deadlines or apply blindly without knowing if they fit.
            </p>
          </article>

          <article className="about-trio__card">
            <div className="about-icon-badge">
              <Lightbulb size={20} aria-hidden="true" />
            </div>
            <h2>Our Solution</h2>
            <p>
              Oppora unifies curated discovery, transparent profile-based matching, a 5-stage Kanban application tracker, and a monthly deadline calendar into a single cohesive workflow.
            </p>
          </article>
        </section>

        {/* Core Features (6 with icons) */}
        <section className="about-section" aria-labelledby="about-features-heading">
          <div className="about-section__head">
            <h2 id="about-features-heading">Core Platform Features</h2>
            <p>Designed around the full student journey from first discovery to final offer.</p>
          </div>

          <div className="about-features-grid">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className="about-feature-card">
                  <div className="about-feature-card__icon">
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <h3 className="about-feature-card__title">{feature.title}</h3>
                  <p className="about-feature-card__desc">{feature.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Technology Stack & Academic Context */}
        <section className="about-split">
          <div className="about-panel" aria-labelledby="about-tech-heading">
            <div className="about-panel__header">
              <Code2 size={20} aria-hidden="true" />
              <h2 id="about-tech-heading">Technology Stack</h2>
            </div>
            <ul className="about-tech-list">
              {TECH_STACK.map((item) => (
                <li key={item.name} className="about-tech-item">
                  <span className="about-tech-item__name">{item.name}</span>
                  <span className="about-tech-item__detail">{item.detail}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="about-panel" aria-labelledby="about-academic-heading">
            <div className="about-panel__header">
              <GraduationCap size={20} aria-hidden="true" />
              <h2 id="about-academic-heading">Academic Context</h2>
            </div>
            <p className="about-panel__text">
              Oppora was conceived and engineered as a Full Stack Development (FSD) academic project by a B.Tech Computer Science and Engineering undergraduate, demonstrating accessible UI architecture, client-side state orchestration, deterministic date/deadline utilities, and explainable rule-based recommendations.
            </p>
            <p className="about-panel__text">
              Special care was taken to avoid opaque &ldquo;black-box&rdquo; AI claims: every match percentage is derived from an auditable weighted rubric (40% skills, 25% academic eligibility, 20% interests, 15% location &amp; work mode) that students can inspect and influence directly through their profile.
            </p>
          </div>
        </section>

        {/* Limitations & Future Roadmap */}
        <section id="demo-notice" className="about-split">
          <div className="about-panel" aria-labelledby="about-limitations-heading">
            <div className="about-panel__header">
              <ShieldAlert size={20} aria-hidden="true" />
              <h2 id="about-limitations-heading">Current Limitations &amp; Demo Notice</h2>
            </div>
            <ul id="privacy" className="about-limitations-list">
              {LIMITATIONS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p id="terms" className="about-panel__text" style={{ marginTop: 'var(--space-3)' }}>
              <strong>Browser Storage &amp; Accessibility:</strong> Locally stored demo accounts and workspace state remain exclusively on your device in <code>localStorage</code> and <code>sessionStorage</code>. Semantic HTML landmarks, keyboard navigation, and reduced-motion preferences (<span id="accessibility">WCAG 2.2 AA</span> principles) are supported throughout.
            </p>
          </div>

          <div className="about-panel" aria-labelledby="about-roadmap-heading">
            <div className="about-panel__header">
              <Rocket size={20} aria-hidden="true" />
              <h2 id="about-roadmap-heading">Future Roadmap</h2>
            </div>
            <div className="about-roadmap-list">
              {ROADMAP.map((step) => (
                <div key={step.phase} className="about-roadmap-item">
                  <span className="about-roadmap-item__phase">{step.phase}</span>
                  <div>
                    <h3 className="about-roadmap-item__title">{step.title}</h3>
                    <p className="about-roadmap-item__desc">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Footer */}
        <section className="about-cta">
          <div className="about-cta__content">
            <h2>Ready to explore what&apos;s next?</h2>
            <p>Browse curated student opportunities or launch your personal workspace.</p>
          </div>
          <div className="about-cta__actions">
            <Link to="/explore" className="about-cta__primary">
              Explore Opportunities
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/dashboard" className="about-cta__secondary">
              Open Workspace
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
