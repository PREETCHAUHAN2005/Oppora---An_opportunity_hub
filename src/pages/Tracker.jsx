import { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  KanbanSquare,
  Plus,
  GripVertical,
  MoreVertical,
  Trash2,
  MoveRight,
  FileText,
  ChevronDown,
  Search,
  Database
} from 'lucide-react';
import { useOpportunities } from '../context/OpportunityContext';
import { useToast } from '../components/common/Toast';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import { getCategoryColor, formatBenefits, CATEGORIES } from '../utils/filterUtils';
import { formatDisplayDate, getTimeRemaining } from '../utils/dateUtils';
import '../styles/components/Tracker.css';

const ACTIVE_STAGES = [
  { key: 'Saved', label: 'Saved', dotColor: 'var(--color-info)', subtitle: 'In saved stage' },
  { key: 'Applied', label: 'Applied', dotColor: 'var(--color-warning)', subtitle: 'Active applications' },
  { key: 'Shortlisted', label: 'Shortlisted', dotColor: 'var(--color-cat-fellowship)', subtitle: 'Next steps pending' },
  { key: 'Selected', label: 'Selected', dotColor: 'var(--color-success)', subtitle: 'Congratulations!' },
];

const ALL_STAGES = [
  ...ACTIVE_STAGES,
  { key: 'Rejected', label: 'Rejected', dotColor: 'var(--color-error)' },
];

function formatHistoryTimestamp(isoString) {
  if (!isoString) return '';
  const datePart = isoString.slice(0, 10);
  const formattedDate = /^\d{4}-\d{2}-\d{2}$/.test(datePart)
    ? formatDisplayDate(datePart)
    : '';
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return formattedDate;
  const timeStr = parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return formattedDate ? `${formattedDate} · ${timeStr}` : timeStr;
}

