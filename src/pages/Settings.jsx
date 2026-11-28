import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  HardDrive,
  RotateCcw,
  LogOut,
  CheckCircle2,
  Mail,
  Info
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOpportunities } from '../context/OpportunityContext';
import { useToast } from '../components/common/Toast';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import '../styles/components/Settings.css';

export default function Settings() {
  const { user, logout, demoEmail } = useAuth();
  const { clearWorkspace, loadSampleWorkspace, stats } = useOpportunities();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [showResetDialog, setShowResetDialog] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  const handleConfirmReset = () => {
    clearWorkspace();
    setShowResetDialog(false);
    setResetMessage(
      'Workspace data cleared. Your saved opportunities and tracked applications have been reset.'
    );
    toast.info('Workspace data reset.');
  };

  const handleLoadSample = () => {
    loadSampleWorkspace();
    setResetMessage(
      'Sample demonstration data loaded into your bookmarks and application tracker.'
    );
    toast.success('Sample workspace data loaded.');
  };

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  const isDemoAccount = user?.email === demoEmail;

  return (
    <div className="settings-page">
      <header className="settings-page__header">
        <div className="settings-breadcrumb" aria-label="Breadcrumb">
          <span>Workspace</span>
          <span aria-hidden="true">/</span>
          <span className="settings-breadcrumb__current">Settings</span>
        </div>
        <h1 className="settings-page__title">Settings</h1>
        <p className="settings-page__subtitle">
          Manage your demo account, understand how Oppora stores data locally, and control your workspace state.
        </p>
      </header>

      {resetMessage && (
        <div className="settings-banner settings-banner--success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{resetMessage}</span>
        </div>
      )}

      <div className="settings-sections">
        {/* Demo Account Section */}
        <section className="settings-card" aria-labelledby="settings-account-heading">
          <div className="settings-card__header">
            <div className="settings-card__icon">
              <ShieldCheck size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 id="settings-account-heading" className="settings-card__title">
                Demo Account
              </h2>
              <p className="settings-card__description">
                You are signed in using Oppora&apos;s client-side demonstration authentication.
              </p>
            </div>
          </div>

          <div className="settings-account-info">
            <div className="settings-info-row">
              <span className="settings-info-row__label">
                <Mail size={15} aria-hidden="true" />
                Signed-in Email
              </span>
              <span className="settings-info-row__value">{user?.email || demoEmail}</span>
            </div>
            <div className="settings-info-row">
              <span className="settings-info-row__label">Account Name</span>
              <span className="settings-info-row__value">{user?.name || 'Demo Student'}</span>
            </div>
            <div className="settings-info-row">
              <span className="settings-info-row__label">Session Type</span>
              <span className="settings-badge">
                {isDemoAccount ? 'Built-in Demo Account' : 'Local Demo Account'}
              </span>
            </div>
          </div>
        </section>

        {/* Local Data Section */}
        <section className="settings-card" aria-labelledby="settings-storage-heading">
          <div className="settings-card__header">
            <div className="settings-card__icon">
              <HardDrive size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 id="settings-storage-heading" className="settings-card__title">
                Local Data &amp; Storage
              </h2>
              <p className="settings-card__description">
                Oppora runs completely in your browser without a remote database or external tracking.
              </p>
            </div>
          </div>

          <div className="settings-storage-details">
            <div className="settings-notice">
              <Info size={16} aria-hidden="true" />
              <p>
                Your profile details, bookmarked opportunities, Kanban application stages, and notes are stored in your browser&apos;s <code>localStorage</code> and <code>sessionStorage</code>. Clearing browser site data will remove this information.
              </p>
            </div>
            <ul className="settings-storage-list">
              <li>
                <strong>Profile &amp; Preferences:</strong> Stored locally under your demo account email.
              </li>
              <li>
                <strong>Bookmarks &amp; Tracker:</strong> Namespaced per user so different demo accounts stay isolated.
              </li>
              <li>
                <strong>Opportunity Deadlines:</strong> Anchored relative to your first visit date for consistent testing.
              </li>
            </ul>
          </div>
        </section>

        {/* Reset Workspace Section */}
        <section className="settings-card settings-card--warning" aria-labelledby="settings-reset-heading">
          <div className="settings-card__header">
            <div className="settings-card__icon settings-card__icon--warning">
              <RotateCcw size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 id="settings-reset-heading" className="settings-card__title">
                Reset Workspace
              </h2>
              <p className="settings-card__description">
                Clear all saved bookmarks, application tracker cards, and custom stage notes for this account. Your profile information will be preserved.
              </p>
            </div>
          </div>

          <div className="settings-card__actions">
            <Button
              type="button"
              variant="secondary"
              onClick={handleLoadSample}
            >
              Load Sample Workspace Data
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => setShowResetDialog(true)}
            >
              Reset Workspace Data
            </Button>
          </div>
          <p className="settings-storage-count">
            Currently storing {stats.savedCount} saved bookmark{stats.savedCount === 1 ? '' : 's'} and{' '}
            {stats.total} tracked application{stats.total === 1 ? '' : 's'} locally.
          </p>
        </section>

        {/* Sign Out Section */}
        <section className="settings-card" aria-labelledby="settings-signout-heading">
          <div className="settings-card__header">
            <div className="settings-card__icon">
              <LogOut size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 id="settings-signout-heading" className="settings-card__title">
                Sign Out
              </h2>
              <p className="settings-card__description">
                End your current demo session. You can sign back in at any time without losing locally saved data.
              </p>
            </div>
          </div>

          <div className="settings-card__actions">
            <Button type="button" variant="secondary" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        </section>
      </div>

      <ConfirmDialog
        isOpen={showResetDialog}
        onCancel={() => setShowResetDialog(false)}
        onConfirm={handleConfirmReset}
        title="Reset workspace data?"
        message="This will permanently clear all your saved opportunities, tracked applications, and stage notes for this account. This action cannot be undone."
        confirmLabel="Reset Workspace"
        cancelLabel="Cancel"
        variant="danger"
      />
    </div>
  );
}
