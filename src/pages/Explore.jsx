import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  LayoutGrid,
  List,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  RotateCcw,
  Compass,
  CalendarClock
} from 'lucide-react';
import { useOpportunities } from '../context/OpportunityContext';
import {
  filterOpportunities,
  sortOpportunities,
  getUniqueValues,
  CATEGORIES,
  WORK_MODES,
  ACADEMIC_YEARS,
  getCategoryColor
} from '../utils/filterUtils';
import OpportunityCard from '../components/opportunities/OpportunityCard';
import '../styles/components/Explore.css';

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'newest', label: 'Newest' },
  { value: 'deadline', label: 'Nearest deadline' },
  { value: 'stipend', label: 'Highest stipend' }
];

const PAID_OPTIONS = [
  { value: 'all', label: 'All (Paid & Free)' },
  { value: 'paid', label: 'Paid / Stipend / Prize' },
  { value: 'unpaid', label: 'Free / Unpaid' }
];

export default function Explore() {
  const { opportunities, deadlines } = useOpportunities();
  const [searchParams, setSearchParams] = useSearchParams();

  // Derive active filter values directly from URL search params so external links stay in sync
  const searchQuery = searchParams.get('q') || searchParams.get('search') || '';
  const rawCategory = searchParams.get('category');
  const selectedCategory = CATEGORIES.includes(rawCategory) ? rawCategory : 'All';
  const rawWorkMode = searchParams.get('workMode');
  const workMode = WORK_MODES.includes(rawWorkMode) ? rawWorkMode : 'All';
  const locationFilter = searchParams.get('location') || '';
  const eligibleYear = searchParams.get('year') || '';
  const rawPaid = searchParams.get('paid');
  const isPaid = ['all', 'paid', 'unpaid'].includes(rawPaid) ? rawPaid : 'all';
  const showExpired = searchParams.get('expired') === 'true';
  const rawSort = searchParams.get('sort');
  const sortBy = SORT_OPTIONS.some((opt) => opt.value === rawSort) ? rawSort : 'relevance';

  const [viewMode, setViewMode] = useState('grid');
  const [filtersOpen, setFiltersOpen] = useState(
    Boolean(workMode !== 'All' || locationFilter || eligibleYear || isPaid !== 'all' || showExpired)
  );
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const locationOptions = useMemo(() => {
    return getUniqueValues(opportunities, 'location');
  }, [opportunities]);

  const updateUrlParams = (overrides = {}) => {
    const next = {
      q: overrides.searchQuery !== undefined ? overrides.searchQuery : searchQuery,
      category: overrides.selectedCategory !== undefined ? overrides.selectedCategory : selectedCategory,
      workMode: overrides.workMode !== undefined ? overrides.workMode : workMode,
      location: overrides.locationFilter !== undefined ? overrides.locationFilter : locationFilter,
      year: overrides.eligibleYear !== undefined ? overrides.eligibleYear : eligibleYear,
      paid: overrides.isPaid !== undefined ? overrides.isPaid : isPaid,
      expired: overrides.showExpired !== undefined ? overrides.showExpired : showExpired,
      sort: overrides.sortBy !== undefined ? overrides.sortBy : sortBy
    };

    const params = new URLSearchParams();
    if (next.q.trim()) params.set('q', next.q);
    if (next.category && next.category !== 'All') params.set('category', next.category);
    if (next.workMode && next.workMode !== 'All') params.set('workMode', next.workMode);
    if (next.location) params.set('location', next.location);
    if (next.year) params.set('year', next.year);
    if (next.paid && next.paid !== 'all') params.set('paid', next.paid);
    if (next.expired) params.set('expired', 'true');
    if (next.sort && next.sort !== 'relevance') params.set('sort', next.sort);

    setVisibleCount(PAGE_SIZE);
    setSearchParams(params, { replace: true });
  };

  const filteredOpportunities = useMemo(() => {
    return filterOpportunities(
      opportunities,
      {
        search: searchQuery,
        category: selectedCategory,
        location: locationFilter,
        workMode,
        eligibleYear,
        isPaid,
        hideExpired: !showExpired
      },
      deadlines
    );
  }, [opportunities, searchQuery, selectedCategory, locationFilter, workMode, eligibleYear, isPaid, showExpired, deadlines]);

  const sortedOpportunities = useMemo(() => {
    return sortOpportunities(filteredOpportunities, sortBy, deadlines);
  }, [filteredOpportunities, sortBy, deadlines]);

  const visibleOpportunities = useMemo(() => {
    return sortedOpportunities.slice(0, visibleCount);
  }, [sortedOpportunities, visibleCount]);

  const activeAdvancedFilterCount = useMemo(() => {
    let count = 0;
    if (workMode !== 'All') count += 1;
    if (locationFilter !== '') count += 1;
    if (eligibleYear !== '') count += 1;
    if (isPaid !== 'all') count += 1;
    if (showExpired) count += 1;
    return count;
  }, [workMode, locationFilter, eligibleYear, isPaid, showExpired]);

  const hasAnyActiveFilter =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== 'All' ||
    activeAdvancedFilterCount > 0 ||
    sortBy !== 'relevance';

  const handleClearFilters = () => {
    setVisibleCount(PAGE_SIZE);
    setSearchParams({}, { replace: true });
  };

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + PAGE_SIZE);
  };

  const remainingCount = Math.max(0, sortedOpportunities.length - visibleOpportunities.length);

  return (
    <div className="explore-page">
      <div className="container">
        {/* Page Header */}
        <header className="explore-header">
          <div className="explore-header__text">
            <span className="explore-header__eyebrow">Discovery Catalog</span>
            <h1 className="explore-header__title">Explore Opportunities</h1>
            <p className="explore-header__subtitle">
              Discover sample internships, scholarships, hackathons, fellowships, and open-source programs built for students.
            </p>
          </div>
          <div className="explore-header__count" aria-live="polite">
            <span className="explore-header__count-number">{sortedOpportunities.length}</span>
            <span className="explore-header__count-label">
              {sortedOpportunities.length === 1 ? 'opportunity found' : 'opportunities found'}
            </span>
          </div>
        </header>

        {/* Search + Primary Controls Bar */}
        <section className="explore-toolbar" aria-label="Search and filter controls">
          <div className="explore-search-row">
            <div className="explore-search">
              <Search size={18} className="explore-search__icon" aria-hidden="true" />
              <input
                type="search"
                className="explore-search__input"
                placeholder="Search by role, organization, skill, or topic..."
                value={searchQuery}
                onChange={(e) => updateUrlParams({ searchQuery: e.target.value })}
                aria-label="Search opportunities"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="explore-search__clear"
                  onClick={() => updateUrlParams({ searchQuery: '' })}
                  aria-label="Clear search query"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="explore-toolbar__actions">
              <button
                type="button"
                className={`explore-filter-toggle ${filtersOpen ? 'is-open' : ''}`}
                onClick={() => setFiltersOpen((prev) => !prev)}
                aria-expanded={filtersOpen}
                aria-controls="explore-filter-panel"
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                <span>Filters</span>
                {activeAdvancedFilterCount > 0 && (
                  <span className="explore-filter-toggle__badge">{activeAdvancedFilterCount}</span>
                )}
                {filtersOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              <div className="explore-sort">
                <ArrowUpDown size={15} className="explore-sort__icon" aria-hidden="true" />
                <label htmlFor="explore-sort-select" className="sr-only">
                  Sort opportunities
                </label>
                <select
                  id="explore-sort-select"
                  className="explore-sort__select"
                  value={sortBy}
                  onChange={(e) => updateUrlParams({ sortBy: e.target.value })}
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      Sort: {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="explore-view-toggle" role="group" aria-label="View layout">
                <button
                  type="button"
                  className={`explore-view-toggle__btn ${viewMode === 'grid' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                >
                  <LayoutGrid size={17} />
                </button>
                <button
                  type="button"
                  className={`explore-view-toggle__btn ${viewMode === 'list' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                >
                  <List size={17} />
                </button>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="explore-categories" role="tablist" aria-label="Filter by category">
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              const catColor = category === 'All' ? 'var(--color-primary)' : getCategoryColor(category);

              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`explore-pill ${isActive ? 'is-active' : ''}`}
                  style={
                    isActive
                      ? { backgroundColor: catColor, borderColor: catColor }
                      : { '--pill-dot-color': catColor }
                  }
                  onClick={() => updateUrlParams({ selectedCategory: category })}
                >
                  {category !== 'All' && (
                    <span
                      className="explore-pill__dot"
                      style={{ backgroundColor: isActive ? 'var(--color-text-inverse)' : catColor }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{category}</span>
                </button>
              );
            })}
          </div>

          {/* Expandable Advanced Filter Panel */}
          {filtersOpen && (
            <div id="explore-filter-panel" className="explore-filter-panel">
              <div className="explore-filter-panel__grid">
                {/* Work Mode */}
                <div className="explore-filter-group">
                  <span className="explore-filter-group__label">Work Mode</span>
                  <div className="explore-segmented">
                    {WORK_MODES.map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        className={`explore-segmented__btn ${workMode === mode ? 'is-active' : ''}`}
                        onClick={() => updateUrlParams({ workMode: mode })}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Location */}
                <div className="explore-filter-group">
                  <label htmlFor="explore-location-filter" className="explore-filter-group__label">
                    Location
                  </label>
                  <select
                    id="explore-location-filter"
                    className="explore-filter-select"
                    value={locationFilter}
                    onChange={(e) => updateUrlParams({ locationFilter: e.target.value })}
                  >
                    <option value="">All Locations</option>
                    {locationOptions.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Academic Year */}
                <div className="explore-filter-group">
                  <label htmlFor="explore-year-filter" className="explore-filter-group__label">
                    Academic Year
                  </label>
                  <select
                    id="explore-year-filter"
                    className="explore-filter-select"
                    value={eligibleYear}
                    onChange={(e) => updateUrlParams({ eligibleYear: e.target.value })}
                  >
                    {ACADEMIC_YEARS.map((yearOpt) => (
                      <option key={yearOpt.value || 'all'} value={yearOpt.value}>
                        {yearOpt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Paid / Unpaid */}
                <div className="explore-filter-group">
                  <span className="explore-filter-group__label">Compensation</span>
                  <div className="explore-segmented">
                    {PAID_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        className={`explore-segmented__btn ${isPaid === opt.value ? 'is-active' : ''}`}
                        onClick={() => updateUrlParams({ isPaid: opt.value })}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Show Expired */}
                <div className="explore-filter-group explore-filter-group--checkbox">
                  <span className="explore-filter-group__label">Deadlines</span>
                  <label className="explore-checkbox">
                    <input
                      type="checkbox"
                      checked={showExpired}
                      onChange={(e) => updateUrlParams({ showExpired: e.target.checked })}
                    />
                    <CalendarClock size={16} className="explore-checkbox__icon" aria-hidden="true" />
                    <span>Show expired opportunities</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Active Filters Summary + Clear Button */}
          {hasAnyActiveFilter && (
            <div className="explore-active-bar">
              <div className="explore-active-bar__info">
                <span>
                  Showing <strong>{visibleOpportunities.length}</strong> of{' '}
                  <strong>{sortedOpportunities.length}</strong> matching results
                </span>
              </div>
              <button
                type="button"
                className="explore-clear-btn"
                onClick={handleClearFilters}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Clear filters</span>
              </button>
            </div>
          )}
        </section>

        {/* Results Grid / List or Empty State */}
        {sortedOpportunities.length > 0 ? (
          <>
            <section
              className={`explore-results ${
                viewMode === 'list' ? 'explore-results--list' : 'explore-results--grid'
              }`}
              aria-label="Opportunities list"
            >
              {visibleOpportunities.map((opportunity) => (
                <div key={opportunity.id} className="explore-results__item">
                  <OpportunityCard
                    opportunity={opportunity}
                    deadline={deadlines[opportunity.id]}
                    viewMode={viewMode}
                    compact={viewMode === 'list'}
                  />
                </div>
              ))}
            </section>

            {/* Pagination / Load More */}
            <div className="explore-pagination">
              <p className="explore-pagination__status">
                Showing {visibleOpportunities.length} of {sortedOpportunities.length} opportunities
              </p>
              {remainingCount > 0 && (
                <button
                  type="button"
                  className="explore-load-more"
                  onClick={handleLoadMore}
                >
                  Load more ({Math.min(PAGE_SIZE, remainingCount)} of {remainingCount} remaining)
                </button>
              )}
            </div>
          </>
        ) : (
          <section className="explore-empty" aria-live="polite">
            <div className="explore-empty__icon">
              <Compass size={36} />
            </div>
            <h2 className="explore-empty__title">No matching opportunities found</h2>
            <p className="explore-empty__text">
              {searchQuery.trim()
                ? `We couldn't find any opportunities matching "${searchQuery.trim()}" with your current filters.`
                : 'No opportunities match your selected filter combination.'}
            </p>
            <button
              type="button"
              className="explore-empty__btn"
              onClick={handleClearFilters}
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span>Clear all filters</span>
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
