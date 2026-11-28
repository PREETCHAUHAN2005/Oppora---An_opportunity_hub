import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Search,
  X,
  Trash2,
  PlusCircle,
  CheckCircle2,
  ArrowUpDown,
  Compass
} from 'lucide-react';
import { useOpportunities } from '../context/OpportunityContext';
import OpportunityCard from '../components/opportunities/OpportunityCard';
import EmptyState from '../components/common/EmptyState';
import { useToast } from '../components/common/Toast';
import {
  CATEGORIES,
  filterOpportunities,
  sortOpportunities,
  getCategoryColor
} from '../utils/filterUtils';
import '../styles/components/Saved.css';

const SORT_OPTIONS = [
  { value: 'deadline', label: 'Nearest Deadline' },
  { value: 'newest', label: 'Newest First' },
  { value: 'stipend', label: 'Highest Benefit' },
  { value: 'relevance', label: 'Featured & Relevance' }
];

function Saved() {
  const { toast } = useToast();
  const {
    deadlines,
    savedIds,
    toggleSaved,
    addApplication,
    isTracked,
    getApplication,
    getOpportunity
  } = useOpportunities();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('deadline');

  const savedOpportunities = useMemo(() => {
    return savedIds
      .map(id => getOpportunity(id))
      .filter(Boolean);
  }, [savedIds, getOpportunity]);

  const filteredOpportunities = useMemo(() => {
    const filtered = filterOpportunities(
      savedOpportunities,
      { search, category, hideExpired: false },
      deadlines
    );
    return sortOpportunities(filtered, sortBy, deadlines);
  }, [savedOpportunities, search, category, sortBy, deadlines]);

  const hasActiveFilters = search.trim() !== '' || category !== 'All';

  const handleClearFilters = () => {
    setSearch('');
    setCategory('All');
  };

  return (
    <div className="saved-page">
      <header className="saved-header">
        <div className="saved-header__content">
          <div className="saved-breadcrumb" aria-label="Breadcrumb">
            <span>Workspace</span>
            <span className="saved-breadcrumb__sep" aria-hidden="true">/</span>
            <span className="saved-breadcrumb__current">Saved</span>
          </div>

          <div className="saved-header__title-row">
            <h1 className="saved-header__title">Saved Opportunities</h1>
            <span className="saved-count-badge" aria-live="polite">
              {savedOpportunities.length} saved
            </span>
          </div>

          <p className="saved-header__subtitle">
            Review your bookmarked opportunities, compare upcoming deadlines, and move top picks into your application tracker.
          </p>
        </div>

        <Link to="/explore" className="saved-explore-btn">
          <Compass size={16} aria-hidden="true" />
          <span>Explore More</span>
        </Link>
      </header>

      {savedOpportunities.length === 0 ? (
        <div className="saved-empty-container">
          <EmptyState
            icon={Bookmark}
            title="No saved opportunities yet"
            description="Bookmark internships, scholarships, hackathons, and fellowships as you explore so you can compare them and never miss a deadline."
            actionLabel="Explore Opportunities"
            actionTo="/explore"
          />
        </div>
      ) : (
        <>
          <section className="saved-controls" aria-label="Filter and sort saved opportunities">
            <div className="saved-controls__top">
              <div className="saved-search">
                <Search size={16} className="saved-search__icon" aria-hidden="true" />
                <input
                  type="search"
                  className="saved-search__input"
                  placeholder="Search saved by title, organization, or skill..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  aria-label="Search saved opportunities"
                />
                {search && (
                  <button
                    type="button"
                    className="saved-search__clear"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="saved-sort">
                <ArrowUpDown size={15} className="saved-sort__icon" aria-hidden="true" />
                <label htmlFor="saved-sort-select" className="sr-only">
                  Sort saved opportunities
                </label>
                <select
                  id="saved-sort-select"
                  className="saved-sort__select"
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                >
                  {SORT_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="saved-categories" role="tablist" aria-label="Filter by category">
              {CATEGORIES.map(cat => {
                const isActive = category === cat;
                const dotColor = cat === 'All' ? 'var(--color-primary)' : getCategoryColor(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`saved-category-pill ${isActive ? 'saved-category-pill--active' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat !== 'All' && (
                      <span
                        className="saved-category-pill__dot"
                        style={{ backgroundColor: dotColor }}
                        aria-hidden="true"
                      />
                    )}
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>

            <div className="saved-results-meta">
              <span>
                Showing <strong>{filteredOpportunities.length}</strong> of{' '}
                <strong>{savedOpportunities.length}</strong> saved{' '}
                {savedOpportunities.length === 1 ? 'opportunity' : 'opportunities'}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="saved-clear-filters"
                  onClick={handleClearFilters}
                >
                  Reset filters
                </button>
              )}
            </div>
          </section>

          {filteredOpportunities.length === 0 ? (
            <div className="saved-empty-container">
              <EmptyState
                icon={Bookmark}
                title="No matching saved opportunities"
                description="Try adjusting your search keywords or switching the selected category filter."
                actionLabel="Clear Filters"
                onAction={handleClearFilters}
              />
            </div>
          ) : (
            <section className="saved-grid" aria-label="Saved opportunities list">
              {filteredOpportunities.map(opp => {
                const tracked = isTracked(opp.id);
                const app = tracked ? getApplication(opp.id) : null;

                return (
                  <div key={opp.id} className="saved-card-item">
                    <div className="saved-card-item__body">
                      <OpportunityCard
                        opportunity={opp}
                        deadline={deadlines[opp.id]}
                      />
                    </div>

                    <div className="saved-card-item__actions">
                      <button
                        type="button"
                        className="saved-action-btn saved-action-btn--remove"
                        onClick={() => {
                          toggleSaved(opp.id);
                          toast.info(`Removed "${opp.title}" from saved.`);
                        }}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        <span>Remove</span>
                      </button>

                      {tracked ? (
                        <Link
                          to="/tracker"
                          className="saved-action-btn saved-action-btn--tracked"
                        >
                          <CheckCircle2 size={14} aria-hidden="true" />
                          <span>Tracked ({app?.stage || 'Saved'})</span>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className="saved-action-btn saved-action-btn--track"
                          onClick={() => {
                            addApplication(opp.id, 'Saved');
                            toast.success(`Added "${opp.title}" to tracker.`);
                          }}
                        >
                          <PlusCircle size={14} aria-hidden="true" />
                          <span>Add to Tracker</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </section>
          )}
        </>
      )}
    </div>
  );
}

export default Saved;
