import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock,
  Bookmark,
  Briefcase,
  ArrowRight
} from 'lucide-react';
import {
  getCalendarGrid,
  getMonthYear,
  formatDisplayDate,
  getTimeRemaining,
  isExpired,
  getToday,
  formatDate
} from '../utils/dateUtils';
import { getCategoryColor } from '../utils/filterUtils';
import { useOpportunities } from '../context/OpportunityContext';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import '../styles/components/Calendar.css';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const CALENDAR_CATEGORIES = [
  'Internship',
  'Scholarship',
  'Hackathon',
  'Open Source',
  'Fellowship',
  'Mentorship'
];

export default function Calendar() {
  const { opportunities, deadlines, savedIds, applications } = useOpportunities();
  const todayStr = getToday();

  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(todayStr);

  // Combine saved and tracked opportunities without duplicates
  const trackedItems = useMemo(() => {
    const savedSet = new Set(savedIds);
    const appByOppId = new Map();
    applications.forEach((app) => {
      appByOppId.set(app.oppId, app);
    });

    return opportunities
      .filter((opp) => savedSet.has(opp.id) || appByOppId.has(opp.id))
      .map((opp) => ({
        ...opp,
        deadline: deadlines[opp.id] || null,
        isBookmarked: savedSet.has(opp.id),
        application: appByOppId.get(opp.id) || null
      }))
      .filter((opp) => Boolean(opp.deadline));
  }, [opportunities, deadlines, savedIds, applications]);

  // Group deadlines by YYYY-MM-DD date string
  const deadlinesByDate = useMemo(() => {
    const map = {};
    trackedItems.forEach((opp) => {
      if (!map[opp.deadline]) {
        map[opp.deadline] = [];
      }
      map[opp.deadline].push(opp);
    });
    return map;
  }, [trackedItems]);

  // Upcoming (non-expired) and expired deadlines sorted
  const upcomingDeadlines = useMemo(() => {
    return trackedItems
      .filter((opp) => !isExpired(opp.deadline))
      .sort((a, b) => a.deadline.localeCompare(b.deadline));
  }, [trackedItems]);

  const expiredDeadlines = useMemo(() => {
    return trackedItems
      .filter((opp) => isExpired(opp.deadline))
      .sort((a, b) => b.deadline.localeCompare(a.deadline));
  }, [trackedItems]);

  const calendarWeeks = useMemo(() => {
    return getCalendarGrid(currentDate.getFullYear(), currentDate.getMonth());
  }, [currentDate]);

  const calendarCells = useMemo(() => calendarWeeks.flat(), [calendarWeeks]);

  const selectedDayOpps = deadlinesByDate[selectedDate] || [];

  const handlePrevMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleToday = () => {
    const now = new Date();
    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(formatDate(now));
  };

  const handleSelectDay = (cell) => {
    setSelectedDate(cell.dateStr);
    if (!cell.isCurrentMonth) {
      setCurrentDate(new Date(cell.date.getFullYear(), cell.date.getMonth(), 1));
    }
  };

  const getStatusText = (opp) => {
    if (opp.application) {
      return opp.application.stage;
    }
    return 'Saved';
  };

  return (
    <div className="calendar-page">
      <header className="calendar-page__header">
        <div className="calendar-page__title-group">
          <div className="calendar-breadcrumb" aria-label="Breadcrumb">
            <span>Workspace</span>
            <span aria-hidden="true">/</span>
            <span className="calendar-breadcrumb__current">Deadline calendar</span>
          </div>
          <h1 className="calendar-page__title">Deadline Calendar</h1>
          <p className="calendar-page__subtitle">
            Track upcoming deadlines for your saved and active opportunities in one monthly view.
          </p>
        </div>
        <div className="calendar-page__stats">
          <span className="calendar-stat-pill">
            <CalendarDays size={15} aria-hidden="true" />
            <span>
              <strong>{upcomingDeadlines.length}</strong> upcoming
            </span>
          </span>
        </div>
      </header>

      <div className="calendar-layout">
        {/* Main Column: Calendar Grid + Selected Day Panel */}
        <div className="calendar-main">
          <section className="calendar-card" aria-label="Monthly deadline calendar">
            {/* Calendar Toolbar */}
            <div className="calendar-toolbar">
              <h2 className="calendar-toolbar__month">{getMonthYear(currentDate)}</h2>
              <div className="calendar-toolbar__actions">
                <button
                  type="button"
                  className="calendar-today-btn"
                  onClick={handleToday}
                >
                  Today
                </button>
                <div className="calendar-nav-group">
                  <button
                    type="button"
                    className="calendar-nav-btn"
                    onClick={handlePrevMonth}
                    aria-label="Previous month"
                  >
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="calendar-nav-btn"
                    onClick={handleNextMonth}
                    aria-label="Next month"
                  >
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Day Headers (Mon-Sun) */}
            <div className="calendar-weekdays" role="row">
              {WEEKDAYS.map((day) => (
                <div key={day} className="calendar-weekday" role="columnheader">
                  {day}
                </div>
              ))}
            </div>

            {/* Monthly Grid */}
            <div className="calendar-grid" role="grid" aria-label={getMonthYear(currentDate)}>
              {calendarCells.map((cell) => {
                const dayOpps = deadlinesByDate[cell.dateStr] || [];
                const isSelected = selectedDate === cell.dateStr;
                const cellClasses = [
                  'calendar-day',
                  !cell.isCurrentMonth ? 'calendar-day--outside' : '',
                  cell.isToday ? 'calendar-day--today' : '',
                  isSelected ? 'calendar-day--selected' : '',
                  dayOpps.length > 0 ? 'calendar-day--has-events' : ''
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    className={cellClasses}
                    onClick={() => handleSelectDay(cell)}
                    aria-label={`${formatDisplayDate(cell.dateStr)}${
                      dayOpps.length > 0 ? `, ${dayOpps.length} deadline${dayOpps.length > 1 ? 's' : ''}` : ''
                    }`}
                    aria-pressed={isSelected}
                  >
                    <span className="calendar-day__number">{cell.day}</span>
                    {dayOpps.length > 0 && (
                      <div className="calendar-day__dots" aria-hidden="true">
                        {dayOpps.slice(0, 4).map((opp) => (
                          <span
                            key={opp.id}
                            className="calendar-day__dot"
                            style={{ backgroundColor: getCategoryColor(opp.category) }}
                            title={`${opp.title} (${opp.category})`}
                          />
                        ))}
                        {dayOpps.length > 4 && (
                          <span className="calendar-day__more">+{dayOpps.length - 4}</span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Category Color Legend */}
            <div className="calendar-legend" aria-label="Category color legend">
              {CALENDAR_CATEGORIES.map((category) => (
                <div key={category} className="calendar-legend__item">
                  <span
                    className="calendar-legend__dot"
                    style={{ backgroundColor: getCategoryColor(category) }}
                    aria-hidden="true"
                  />
                  <span>{category}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Selected Day Details Panel */}
          <section className="calendar-day-panel" aria-live="polite">
            <div className="calendar-day-panel__header">
              <div>
                <span className="calendar-day-panel__eyebrow">Selected Date</span>
                <h3 className="calendar-day-panel__date">
                  {formatDisplayDate(selectedDate)}
                  {selectedDate === todayStr && (
                    <span className="calendar-today-tag">Today</span>
                  )}
                </h3>
              </div>
              <span className="calendar-day-panel__count">
                {selectedDayOpps.length}{' '}
                {selectedDayOpps.length === 1 ? 'deadline' : 'deadlines'}
              </span>
            </div>

            {selectedDayOpps.length > 0 ? (
              <ul className="calendar-day-list">
                {selectedDayOpps.map((opp) => {
                  const expired = isExpired(opp.deadline);
                  const categoryColor = getCategoryColor(opp.category);
                  return (
                    <li key={opp.id} className="calendar-day-item">
                      <div
                        className="calendar-day-item__accent"
                        style={{ backgroundColor: categoryColor }}
                        aria-hidden="true"
                      />
                      <div className="calendar-day-item__body">
                        <div className="calendar-day-item__top">
                          <Link
                            to={`/opportunity/${opp.id}`}
                            className="calendar-day-item__title"
                          >
                            {opp.title}
                          </Link>
                          <Badge
                            variant={opp.category}
                            size="sm"
                          >
                            {opp.category}
                          </Badge>
                        </div>
                        <div className="calendar-day-item__meta">
                          <span className="calendar-day-item__org">{opp.organization}</span>
                          <span className="calendar-meta-sep" aria-hidden="true">·</span>
                          <span className="calendar-day-item__status">
                            {opp.application ? (
                              <Briefcase size={13} aria-hidden="true" />
                            ) : (
                              <Bookmark size={13} aria-hidden="true" />
                            )}
                            {getStatusText(opp)}
                          </span>
                          <span className="calendar-meta-sep" aria-hidden="true">·</span>
                          <span
                            className={`calendar-day-item__remaining ${
                              expired ? 'calendar-day-item__remaining--expired' : ''
                            }`}
                          >
                            <Clock size={13} aria-hidden="true" />
                            {getTimeRemaining(opp.deadline)}
                          </span>
                        </div>
                      </div>
                      <Link
                        to={`/opportunity/${opp.id}`}
                        className="calendar-day-item__link"
                        aria-label={`View details for ${opp.title}`}
                      >
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="calendar-day-empty">
                <p className="calendar-day-empty__text">
                  No saved or tracked opportunity deadlines fall on {formatDisplayDate(selectedDate)}.
                </p>
                {trackedItems.length === 0 && (
                  <Link to="/explore" className="calendar-day-empty__cta">
                    Explore opportunities to track deadlines
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Right Sidebar: Upcoming Deadlines */}
        <aside className="calendar-sidebar" aria-label="Upcoming deadlines">
          <div className="calendar-sidebar__card">
            <div className="calendar-sidebar__header">
              <h2 className="calendar-sidebar__title">Upcoming Deadlines</h2>
              <span className="calendar-sidebar__badge">{upcomingDeadlines.length}</span>
            </div>

            {upcomingDeadlines.length > 0 ? (
              <ul className="upcoming-list">
                {upcomingDeadlines.map((opp) => {
                  const categoryColor = getCategoryColor(opp.category);
                  const remaining = getTimeRemaining(opp.deadline);
                  const isUrgent = remaining === 'Due today' || remaining === '1 day left';
                  const isSelectedDay = selectedDate === opp.deadline;

                  return (
                    <li
                      key={opp.id}
                      className={`upcoming-item ${isSelectedDay ? 'upcoming-item--active' : ''}`}
                    >
                      <button
                        type="button"
                        className="upcoming-item__date-btn"
                        onClick={() => {
                          setSelectedDate(opp.deadline);
                          const [y, m] = opp.deadline.split('-').map(Number);
                          setCurrentDate(new Date(y, m - 1, 1));
                        }}
                        title={`Focus ${formatDisplayDate(opp.deadline)} on calendar`}
                      >
                        <span
                          className="upcoming-item__dot"
                          style={{ backgroundColor: categoryColor }}
                          aria-hidden="true"
                        />
                        <span className="upcoming-item__date">
                          {formatDisplayDate(opp.deadline)}
                        </span>
                        <span
                          className={`upcoming-item__countdown ${
                            isUrgent ? 'upcoming-item__countdown--urgent' : ''
                          }`}
                        >
                          {remaining}
                        </span>
                      </button>

                      <Link
                        to={`/opportunity/${opp.id}`}
                        className="upcoming-item__title"
                      >
                        {opp.title}
                      </Link>

                      <div className="upcoming-item__footer">
                        <span className="upcoming-item__org">{opp.organization}</span>
                        <Badge
                          variant={opp.category}
                          size="sm"
                        >
                          {opp.category}
                        </Badge>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState
                icon={<CalendarDays size={28} />}
                title="No upcoming deadlines"
                description="Save or track opportunities from Explore to keep all their deadlines on your calendar."
                action={
                  <Link to="/explore" className="calendar-empty-link">
                    Explore opportunities
                  </Link>
                }
              />
            )}

            {expiredDeadlines.length > 0 && (
              <div className="calendar-expired-block">
                <h3 className="calendar-expired-block__title">
                  Expired Deadlines ({expiredDeadlines.length})
                </h3>
                <ul className="calendar-expired-list">
                  {expiredDeadlines.map((opp) => (
                    <li key={opp.id} className="calendar-expired-item">
                      <Link to={`/opportunity/${opp.id}`} className="calendar-expired-item__title">
                        {opp.title}
                      </Link>
                      <span className="calendar-expired-item__date">
                        Closed {formatDisplayDate(opp.deadline)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
