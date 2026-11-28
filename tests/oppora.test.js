import test from 'node:test';
import assert from 'node:assert/strict';

import {
  formatDate,
  parseDate,
  addDays,
  daysBetween,
  isExpired,
  getTimeRemaining,
  formatDisplayDate,
  getCalendarGrid,
  getToday
} from '../src/utils/dateUtils.js';

import {
  filterOpportunities,
  sortOpportunities,
  formatBenefits
} from '../src/utils/filterUtils.js';

import {
  calculateRecommendation,
  getRecommendations
} from '../src/utils/recommendation.js';

import {
  validateEmail,
  validatePassword,
  validateLoginForm,
  validateSignupForm
} from '../src/utils/validation.js';

import opportunities from '../src/data/opportunities.json' with { type: 'json' };

test('opportunities dataset has 40-55 records covering all 6 categories and expired edges', () => {
  assert.ok(opportunities.length >= 40 && opportunities.length <= 55);
  const categories = new Set(opportunities.map(o => o.category));
  for (const cat of ['Internship', 'Scholarship', 'Hackathon', 'Open Source', 'Fellowship', 'Mentorship']) {
    assert.ok(categories.has(cat), `Missing category: ${cat}`);
  }
  const expiredCount = opportunities.filter(o => o.deadlineOffsetDays < 0).length;
  assert.ok(expiredCount >= 2, 'Should include expired sample opportunities');
});

test('dateUtils handles date-only arithmetic, formatting, and calendar grid cleanly', () => {
  const base = '2026-05-10';
  assert.equal(addDays(base, 5), '2026-05-15');
  assert.equal(addDays(base, -5), '2026-05-05');
  assert.equal(daysBetween('2026-05-10', '2026-05-15'), 5);
  assert.equal(formatDate(parseDate('2026-05-10')), '2026-05-10');
  assert.equal(formatDisplayDate('2026-01-15'), '15 Jan 2026');

  const today = getToday();
  const past = addDays(today, -3);
  const future = addDays(today, 3);
  assert.equal(isExpired(past), true);
  assert.equal(isExpired(future), false);
  assert.equal(getTimeRemaining(past), 'Expired');
  assert.equal(getTimeRemaining(future), '3 days left');

  const grid = getCalendarGrid(2026, 10); // November 2026
  assert.ok(grid.length >= 4 && grid.length <= 6);
  for (const week of grid) {
    assert.equal(week.length, 7);
  }
});

test('filterUtils filters by search, category, location, workMode, year, paid, and sorts correctly', () => {
  const deadlines = {};
  const today = getToday();
  opportunities.forEach(o => {
    deadlines[o.id] = addDays(today, o.deadlineOffsetDays);
  });

  // Search by skill
  const reactResults = filterOpportunities(opportunities, { search: 'React', hideExpired: true }, deadlines);
  assert.ok(reactResults.length > 0);
  assert.ok(reactResults.some(o => o.id === 'opp-001'));

  // Category + workMode combination
  const remoteInternships = filterOpportunities(
    opportunities,
    { category: 'Internship', workMode: 'Remote', hideExpired: true },
    deadlines
  );
  assert.ok(remoteInternships.every(o => o.category === 'Internship' && o.workMode === 'Remote'));

  // Paid vs unpaid
  const freeOpps = filterOpportunities(opportunities, { isPaid: 'unpaid', hideExpired: true }, deadlines);
  assert.ok(freeOpps.every(o => !o.benefits || o.benefits.amount === 0));

  // Show expired toggle
  const withExpired = filterOpportunities(opportunities, { hideExpired: false }, deadlines);
  assert.equal(withExpired.length, opportunities.length);

  // Sorting by nearest deadline
  const sortedByDeadline = sortOpportunities(
    filterOpportunities(opportunities, { hideExpired: true }, deadlines),
    'deadline',
    deadlines
  );
  for (let i = 1; i < sortedByDeadline.length; i++) {
    assert.ok(deadlines[sortedByDeadline[i - 1].id] <= deadlines[sortedByDeadline[i].id]);
  }

  // Benefit formatting
  assert.equal(formatBenefits({ type: 'Stipend', amount: 25000, frequency: 'Monthly' }), '₹25,000/monthly stipend');
  assert.equal(formatBenefits({ type: 'Free', amount: 0, frequency: 'N/A' }), 'Free');
});

test('recommendation engine enforces mandatory eligibility and calculates weighted compatibility', () => {
  const sampleOpp = opportunities.find(o => o.id === 'opp-001'); // B.Tech/B.E./BCA/B.Sc CS, years [2,3,4], skills JS/React/Git/HTML/CSS

  // Ineligible year (Year 1)
  const ineligible = calculateRecommendation(sampleOpp, {
    degree: 'B.Tech',
    academicYear: '1',
    skills: ['JavaScript', 'React']
  });
  assert.equal(ineligible.eligible, false);
  assert.equal(ineligible.score, 0);

  // Strong match (B.Tech Year 3, matching skills & Remote)
  const strongMatch = calculateRecommendation(sampleOpp, {
    degree: 'B.Tech',
    academicYear: '3',
    skills: ['JavaScript', 'React', 'Git', 'HTML', 'CSS'],
    interests: ['Web Development'],
    preferredCategories: ['Internship'],
    preferredLocation: 'India',
    preferredWorkMode: 'Remote'
  });
  assert.equal(strongMatch.eligible, true);
  assert.ok(strongMatch.score >= 85, `Expected high score, got ${strongMatch.score}`);
  assert.ok(strongMatch.reasons.some(r => r.includes('skills')));

  // Degree normalization (B.E without trailing dot matches B.E.)
  const dotMatch = calculateRecommendation(sampleOpp, {
    degree: 'B.E',
    academicYear: '3',
    skills: ['JavaScript']
  });
  assert.equal(dotMatch.eligible, true);

  // getRecommendations excludes expired items
  const today = getToday();
  const deadlines = {};
  opportunities.forEach(o => {
    deadlines[o.id] = addDays(today, o.deadlineOffsetDays);
  });
  const recs = getRecommendations(
    opportunities,
    { degree: 'B.Tech', academicYear: '3', skills: ['JavaScript', 'React', 'Python'] },
    deadlines,
    10
  );
  assert.ok(recs.length > 0);
  assert.ok(recs.every(r => !isExpired(deadlines[r.id])));
});

test('validation utilities validate emails, passwords, login, and signup inputs', () => {
  assert.equal(validateEmail('student@example.com'), null);
  assert.ok(validateEmail('bad-email'));
  assert.equal(validatePassword('OpporaDemo123!'), null);
  assert.ok(validatePassword('123'));

  const loginErrs = validateLoginForm({ email: '', password: '' });
  assert.ok(loginErrs.email && loginErrs.password);

  const signupErrs = validateSignupForm({
    name: 'A',
    email: 'invalid',
    password: 'OpporaDemo123!',
    confirmPassword: 'different'
  });
  assert.ok(signupErrs.name && signupErrs.email && signupErrs.confirmPassword);
  assert.equal(signupErrs.password, undefined);
});
