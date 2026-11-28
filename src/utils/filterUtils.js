/**
 * Filtering and sorting utilities for opportunities.
 */

/**
 * Filter opportunities based on multiple criteria.
 */
export function filterOpportunities(opportunities, filters, deadlines) {
  let result = [...opportunities];

  // Search query - matches title, organization, category, skills
  if (filters.search) {
    const query = filters.search.toLowerCase().trim();
    result = result.filter(opp =>
      opp.title.toLowerCase().includes(query) ||
      opp.organization.toLowerCase().includes(query) ||
      opp.category.toLowerCase().includes(query) ||
      (opp.requiredSkills || []).some(s => s.toLowerCase().includes(query)) ||
      (opp.interests || []).some(i => i.toLowerCase().includes(query))
    );
  }

  // Category filter
  if (filters.category && filters.category !== 'All') {
    result = result.filter(opp => opp.category === filters.category);
  }

  // Location filter
  if (filters.location) {
    const loc = filters.location.toLowerCase();
    result = result.filter(opp =>
      opp.location.toLowerCase().includes(loc)
    );
  }

  // Work mode filter
  if (filters.workMode && filters.workMode !== 'All') {
    result = result.filter(opp => opp.workMode === filters.workMode);
  }

  // Academic year filter
  if (filters.eligibleYear) {
    const year = Number(filters.eligibleYear);
    result = result.filter(opp =>
      opp.eligibleYears.includes(year)
    );
  }

  // Paid/unpaid filter
  if (filters.isPaid === 'paid') {
    result = result.filter(opp => opp.benefits && opp.benefits.amount > 0);
  } else if (filters.isPaid === 'unpaid') {
    result = result.filter(opp => !opp.benefits || opp.benefits.amount === 0);
  }

  // Deadline filter: hide expired unless explicitly shown
  if (filters.hideExpired !== false && deadlines) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    result = result.filter(opp => {
      const dl = deadlines[opp.id];
      if (!dl) return true;
      const [y, m, d] = dl.split('-').map(Number);
      const deadlineDate = new Date(y, m - 1, d);
      return deadlineDate >= today;
    });
  }

  return result;
}

/**
 * Sort opportunities.
 */
export function sortOpportunities(opportunities, sortBy, deadlines) {
  const sorted = [...opportunities];

  switch (sortBy) {
    case 'newest':
      // Higher offset = further deadline = "newer" posting
      sorted.sort((a, b) => b.deadlineOffsetDays - a.deadlineOffsetDays);
      break;

    case 'deadline':
      // Nearest deadline first
      if (deadlines) {
        sorted.sort((a, b) => {
          const dlA = deadlines[a.id] || '9999-12-31';
          const dlB = deadlines[b.id] || '9999-12-31';
          return dlA.localeCompare(dlB);
        });
      }
      break;

    case 'stipend':
      sorted.sort((a, b) => {
        const amtA = a.benefits?.amount || 0;
        const amtB = b.benefits?.amount || 0;
        return amtB - amtA;
      });
      break;

    case 'relevance':
    default:
      // Featured first, then by deadline proximity
      sorted.sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        if (deadlines) {
          const dlA = deadlines[a.id] || '9999-12-31';
          const dlB = deadlines[b.id] || '9999-12-31';
          return dlA.localeCompare(dlB);
        }
        return 0;
      });
      break;
  }

  return sorted;
}

/**
 * Get unique values for a field from opportunities.
 */
export function getUniqueValues(opportunities, field) {
  const values = new Set();
  opportunities.forEach(opp => {
    if (Array.isArray(opp[field])) {
      opp[field].forEach(v => values.add(v));
    } else if (opp[field]) {
      values.add(opp[field]);
    }
  });
  return [...values].sort();
}

/**
 * Categories list.
 */
export const CATEGORIES = [
  'All',
  'Internship',
  'Scholarship',
  'Hackathon',
  'Open Source',
  'Fellowship',
  'Mentorship'
];

/**
 * Work modes list.
 */
export const WORK_MODES = ['All', 'Remote', 'On-site', 'Hybrid'];

/**
 * Academic years list.
 */
export const ACADEMIC_YEARS = [
  { value: '', label: 'All Years' },
  { value: '1', label: '1st Year' },
  { value: '2', label: '2nd Year' },
  { value: '3', label: '3rd Year' },
  { value: '4', label: '4th Year' }
];

/**
 * Get category color CSS variable name.
 */
export function getCategoryColor(category) {
  const map = {
    'Internship': 'var(--color-cat-internship)',
    'Scholarship': 'var(--color-cat-scholarship)',
    'Hackathon': 'var(--color-cat-hackathon)',
    'Open Source': 'var(--color-cat-opensource)',
    'Fellowship': 'var(--color-cat-fellowship)',
    'Mentorship': 'var(--color-cat-mentorship)'
  };
  return map[category] || 'var(--color-primary)';
}

/**
 * Format benefits for display.
 */
export function formatBenefits(benefits) {
  if (!benefits || benefits.amount === 0) {
    return benefits?.type === 'Free' ? 'Free' : 'Unpaid';
  }
  const amount = benefits.amount >= 100000
    ? `₹${(benefits.amount / 100000).toFixed(benefits.amount % 100000 === 0 ? 0 : 1)} lakh`
    : `₹${benefits.amount.toLocaleString('en-IN')}`;

  const freq = benefits.frequency && benefits.frequency !== 'One-time' && benefits.frequency !== 'Total' && benefits.frequency !== 'N/A'
    ? `/${benefits.frequency.toLowerCase()}`
    : '';

  const label = benefits.type && benefits.type !== 'Free'
    ? ` ${benefits.type.toLowerCase()}`
    : '';

  return `${amount}${freq}${label}`;
}
