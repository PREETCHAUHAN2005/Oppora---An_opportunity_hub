import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import '../../styles/components/Footer.css';

const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Explore Opportunities', to: '/explore' },
      { label: 'Application Tracker', to: '/tracker' },
      { label: 'Deadline Calendar', to: '/calendar' },
      { label: 'Student Dashboard', to: '/dashboard' },
      { label: 'Saved Bookmarks', to: '/saved' }
    ]
  },
  {
    title: 'Resources',
    links: [
      { label: 'Internships', to: '/explore?category=Internship' },
      { label: 'Scholarships', to: '/explore?category=Scholarship' },
      { label: 'Hackathons', to: '/explore?category=Hackathon' },
      { label: 'Open Source', to: '/explore?category=Open+Source' },
      { label: 'Fellowships', to: '/explore?category=Fellowship' }
    ]
  },
  {
    title: 'Connect',
    links: [
      { label: 'About Oppora', to: '/about' },
      { label: 'Student Profile', to: '/profile' },
      { label: 'Workspace Settings', to: '/settings' },
      { label: 'Create Account', to: '/signup' },
      { label: 'Log In', to: '/login' }
    ]
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', to: '/about#privacy' },
      { label: 'Terms of Service', to: '/about#terms' },
      { label: 'Data & Demo Notice', to: '/about#demo-notice' },
      { label: 'Accessibility', to: '/about#accessibility' }
    ]
  }
];

const CURRENT_YEAR = new Date().getFullYear();

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner container">
        <div className="footer__grid">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title} className="footer__column">
              <h3 className="footer__heading">{column.title}</h3>
              <ul className="footer__list">
                {column.links.map((item) => (
                  <li key={item.label} className="footer__item">
                    <Link to={item.to} className="footer__link">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer__bottom">
          <Link to="/" className="footer__brand" aria-label="Oppora Home">
            <span className="footer__logo-mark" aria-hidden="true">
              <ArrowUpRight size={16} strokeWidth={2.5} />
            </span>
            <span className="footer__logo-text">oppora.</span>
          </Link>

          <p className="footer__copyright">
            &copy; {CURRENT_YEAR} Oppora. Student Opportunity Discovery &amp; Application Workspace.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
