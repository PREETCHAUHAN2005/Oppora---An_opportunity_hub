import { Link, useNavigate } from 'react-router-dom';
import { Home, Compass } from 'lucide-react';
import Button from '../components/common/Button';
import '../styles/components/NotFound.css';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <main className="not-found-page">
      <div className="not-found-card">
        <span className="not-found-code" aria-hidden="true">
          404
        </span>
        <h1 className="not-found-title">Page not found</h1>
        <p className="not-found-description">
          Sorry, the page you are looking for does not exist or may have been moved. Let&apos;s get you back to discovering opportunities.
        </p>

        <div className="not-found-actions">
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={() => navigate('/')}
          >
            <Home size={17} aria-hidden="true" />
            <span>Back to home</span>
          </Button>
          <Link to="/explore" className="not-found-explore-link">
            <Compass size={17} aria-hidden="true" />
            <span>Explore opportunities</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
