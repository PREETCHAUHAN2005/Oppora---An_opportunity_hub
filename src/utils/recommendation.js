/**
 * Rule-based recommendation engine for Oppora.
 *
 * Scoring weights:
 * - Skills matching:              40%
 * - Academic eligibility:         25%
 * - Interest alignment:           20%
 * - Location/work mode preference: 15%
 *
 * The score represents preference compatibility (0-100),
 * NOT probability of selection.
 */

/**
 * Normalize degree string for comparison (e.g., "B.E" and "B.E." match).
 */
function normalizeDegree(degree) {
  return String(degree || '').toLowerCase().replace(/\./g, '').trim();
}

/**
 * Calculate recommendation score for an opportunity against a user profile.
 * Returns { score, reasons, eligible }.
 */
export function calculateRecommendation(opportunity, profile) {
  const reasons = [];
  let totalWeight = 0;
  let weightedScore = 0;

  // ── 1. Mandatory eligibility check ──
  if (profile.degree && opportunity.eligibleDegrees?.length > 0) {
    const userDeg = normalizeDegree(profile.degree);
    const eligible = opportunity.eligibleDegrees.some(d =>
      d === 'Any' || normalizeDegree(d) === userDeg
    );
    if (!eligible) {
      return { score: 0, reasons: ['Not eligible for your degree program'], eligible: false };
    }
  }

  if (profile.academicYear && opportunity.eligibleYears?.length > 0) {
    const year = Number(profile.academicYear);
    if (year && !opportunity.eligibleYears.includes(year)) {
      return { score: 0, reasons: ['Not open to your academic year'], eligible: false };
    }
  }

  // ── 2. Skills matching (40%) ──
  const SKILLS_WEIGHT = 40;
  const userSkills = (profile.skills || []).map(s => s.toLowerCase());
  const requiredSkills = (opportunity.requiredSkills || []).map(s => s.toLowerCase());

  if (requiredSkills.length > 0 && userSkills.length > 0) {
    const matched = requiredSkills.filter(s =>
      userSkills.some(us => us.includes(s) || s.includes(us))
    );
    const skillScore = (matched.length / requiredSkills.length) * 100;
    weightedScore += skillScore * SKILLS_WEIGHT;
    totalWeight += SKILLS_WEIGHT;

    if (matched.length > 0) {
      const displaySkills = opportunity.requiredSkills.filter((s, i) =>
        matched.includes(requiredSkills[i])
      );
      reasons.push(`Matches your ${displaySkills.slice(0, 3).join(', ')} skills`);
    }
  } else if (requiredSkills.length === 0) {
    // No skills required — award full score for this dimension
    weightedScore += 100 * SKILLS_WEIGHT;
    totalWeight += SKILLS_WEIGHT;
    reasons.push('No specific skills required');
  } else {
    // User has no skills listed
    totalWeight += SKILLS_WEIGHT;
  }

  // ── 3. Academic eligibility alignment (25%) ──
  const ACADEMIC_WEIGHT = 25;
  let academicScore = 0;

  if (profile.degree && opportunity.eligibleDegrees?.length > 0) {
    const userDeg = normalizeDegree(profile.degree);
    const degreeMatch = opportunity.eligibleDegrees.some(d =>
      d === 'Any' || normalizeDegree(d) === userDeg
    );
    if (degreeMatch) academicScore += 50;
  } else {
    academicScore += 25; // Partial score when info is missing
  }

  if (profile.academicYear && opportunity.eligibleYears?.length > 0) {
    const year = Number(profile.academicYear);
    if (year && opportunity.eligibleYears.includes(year)) {
      academicScore += 50;
      reasons.push(`Open to ${getYearLabel(year)} students`);
    }
  } else {
    academicScore += 25;
  }

  weightedScore += academicScore * ACADEMIC_WEIGHT;
  totalWeight += ACADEMIC_WEIGHT;

  // ── 4. Interest alignment (20%) ──
  const INTEREST_WEIGHT = 20;
  const userInterests = (profile.interests || []).map(i => i.toLowerCase());
  const oppInterests = (opportunity.interests || []).map(i => i.toLowerCase());
  const userCategories = (profile.preferredCategories || []).map(c => c.toLowerCase());

  if ((userInterests.length > 0 || userCategories.length > 0) && oppInterests.length > 0) {
    const allUserPrefs = [...userInterests, ...userCategories];
    const matched = oppInterests.filter(i =>
      allUserPrefs.some(ui => ui.includes(i) || i.includes(ui))
    );

    // Also check category match
    const categoryMatch = userCategories.includes(opportunity.category.toLowerCase());
    const interestScore = Math.min(
      ((matched.length / Math.max(oppInterests.length, 1)) * 70 + (categoryMatch ? 30 : 0)),
      100
    );

    weightedScore += interestScore * INTEREST_WEIGHT;
    totalWeight += INTEREST_WEIGHT;

    if (categoryMatch) {
      reasons.push(`Matches your ${opportunity.category.toLowerCase()} interests`);
    } else if (matched.length > 0) {
      reasons.push('Aligns with your interests');
    }
  } else {
    totalWeight += INTEREST_WEIGHT;
  }

  // ── 5. Location and work mode preference (15%) ──
  const LOCATION_WEIGHT = 15;
  let locationScore = 0;

  if (profile.preferredWorkMode) {
    if (opportunity.workMode.toLowerCase() === profile.preferredWorkMode.toLowerCase()) {
      locationScore += 60;
      reasons.push(`Available ${opportunity.workMode.toLowerCase()}`);
    } else if (opportunity.workMode === 'Remote') {
      locationScore += 40; // Remote is generally accessible
    }
  } else {
    locationScore += 30;
  }

  if (profile.preferredLocation) {
    if (opportunity.location.toLowerCase().includes(profile.preferredLocation.toLowerCase()) ||
        opportunity.location === 'Global' || opportunity.location === 'Online') {
      locationScore += 40;
    }
  } else {
    locationScore += 20;
  }

  weightedScore += Math.min(locationScore, 100) * LOCATION_WEIGHT;
  totalWeight += LOCATION_WEIGHT;

  // ── Calculate final score ──
  const finalScore = totalWeight > 0 ? Math.round(weightedScore / totalWeight) : 0;

  return {
    score: Math.min(finalScore, 100),
    reasons: reasons.length > 0 ? reasons : ['General opportunity'],
    eligible: true
  };
}