export default function Tracker() {
  const { toast } = useToast();
  const {
    applications,
    moveApplication,
    updateApplicationNotes,
    removeApplication,
    addApplication,
    loadSampleWorkspace,
    getOpportunity,
    stats,
    opportunities,
    deadlines,
    isTracked,
  } = useOpportunities();

  // Pipeline filter state
  const [pipelineSearch, setPipelineSearch] = useState('');
  const [pipelineCategory, setPipelineCategory] = useState('All');

  // Drag-and-drop state
  const [draggedAppId, setDraggedAppId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);

  // Card dropdown menu state
  const [openMenuAppId, setOpenMenuAppId] = useState(null);
  const menuContainerRef = useRef(null);

  // Rejected section toggle
  const [showRejected, setShowRejected] = useState(false);

  // Add Opportunity modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addTargetStage, setAddTargetStage] = useState('Saved');
  const [addSearchQuery, setAddSearchQuery] = useState('');

  // Detail modal state
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [notesSavedFeedback, setNotesSavedFeedback] = useState(false);

  // Confirm delete dialog state
  const [confirmRemoveApp, setConfirmRemoveApp] = useState(null);

  // Close card dropdown on outside click or Escape
  useEffect(() => {
    if (!openMenuAppId) return;

    function handleClickOutside(event) {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target)
      ) {
        setOpenMenuAppId(null);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpenMenuAppId(null);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuAppId]);

  // Group filtered applications by stage
  const applicationsByStage = useMemo(() => {
    const grouped = {
      Saved: [],
      Applied: [],
      Shortlisted: [],
      Selected: [],
      Rejected: [],
    };
    const q = pipelineSearch.trim().toLowerCase();
    applications.forEach((app) => {
      const opp = getOpportunity(app.oppId);
      if (opp) {
        if (pipelineCategory !== 'All' && opp.category !== pipelineCategory) {
          return;
        }
        if (
          q &&
          !opp.title.toLowerCase().includes(q) &&
          !opp.organization.toLowerCase().includes(q) &&
          !(app.notes || '').toLowerCase().includes(q)
        ) {
          return;
        }
      }
      const stageKey = grouped[app.stage] ? app.stage : 'Saved';
      grouped[stageKey].push(app);
    });
    return grouped;
  }, [applications, pipelineSearch, pipelineCategory, getOpportunity]);

  // Selected application and its opportunity
  const selectedApp = useMemo(
    () => applications.find((app) => app.id === selectedAppId) || null,
    [applications, selectedAppId]
  );

  const selectedOpp = useMemo(
    () => (selectedApp ? getOpportunity(selectedApp.oppId) : null),
    [selectedApp, getOpportunity]
  );

  // Opportunities available to add (not yet tracked, filtered by search)
  const untrackedOpportunities = useMemo(() => {
    const query = addSearchQuery.trim().toLowerCase();
    return opportunities.filter((opp) => {
      if (isTracked(opp.id)) return false;
      if (!query) return true;
      return (
        opp.title.toLowerCase().includes(query) ||
        opp.organization.toLowerCase().includes(query) ||
        opp.category.toLowerCase().includes(query)
      );
    });
  }, [opportunities, isTracked, addSearchQuery]);

  // Handlers
  function handleOpenAddModal(stage = 'Saved') {
    setAddTargetStage(stage);
    setAddSearchQuery('');
    setIsAddModalOpen(true);
  }

  function handleAddOpportunity(oppId) {
    if (isTracked(oppId)) return;
    addApplication(oppId, addTargetStage);
    const opp = getOpportunity(oppId);
    toast.success(`Added "${opp?.title || 'opportunity'}" to ${addTargetStage}.`);
  }

  function handleOpenDetails(app) {
    setOpenMenuAppId(null);
    setSelectedAppId(app.id);
    setNotesDraft(app.notes || '');
    setNotesSavedFeedback(false);
  }

  function handleMoveStage(appId, targetStage) {
    moveApplication(appId, targetStage);
    setOpenMenuAppId(null);
    toast.success(`Moved application to ${targetStage}.`);
  }

  function handleSaveNotes() {
    if (!selectedApp) return;
    updateApplicationNotes(selectedApp.id, notesDraft);
    setNotesSavedFeedback(true);
    toast.success('Application notes saved.');
    window.setTimeout(() => setNotesSavedFeedback(false), 2000);
  }

  function handleRequestRemove(app) {
    setOpenMenuAppId(null);
    setConfirmRemoveApp(app);
  }

  function handleConfirmRemove() {
    if (!confirmRemoveApp) return;
    if (selectedAppId === confirmRemoveApp.id) {
      setSelectedAppId(null);
    }
    removeApplication(confirmRemoveApp.id);
    setConfirmRemoveApp(null);
    toast.info('Removed application from tracker.');
  }

  // HTML5 Drag & Drop handlers
  function handleDragStart(event, app) {
    setDraggedAppId(app.id);
    setOpenMenuAppId(null);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', app.id);
  }

  function handleDragEnd() {
    setDraggedAppId(null);
    setDragOverStage(null);
  }

  function handleDragOver(event, stageKey) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stageKey) {
      setDragOverStage(stageKey);
    }
  }

  function handleDragLeave(event, stageKey) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      if (dragOverStage === stageKey) {
        setDragOverStage(null);
      }
    }
  }

  function handleDrop(event, targetStage) {
    event.preventDefault();
    const droppedId = event.dataTransfer.getData('text/plain') || draggedAppId;
    if (droppedId) {
      const app = applications.find((item) => item.id === droppedId);
      if (app && app.stage !== targetStage) {
        moveApplication(droppedId, targetStage);
      }
    }
    setDraggedAppId(null);
    setDragOverStage(null);
  }

  function renderCard(app, currentStage) {
    const opp = getOpportunity(app.oppId);
    if (!opp) return null;

    const categoryColor = getCategoryColor(opp.category);
    const deadlineStr = deadlines[opp.id];
    const remainingText = deadlineStr ? getTimeRemaining(deadlineStr) : '';
    const isMenuOpen = openMenuAppId === app.id;
    const isDragging = draggedAppId === app.id;
    const hasNotes = Boolean(app.notes && app.notes.trim().length > 0);
    const initial = opp.orgInitial || opp.organization.charAt(0).toUpperCase();

    return (
      <article
        key={app.id}
        className={`tracker-card${isDragging ? ' is-dragging' : ''}`}
        draggable
        onDragStart={(e) => handleDragStart(e, app)}
        onDragEnd={handleDragEnd}
        onClick={() => handleOpenDetails(app)}
        role="button"
        tabIndex={0}
        aria-label={`${opp.title} at ${opp.organization}, stage ${currentStage}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpenDetails(app);
          }
        }}
      >
        <div className="tracker-card__top">
          <div className="tracker-card__identity">
            <span
              className="tracker-card__drag-handle"
              aria-hidden="true"
              title="Drag to move stage"
            >
              <GripVertical size={15} />
            </span>
            <span
              className="tracker-card__avatar"
              style={{
                backgroundColor: `color-mix(in srgb, ${categoryColor} 14%, transparent)`,
                color: categoryColor,
                borderColor: `color-mix(in srgb, ${categoryColor} 28%, transparent)`,
              }}
              aria-hidden="true"
            >
              {initial}
            </span>
            <div className="tracker-card__title-group">
              <h4 className="tracker-card__title">{opp.title}</h4>
              <span className="tracker-card__org">{opp.organization}</span>
            </div>
          </div>

          <div
            className="tracker-card__menu-wrap"
            ref={isMenuOpen ? menuContainerRef : null}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="tracker-card__menu-btn"
              aria-label={`Actions for ${opp.title}`}
              aria-expanded={isMenuOpen}
              aria-haspopup="menu"
              onClick={() => setOpenMenuAppId(isMenuOpen ? null : app.id)}
            >
              <MoreVertical size={16} />
            </button>

            {isMenuOpen && (
              <div className="tracker-card__dropdown" role="menu">
                <div className="tracker-card__dropdown-label">
                  <MoveRight size={13} />
                  <span>Move to</span>
                </div>
                {ALL_STAGES.filter((s) => s.key !== currentStage).map((stage) => (
                  <button
                    key={stage.key}
                    type="button"
                    role="menuitem"
                    className="tracker-card__dropdown-item"
                    onClick={() => handleMoveStage(app.id, stage.key)}
                  >
                    <span
                      className="tracker-stage-dot"
                      style={{ backgroundColor: stage.dotColor }}
                    />
                    <span>{stage.label}</span>
                  </button>
                ))}
                <div className="tracker-card__dropdown-divider" />
                <button
                  type="button"
                  role="menuitem"
                  className="tracker-card__dropdown-item tracker-card__dropdown-item--danger"
                  onClick={() => handleRequestRemove(app)}
                >
                  <Trash2 size={14} />
                  <span>Remove</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="tracker-card__meta">
          <span
            className="tracker-card__category-pill"
            style={{
              color: categoryColor,
              backgroundColor: `color-mix(in srgb, ${categoryColor} 11%, transparent)`,
            }}
          >
            {opp.category}
          </span>
          {remainingText && (
            <span
              className={`tracker-card__deadline${
                remainingText === 'Expired' ? ' is-expired' : ''
              }`}
            >
              {remainingText}
            </span>
          )}
        </div>

        <div className="tracker-card__footer">
          <button
            type="button"
            className="tracker-card__details-link"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenDetails(app);
            }}
          >
            View details
          </button>

          {hasNotes && (
            <span className="tracker-card__notes-badge" title="Has notes">
              <FileText size={13} />
              <span>Notes</span>
            </span>
          )}
        </div>
      </article>
    );
  }

  const confirmOpp = confirmRemoveApp ? getOpportunity(confirmRemoveApp.oppId) : null;
  const rejectedApps = applicationsByStage.Rejected || [];

  return (
    <div className="tracker-page">
      {/* Header */}
      <header className="tracker-header">
        <nav className="tracker-breadcrumb" aria-label="Breadcrumb">
          <Link to="/dashboard" className="tracker-breadcrumb__link">
            Workspace
          </Link>
          <span className="tracker-breadcrumb__sep" aria-hidden="true">
            /
          </span>
          <span className="tracker-breadcrumb__current">Application tracker</span>
        </nav>

        <div className="tracker-header__content">
          <div className="tracker-header__titles">
            <h1 className="tracker-header__title">Your opportunity workspace.</h1>
            <p className="tracker-header__subtitle">
              Track every application from initial save to final selection. Drag cards across
              stages, keep interview notes, and monitor upcoming deadlines.
            </p>
          </div>
        </div>
      </header>

      {/* Stats Row */}
      <section className="tracker-stats" aria-label="Application pipeline summary">
        {ACTIVE_STAGES.map((stage) => {
          const count = stats[stage.key] ?? applicationsByStage[stage.key].length;
          return (
            <div key={stage.key} className="tracker-stat-card">
              <div className="tracker-stat-card__top">
                <span className="tracker-stat-card__label">{stage.label}</span>
                <span
                  className="tracker-stage-dot tracker-stage-dot--lg"
                  style={{ backgroundColor: stage.dotColor }}
                  aria-hidden="true"
                />
              </div>
              <div className="tracker-stat-card__value">{String(count).padStart(2, '0')}</div>
              <span className="tracker-stat-card__sub">{stage.subtitle}</span>
            </div>
          );
        })}
      </section>

      {/* Pipeline Section Header */}
      <section className="tracker-pipeline" aria-label="Application pipeline">
        <div className="tracker-pipeline__header">
          <div className="tracker-pipeline__heading-group">
            <KanbanSquare size={20} className="tracker-pipeline__icon" aria-hidden="true" />
            <h2 className="tracker-pipeline__title">Application pipeline</h2>
          </div>

          <div className="tracker-pipeline__actions">
            {applications.length > 0 && (
              <div className="tracker-pipeline__filters">
                <div className="tracker-filter-search">
                  <Search size={15} className="tracker-filter-search__icon" aria-hidden="true" />
                  <input
                    type="search"
                    className="tracker-filter-search__input"
                    placeholder="Filter pipeline..."
                    value={pipelineSearch}
                    onChange={(e) => setPipelineSearch(e.target.value)}
                    aria-label="Filter tracked applications"
                  />
                </div>
                <select
                  className="tracker-filter-category"
                  value={pipelineCategory}
                  onChange={(e) => setPipelineCategory(e.target.value)}
                  aria-label="Filter by category"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'All' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <Button
              variant="primary"
              size="md"
              onClick={() => handleOpenAddModal('Saved')}
              className="tracker-add-btn"
            >
              <Plus size={16} />
              <span>Add opportunity</span>
            </Button>
          </div>
        </div>

        {applications.length === 0 && (
          <div className="tracker-empty-banner">
            <EmptyState
              icon={KanbanSquare}
              title="No applications tracked yet"
              description="Add opportunities from the catalog to organize deadlines, move cards across stages, and keep personal application notes."
              action={
                <div className="tracker-empty-actions">
                  <Button variant="primary" onClick={() => handleOpenAddModal('Saved')}>
                    <Plus size={16} />
                    <span>Add your first opportunity</span>
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      loadSampleWorkspace();
                      toast.success('Sample pipeline loaded for demonstration.');
                    }}
                  >
                    <Database size={16} />
                    <span>Load sample pipeline</span>
                  </Button>
                </div>
              }
            />
          </div>
        )}

        {/* Kanban Board */}
        <div className="tracker-board">
          {ACTIVE_STAGES.map((stage) => {
            const stageApps = applicationsByStage[stage.key] || [];
            const isOver = dragOverStage === stage.key;

            return (
              <div
                key={stage.key}
                className={`tracker-column${isOver ? ' is-drag-over' : ''}`}
                onDragOver={(e) => handleDragOver(e, stage.key)}
                onDragLeave={(e) => handleDragLeave(e, stage.key)}
                onDrop={(e) => handleDrop(e, stage.key)}
              >
                <div className="tracker-column__header">
                  <div className="tracker-column__title-wrap">
                    <span
                      className="tracker-stage-dot"
                      style={{ backgroundColor: stage.dotColor }}
                      aria-hidden="true"
                    />
                    <h3 className="tracker-column__title">{stage.label}</h3>
                  </div>
                  <span className="tracker-column__count">{stageApps.length}</span>
                </div>

                <div className="tracker-column__body">
                  {stageApps.length === 0 ? (
                    <div className="tracker-column__empty">
                      <span>Drop an application here</span>
                    </div>
                  ) : (
                    stageApps.map((app) => renderCard(app, stage.key))
                  )}
                </div>

                <button
                  type="button"
                  className="tracker-column__add-btn"
                  onClick={() => handleOpenAddModal(stage.key)}
                >
                  <Plus size={15} />
                  <span>Add opportunity</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Rejected Toggle & Drawer */}
        <div className="tracker-rejected-section">
          <button
            type="button"
            className={`tracker-rejected-toggle${showRejected ? ' is-open' : ''}`}
            onClick={() => setShowRejected((prev) => !prev)}
            aria-expanded={showRejected}
          >
            <div className="tracker-rejected-toggle__left">
              <span
                className="tracker-stage-dot"
                style={{ backgroundColor: 'var(--color-error)' }}
                aria-hidden="true"
              />
              <span>Rejected applications</span>
              <span className="tracker-column__count">{rejectedApps.length}</span>
            </div>
            <ChevronDown size={18} className="tracker-rejected-toggle__chevron" />
          </button>

          {showRejected && (
            <div
              className={`tracker-rejected-panel${
                dragOverStage === 'Rejected' ? ' is-drag-over' : ''
              }`}
              onDragOver={(e) => handleDragOver(e, 'Rejected')}
              onDragLeave={(e) => handleDragLeave(e, 'Rejected')}
              onDrop={(e) => handleDrop(e, 'Rejected')}
            >
              {rejectedApps.length === 0 ? (
                <p className="tracker-rejected-empty">
                  No rejected applications. You can move or drag cards here if an application
                  does not move forward.
                </p>
              ) : (
                <div className="tracker-rejected-grid">
                  {rejectedApps.map((app) => renderCard(app, 'Rejected'))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Add Opportunity Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add opportunity to tracker"
        size="lg"
      >
        <div className="tracker-add-modal">
          <div className="tracker-add-modal__controls">
            <div className="tracker-add-modal__field">
              <label htmlFor="tracker-add-search" className="tracker-field-label">
                Search opportunities
              </label>
              <input
                id="tracker-add-search"
                type="text"
                className="tracker-input"
                placeholder="Search by title, organization, or category..."
                value={addSearchQuery}
                onChange={(e) => setAddSearchQuery(e.target.value)}
              />
            </div>

            <div className="tracker-add-modal__field tracker-add-modal__field--stage">
              <label htmlFor="tracker-add-stage" className="tracker-field-label">
                Initial stage
              </label>
              <select
                id="tracker-add-stage"
                className="tracker-select"
                value={addTargetStage}
                onChange={(e) => setAddTargetStage(e.target.value)}
              >
                {ALL_STAGES.map((stage) => (
                  <option key={stage.key} value={stage.key}>
                    {stage.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="tracker-add-modal__list">
            {untrackedOpportunities.length === 0 ? (
              <EmptyState
                icon={KanbanSquare}
                title={
                  addSearchQuery.trim()
                    ? 'No matching opportunities'
                    : 'All opportunities are already tracked'
                }
                description={
                  addSearchQuery.trim()
                    ? 'Try adjusting your search keywords to find untracked opportunities.'
                    : 'Every available opportunity in the catalog is already in your pipeline.'
                }
              />
            ) : (
              untrackedOpportunities.map((opp) => {
                const categoryColor = getCategoryColor(opp.category);
                const deadlineStr = deadlines[opp.id];
                const initial = opp.orgInitial || opp.organization.charAt(0).toUpperCase();

                return (
                  <div key={opp.id} className="tracker-add-item">
                    <div className="tracker-add-item__info">
                      <span
                        className="tracker-card__avatar"
                        style={{
                          backgroundColor: `color-mix(in srgb, ${categoryColor} 14%, transparent)`,
                          color: categoryColor,
                          borderColor: `color-mix(in srgb, ${categoryColor} 28%, transparent)`,
                        }}
                        aria-hidden="true"
                      >
                        {initial}
                      </span>
                      <div className="tracker-add-item__text">
                        <h4 className="tracker-add-item__title">{opp.title}</h4>
                        <div className="tracker-add-item__meta">
                          <span>{opp.organization}</span>
                          <span aria-hidden="true">·</span>
                          <Badge>{opp.category}</Badge>
                          <span aria-hidden="true">·</span>
                          <span>{formatBenefits(opp.benefits)}</span>
                          {deadlineStr && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Due {formatDisplayDate(deadlineStr)}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleAddOpportunity(opp.id)}
                    >
                      <Plus size={14} />
                      <span>Add</span>
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </Modal>

      {/* Application Detail Modal */}
      <Modal
        isOpen={Boolean(selectedApp && selectedOpp)}
        onClose={() => setSelectedAppId(null)}
        title={selectedOpp ? selectedOpp.title : 'Application details'}
        size="lg"
      >
        {selectedApp && selectedOpp && (
          <div className="tracker-detail-modal">
            {/* Opportunity summary */}
            <div className="tracker-detail-summary">
              <div className="tracker-detail-summary__top">
                <span
                  className="tracker-card__avatar tracker-card__avatar--lg"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${getCategoryColor(
                      selectedOpp.category
                    )} 14%, transparent)`,
                    color: getCategoryColor(selectedOpp.category),
                    borderColor: `color-mix(in srgb, ${getCategoryColor(
                      selectedOpp.category
                    )} 28%, transparent)`,
                  }}
                  aria-hidden="true"
                >
                  {selectedOpp.orgInitial || selectedOpp.organization.charAt(0).toUpperCase()}
                </span>
                <div className="tracker-detail-summary__info">
                  <div className="tracker-detail-summary__org">{selectedOpp.organization}</div>
                  <div className="tracker-detail-summary__badges">
                    <Badge>{selectedOpp.category}</Badge>
                    <span className="tracker-detail-chip">{selectedOpp.workMode}</span>
                    <span className="tracker-detail-chip">{selectedOpp.location}</span>
                    <span className="tracker-detail-chip">
                      {formatBenefits(selectedOpp.benefits)}
                    </span>
                  </div>
                </div>
                <Link
                  to={`/opportunity/${selectedOpp.id}`}
                  className="tracker-detail-page-link"
                >
                  View opportunity page
                </Link>
              </div>

              {deadlines[selectedOpp.id] && (
                <div className="tracker-detail-deadline">
                  <span>
                    Deadline: <strong>{formatDisplayDate(deadlines[selectedOpp.id])}</strong>
                  </span>
                  <span className="tracker-detail-deadline__remaining">
                    ({getTimeRemaining(deadlines[selectedOpp.id])})
                  </span>
                </div>
              )}
            </div>

            {/* Stage switcher */}
            <div className="tracker-detail-section">
              <div className="tracker-detail-section__header">
                <h4 className="tracker-detail-section__title">Current stage</h4>
              </div>
              <div className="tracker-stage-pills" role="group" aria-label="Move application stage">
                {ALL_STAGES.map((stage) => {
                  const isActive = selectedApp.stage === stage.key;
                  return (
                    <button
                      key={stage.key}
                      type="button"
                      className={`tracker-stage-pill${isActive ? ' is-active' : ''}`}
                      onClick={() => moveApplication(selectedApp.id, stage.key)}
                    >
                      <span
                        className="tracker-stage-dot"
                        style={{ backgroundColor: stage.dotColor }}
                      />
                      <span>{stage.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notes editor */}
            <div className="tracker-detail-section">
              <div className="tracker-detail-section__header">
                <label htmlFor="tracker-notes-textarea" className="tracker-detail-section__title">
                  Application notes
                </label>
                {notesSavedFeedback && (
                  <span className="tracker-notes-saved">Notes saved</span>
                )}
              </div>
              <textarea
                id="tracker-notes-textarea"
                className="tracker-notes-textarea"
                rows={4}
                placeholder="Write resume highlights, referral contacts, interview prep, or submission links..."
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
              />
              <div className="tracker-detail-notes-actions">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSaveNotes}
                  disabled={notesDraft === (selectedApp.notes || '')}
                >
                  Save notes
                </Button>
              </div>
            </div>

            {/* Stage History */}
            <div className="tracker-detail-section">
              <div className="tracker-detail-section__header">
                <h4 className="tracker-detail-section__title">Stage history</h4>
              </div>
              <ul className="tracker-history-list">
                {(selectedApp.history || []).map((entry, index) => {
                  const stageMeta = ALL_STAGES.find((s) => s.key === entry.stage);
                  return (
                    <li key={`${entry.stage}-${entry.date}-${index}`} className="tracker-history-item">
                      <span
                        className="tracker-stage-dot"
                        style={{
                          backgroundColor: stageMeta
                            ? stageMeta.dotColor
                            : 'var(--color-primary)',
                        }}
                      />
                      <span className="tracker-history-item__action">{entry.action}</span>
                      <span className="tracker-history-item__date">
                        {formatHistoryTimestamp(entry.date)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Footer actions */}
            <div className="tracker-detail-footer">
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleRequestRemove(selectedApp)}
              >
                <Trash2 size={15} />
                <span>Remove application</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setSelectedAppId(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Removal Dialog */}
      <ConfirmDialog
        isOpen={Boolean(confirmRemoveApp)}
        onCancel={() => setConfirmRemoveApp(null)}
        onConfirm={handleConfirmRemove}
        title="Remove from tracker?"
        message={
          confirmOpp
            ? `Are you sure you want to remove "${confirmOpp.title}" from your application tracker? Your notes and stage history for this application will be lost.`
            : 'Are you sure you want to remove this application from your tracker?'
        }
        confirmLabel="Remove"
        cancelLabel="Cancel"
        variant="danger"
      />
    </div>
  );
}
