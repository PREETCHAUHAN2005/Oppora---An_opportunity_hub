/**
 * Centralized date utilities for Oppora.
 * Uses date-only handling to avoid timezone-related bugs.
 */

const LAUNCH_DATE_KEY = 'oppora_launch_date';
const DEADLINES_KEY = 'oppora_deadlines';

/**
 * Get or initialize the launch date.
 * On first visit, stores today's date so deadlines are consistent.
 */
export function getLaunchDate() {
  try {
    const stored = localStorage.getItem(LAUNCH_DATE_KEY);
    if (stored) return stored;
    const today = formatDate(new Date());
    localStorage.setItem(LAUNCH_DATE_KEY, today);
    return today;
  } catch {
    return formatDate(new Date());
  }
}

/**
 * Format a Date object to YYYY-MM-DD string.
 */
export function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parse a YYYY-MM-DD string to a Date object (local time, midnight).
 */
export function parseDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Add days to a date string, returning YYYY-MM-DD.
 */
export function addDays(dateStr, days) {
  const date = parseDate(dateStr);
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

/**
 * Get today's date as YYYY-MM-DD.
 */
export function getToday() {
  return formatDate(new Date());
}

/**
 * Calculate the number of days between two date strings.
 * Returns positive if target is in the future.
 */
export function daysBetween(fromStr, toStr) {
  const from = parseDate(fromStr);
  const to = parseDate(toStr);
  const diff = to.getTime() - from.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

/**
 * Check if a deadline date string has passed.
 */
export function isExpired(deadlineStr) {
  return daysBetween(getToday(), deadlineStr) < 0;
}

/**
 * Get a human-friendly remaining time string.
 */
export function getTimeRemaining(deadlineStr) {
  const days = daysBetween(getToday(), deadlineStr);
  if (days < 0) return 'Expired';
  if (days === 0) return 'Due today';
  if (days === 1) return '1 day left';
  if (days <= 7) return `${days} days left`;
  if (days <= 30) {
    const weeks = Math.floor(days / 7);
    return weeks === 1 ? '1 week left' : `${weeks} weeks left`;
  }
  const months = Math.floor(days / 30);
  return months === 1 ? '1 month left' : `${months} months left`;
}

/**
 * Format a date string for display: "15 Jan 2025"
 */
export function formatDisplayDate(dateStr) {
  const date = parseDate(dateStr);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Format a date string for display: "January 15, 2025"
 */
export function formatLongDate(dateStr) {
  const date = parseDate(dateStr);
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

/**
 * Initialize deadlines for opportunities based on offset days from launch date.
 * Persists so they don't change on refresh.
 */
export function initializeDeadlines(opportunities) {
  try {
    const stored = localStorage.getItem(DEADLINES_KEY);
    if (stored) {
      const deadlines = JSON.parse(stored);
      // Verify all opportunities have deadlines
      const allPresent = opportunities.every(opp => deadlines[opp.id]);
      if (allPresent) return deadlines;
    }
  } catch {
    // Fall through to regenerate
  }

  const launch = getLaunchDate();
  const deadlines = {};
  opportunities.forEach(opp => {
    deadlines[opp.id] = addDays(launch, opp.deadlineOffsetDays);
  });

  try {
    localStorage.setItem(DEADLINES_KEY, JSON.stringify(deadlines));
  } catch {
    // Storage full or unavailable
  }
  return deadlines;
}

/**
 * Get the month name and year from a Date object.
 */
export function getMonthYear(date) {
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return `${months[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Get calendar grid data for a month.
 * Returns array of week arrays, each with { date, day, isCurrentMonth, isToday, dateStr }.
 */
export function getCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const today = getToday();

  // Start from Monday (1) instead of Sunday (0)
  let startDayOfWeek = firstDay.getDay();
  if (startDayOfWeek === 0) startDayOfWeek = 7;
  startDayOfWeek -= 1; // 0-indexed from Monday

  const grid = [];
  let currentDate = new Date(year, month, 1 - startDayOfWeek);

  for (let week = 0; week < 6; week++) {
    const weekDays = [];
    for (let day = 0; day < 7; day++) {
      const dateStr = formatDate(currentDate);
      weekDays.push({
        date: new Date(currentDate),
        day: currentDate.getDate(),
        isCurrentMonth: currentDate.getMonth() === month,
        isToday: dateStr === today,
        dateStr
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }
    grid.push(weekDays);

    // Stop if we've passed the last day and filled the week
    if (currentDate.getMonth() !== month && currentDate.getDate() > 7) break;
  }

  return grid;
}