/**
 * Get recommended opportunities sorted by score.
 */
export function getRecommendations(opportunities, profile, deadlines, limit = 10) {
  if (!profile || Object.keys(profile).length === 0) {
    return [];
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const scored = opportunities
    .filter(opp => {
      // Exclude expired opportunities
      if (deadlines && deadlines[opp.id]) {
        const [y, m, d] = deadlines[opp.id].split('-').map(Number);
        const dl = new Date(y, m - 1, d);
        if (dl < today) return false;
      }
      return true;
    })
    .map(opp => {
      const rec = calculateRecommendation(opp, profile);
      return { ...opp, recommendation: rec };
    })
    .filter(opp => opp.recommendation.eligible && opp.recommendation.score > 0)
    .sort((a, b) => b.recommendation.score - a.recommendation.score);

  return scored.slice(0, limit);
}

function getYearLabel(year) {
  const labels = { 1: 'first-year', 2: 'second-year', 3: 'third-year', 4: 'final-year' };
  return labels[year] || `year ${year}`;
}

/**
 * Available skills list for profile selection.
 */
export const AVAILABLE_SKILLS = [
  'JavaScript', 'React', 'Node.js', 'Python', 'Java', 'C++', 'C',
  'TypeScript', 'HTML', 'CSS', 'SQL', 'Git', 'Docker', 'Linux',
  'React Native', 'Data Structures', 'Algorithms', 'Machine Learning',
  'Data Science', 'Data Analysis', 'Statistics', 'PyTorch',
  'Cloud Computing', 'DevOps', 'REST APIs', 'Spring Boot',
  'Figma', 'UI/UX Design', 'Prototyping', 'User Research',
  'Problem Solving', 'Communication', 'Technical Writing', 'Research',
  'Networking', 'Security Concepts', 'Solidity', 'Web3',
  'Shell Scripting', 'Markdown', 'Design Thinking', 'Linear Algebra',
  'Critical Thinking', 'Teamwork', 'Pitching', 'Business Planning',
  'Mobile Development', 'Game Development', 'Systems Programming',
  'Data Visualization', 'Analytical Thinking', 'English'
].sort();

/**
 * Available interest areas.
 */
export const AVAILABLE_INTERESTS = [
  'Web Development', 'Frontend Development', 'Backend Development',
  'Full Stack Development', 'Mobile Development', 'App Development',
  'Data Science', 'Machine Learning', 'Artificial Intelligence', 'Deep Learning',
  'Cloud Computing', 'DevOps', 'Infrastructure',
  'Open Source', 'Software Engineering', 'Competitive Programming',
  'Cybersecurity', 'Network Security', 'Information Security',
  'Blockchain', 'Web3', 'DeFi',
  'UI/UX Design', 'Product Design', 'Visual Design', 'Design Thinking',
  'Game Development', 'Creative Design',
  'Research', 'Academic Excellence', 'Quantum Computing',
  'Entrepreneurship', 'Startups', 'Product Management',
  'Career Development', 'Interview Preparation', 'Mentorship',
  'Social Impact', 'Sustainability', 'Education', 'EdTech',
  'Hackathons', 'Innovation', 'Problem Solving',
  'Technical Writing', 'Documentation', 'Community',
  'Scholarship', 'Fellowship', 'Leadership',
  'Systems Programming', 'Algorithms', 'MLOps'
].sort();

/**
 * Available degree options.
 */
export const AVAILABLE_DEGREES = [
  'B.Tech', 'B.E.', 'BCA', 'B.Sc CS', 'B.Sc', 'MCA', 'MBA', 'B.Des'
];
