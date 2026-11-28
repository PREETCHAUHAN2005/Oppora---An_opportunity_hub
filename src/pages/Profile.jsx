import { useState, useMemo, useRef } from 'react';
import {
  User,
  GraduationCap,
  Sparkles,
  MapPin,
  CheckCircle2,
  Plus,
  X,
  Search
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import {
  AVAILABLE_SKILLS,
  AVAILABLE_INTERESTS,
  AVAILABLE_DEGREES
} from '../utils/recommendation';
import { CATEGORIES } from '../utils/filterUtils';
import { validateProfileForm } from '../utils/validation';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Input from '../components/common/Input';
import '../styles/components/Profile.css';

const ACADEMIC_YEAR_OPTIONS = [
  { value: '1', label: '1st Year' },
  { value: '2', label: '2nd Year' },
  { value: '3', label: '3rd Year' },
  { value: '4', label: '4th Year' }
];

const WORK_MODE_OPTIONS = [
  { value: 'Remote', label: 'Remote' },
  { value: 'On-site', label: 'On-site' },
  { value: 'Hybrid', label: 'Hybrid' },
  { value: '', label: 'Flexible / Any' }
];

const CATEGORY_OPTIONS = CATEGORIES.filter((cat) => cat !== 'All');

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();

  const [formData, setFormData] = useState(() => ({
    name: user?.name || '',
    degree: user?.degree || '',
    academicYear: user?.academicYear || '',
    skills: Array.isArray(user?.skills) ? user.skills : [],
    interests: Array.isArray(user?.interests) ? user.interests : [],
    preferredCategories: Array.isArray(user?.preferredCategories)
      ? user.preferredCategories
      : [],
    preferredLocation: user?.preferredLocation || '',
    preferredWorkMode: user?.preferredWorkMode || ''
  }));

  const [skillQuery, setSkillQuery] = useState('');
  const [showSkillSuggestions, setShowSkillSuggestions] = useState(false);
  const [interestQuery, setInterestQuery] = useState('');
  const [errors, setErrors] = useState({});
  const [saveSuccess, setSaveSuccess] = useState(false);

  const skillInputRef = useRef(null);

  const filteredSkillSuggestions = useMemo(() => {
    const query = skillQuery.trim().toLowerCase();
    const selectedLower = new Set(formData.skills.map((s) => s.toLowerCase()));
    return AVAILABLE_SKILLS.filter(
      (skill) =>
        !selectedLower.has(skill.toLowerCase()) &&
        (!query || skill.toLowerCase().includes(query))
    ).slice(0, 8);
  }, [skillQuery, formData.skills]);

  const filteredInterestOptions = useMemo(() => {
    const query = interestQuery.trim().toLowerCase();
    return AVAILABLE_INTERESTS.filter(
      (interest) => !query || interest.toLowerCase().includes(query)
    );
  }, [interestQuery]);

  // Completeness checklist for profile summary sidebar
  const completeness = useMemo(() => {
    const checks = [
      { label: 'Full name', done: formData.name.trim().length >= 2 },
      { label: 'Degree program', done: Boolean(formData.degree) },
      { label: 'Academic year', done: Boolean(formData.academicYear) },
      { label: 'At least 3 skills', done: formData.skills.length >= 3 },
      { label: 'Interests selected', done: formData.interests.length > 0 },
      {
        label: 'Preferred categories',
        done: formData.preferredCategories.length > 0
      },
      {
        label: 'Preferred location',
        done: formData.preferredLocation.trim().length > 0
      },
      { label: 'Work mode preference', done: Boolean(formData.preferredWorkMode) }
    ];

    const completedCount = checks.filter((item) => item.done).length;
    const percentage = Math.round((completedCount / checks.length) * 100);
    return { checks, completedCount, total: checks.length, percentage };
  }, [formData]);

  const clearSuccessAndErrors = (field) => {
    setSaveSuccess(false);
    if (field && errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFieldChange = (field, value) => {
    clearSuccessAndErrors(field);
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddSkill = (skill) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    const exists = formData.skills.some(
      (s) => s.toLowerCase() === trimmed.toLowerCase()
    );
    if (!exists) {
      handleFieldChange('skills', [...formData.skills, trimmed]);
    }
    setSkillQuery('');
    setShowSkillSuggestions(false);
  };

  const handleRemoveSkill = (skillToRemove) => {
    handleFieldChange(
      'skills',
      formData.skills.filter((skill) => skill !== skillToRemove)
    );
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredSkillSuggestions.length > 0 && skillQuery.trim()) {
        handleAddSkill(filteredSkillSuggestions[0]);
      } else if (skillQuery.trim()) {
        handleAddSkill(skillQuery);
      }
    } else if (e.key === 'Escape') {
      setShowSkillSuggestions(false);
    }
  };

  const handleToggleInterest = (interest) => {
    const exists = formData.interests.includes(interest);
    const updated = exists
      ? formData.interests.filter((item) => item !== interest)
      : [...formData.interests, interest];
    handleFieldChange('interests', updated);
  };

  const handleToggleCategory = (category) => {
    const exists = formData.preferredCategories.includes(category);
    const updated = exists
      ? formData.preferredCategories.filter((item) => item !== category)
      : [...formData.preferredCategories, category];
    handleFieldChange('preferredCategories', updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateProfileForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSaveSuccess(false);
      return;
    }

    updateProfile({
      ...formData,
      name: formData.name.trim(),
      preferredLocation: formData.preferredLocation.trim()
    });
    setErrors({});
    setSaveSuccess(true);
    toast.success('Profile updated! Personalized recommendations refreshed.');
  };

  const initials = (formData.name || user?.name || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const yearLabel =
    ACADEMIC_YEAR_OPTIONS.find((y) => y.value === String(formData.academicYear))
      ?.label || 'Year not set';

  return (
    <div className="profile-page">
      <header className="profile-page__header">
        <div>
          <div className="profile-breadcrumb" aria-label="Breadcrumb">
            <span>Workspace</span>
            <span aria-hidden="true">/</span>
            <span className="profile-breadcrumb__current">My profile</span>
          </div>
          <h1 className="profile-page__title">Student Profile</h1>
          <p className="profile-page__subtitle">
            Keep your academic background, skills, and preferences up to date for personalized opportunity matches.
          </p>
        </div>
      </header>

      <div className="profile-layout">
        {/* Main Form */}
        <form className="profile-form" onSubmit={handleSubmit} noValidate>
          {saveSuccess && (
            <div className="profile-alert profile-alert--success" role="status">
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>
                Profile saved! Your dashboard recommendations will reflect these updates.
              </span>
            </div>
          )}

          {/* Basic & Academic Info */}
          <section className="profile-section">
            <div className="profile-section__header">
              <GraduationCap size={18} aria-hidden="true" />
              <h2 className="profile-section__title">Basic &amp; Academic Details</h2>
            </div>

            <div className="profile-grid">
              <div className="profile-field profile-field--full">
                <Input
                  id="profile-name"
                  label="Full Name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  placeholder="Enter your full name"
                  error={errors.name}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-degree" className="profile-label">
                  Degree Program
                </label>
                <select
                  id="profile-degree"
                  className="profile-select"
                  value={formData.degree}
                  onChange={(e) => handleFieldChange('degree', e.target.value)}
                >
                  <option value="">Select degree</option>
                  {AVAILABLE_DEGREES.map((degree) => (
                    <option key={degree} value={degree}>
                      {degree}
                    </option>
                  ))}
                </select>
              </div>

              <div className="profile-field">
                <label htmlFor="profile-year" className="profile-label">
                  Academic Year
                </label>
                <select
                  id="profile-year"
                  className="profile-select"
                  value={formData.academicYear}
                  onChange={(e) => handleFieldChange('academicYear', e.target.value)}
                >
                  <option value="">Select year</option>
                  {ACADEMIC_YEAR_OPTIONS.map((yr) => (
                    <option key={yr.value} value={yr.value}>
                      {yr.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Skills Tag Input */}
          <section className="profile-section">
            <div className="profile-section__header">
              <Sparkles size={18} aria-hidden="true" />
              <h2 className="profile-section__title">Skills</h2>
            </div>
            <p className="profile-section__hint">
              Add technical and soft skills. Matching skills accounts for 40% of your recommendation score.
            </p>

            {formData.skills.length > 0 && (
              <div className="profile-tags" aria-label="Selected skills">
                {formData.skills.map((skill) => (
                  <span key={skill} className="profile-tag">
                    <span>{skill}</span>
                    <button
                      type="button"
                      className="profile-tag__remove"
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Remove ${skill}`}
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="skill-input-wrapper">
              <div className="skill-input-box">
                <Search size={16} className="skill-input-box__icon" aria-hidden="true" />
                <input
                  ref={skillInputRef}
                  type="text"
                  className="skill-input-box__input"
                  value={skillQuery}
                  onChange={(e) => {
                    setSkillQuery(e.target.value);
                    setShowSkillSuggestions(true);
                  }}
                  onFocus={() => setShowSkillSuggestions(true)}
                  onBlur={() => {
                    setTimeout(() => setShowSkillSuggestions(false), 160);
                  }}
                  onKeyDown={handleSkillKeyDown}
                  placeholder="Type a skill (e.g., React, Python, Figma) and press Enter..."
                  aria-label="Add skill"
                />
                {skillQuery.trim() && (
                  <button
                    type="button"
                    className="skill-input-box__add"
                    onClick={() => handleAddSkill(skillQuery)}
                  >
                    <Plus size={14} aria-hidden="true" />
                    Add
                  </button>
                )}
              </div>

              {showSkillSuggestions && filteredSkillSuggestions.length > 0 && (
                <ul className="skill-suggestions" role="listbox" aria-label="Skill suggestions">
                  {filteredSkillSuggestions.map((suggestion) => (
                    <li key={suggestion}>
                      <button
                        type="button"
                        className="skill-suggestions__item"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleAddSkill(suggestion);
                        }}
                      >
                        <Plus size={14} aria-hidden="true" />
                        <span>{suggestion}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Interests Multi-Select */}
          <section className="profile-section">
            <div className="profile-section__header">
              <User size={18} aria-hidden="true" />
              <h2 className="profile-section__title">Areas of Interest</h2>
            </div>
            <p className="profile-section__hint">
              Select domains you want to explore ({formData.interests.length} selected).
            </p>

            {formData.interests.length > 0 && (
              <div className="profile-tags" aria-label="Selected interests">
                {formData.interests.map((interest) => (
                  <span key={interest} className="profile-tag profile-tag--accent">
                    <span>{interest}</span>
                    <button
                      type="button"
                      className="profile-tag__remove"
                      onClick={() => handleToggleInterest(interest)}
                      aria-label={`Remove ${interest}`}
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="interest-search">
              <Search size={15} className="interest-search__icon" aria-hidden="true" />
              <input
                type="text"
                className="interest-search__input"
                value={interestQuery}
                onChange={(e) => setInterestQuery(e.target.value)}
                placeholder="Filter available interests..."
                aria-label="Filter interests"
              />
            </div>

            <div className="interest-picker" role="group" aria-label="Available interests">
              {filteredInterestOptions.map((interest) => {
                const selected = formData.interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    className={`interest-chip ${selected ? 'interest-chip--selected' : ''}`}
                    onClick={() => handleToggleInterest(interest)}
                    aria-pressed={selected}
                  >
                    {selected ? (
                      <CheckCircle2 size={13} aria-hidden="true" />
                    ) : (
                      <Plus size={13} aria-hidden="true" />
                    )}
                    <span>{interest}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Preferences: Categories, Location, Work Mode */}
          <section className="profile-section">
            <div className="profile-section__header">
              <MapPin size={18} aria-hidden="true" />
              <h2 className="profile-section__title">Opportunity Preferences</h2>
            </div>

            <div className="profile-field">
              <span className="profile-label">Preferred Categories</span>
              <div className="category-checkboxes" role="group" aria-label="Preferred categories">
                {CATEGORY_OPTIONS.map((category) => {
                  const checked = formData.preferredCategories.includes(category);
                  return (
                    <label
                      key={category}
                      className={`category-check ${checked ? 'category-check--checked' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleCategory(category)}
                      />
                      <span>{category}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="profile-grid">
              <div className="profile-field">
                <Input
                  id="profile-location"
                  label="Preferred Location"
                  name="preferredLocation"
                  type="text"
                  value={formData.preferredLocation}
                  onChange={(e) => handleFieldChange('preferredLocation', e.target.value)}
                  placeholder="e.g., India, Bengaluru, Global"
                />
              </div>

              <div className="profile-field">
                <span className="profile-label">Preferred Work Mode</span>
                <div className="workmode-radios" role="radiogroup" aria-label="Preferred work mode">
                  {WORK_MODE_OPTIONS.map((mode) => {
                    const selected = formData.preferredWorkMode === mode.value;
                    return (
                      <label
                        key={mode.label}
                        className={`workmode-radio ${selected ? 'workmode-radio--selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="preferredWorkMode"
                          value={mode.value}
                          checked={selected}
                          onChange={(e) =>
                            handleFieldChange('preferredWorkMode', e.target.value)
                          }
                        />
                        <span>{mode.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          <div className="profile-actions">
            <Button type="submit" variant="primary" size="lg">
              Save Profile
            </Button>
          </div>
        </form>

        {/* Right Sidebar: Profile Summary + Completeness */}
        <aside className="profile-sidebar" aria-label="Profile summary">
          <div className="profile-summary-card">
            <div className="profile-summary-card__identity">
              <div className="profile-avatar" aria-hidden="true">
                {initials}
              </div>
              <div className="profile-summary-card__text">
                <h2 className="profile-summary-card__name">
                  {formData.name.trim() || 'Student'}
                </h2>
                <p className="profile-summary-card__email">{user?.email || ''}</p>
              </div>
            </div>

            <div className="profile-summary-card__meta">
              <div className="profile-summary-row">
                <span className="profile-summary-row__label">Program</span>
                <span className="profile-summary-row__value">
                  {formData.degree || 'Not set'} · {yearLabel}
                </span>
              </div>
              <div className="profile-summary-row">
                <span className="profile-summary-row__label">Location</span>
                <span className="profile-summary-row__value">
                  {formData.preferredLocation.trim() || 'Any location'}
                </span>
              </div>
              <div className="profile-summary-row">
                <span className="profile-summary-row__label">Work Mode</span>
                <span className="profile-summary-row__value">
                  {formData.preferredWorkMode || 'Flexible'}
                </span>
              </div>
            </div>

            {formData.preferredCategories.length > 0 && (
              <div className="profile-summary-card__badges">
                {formData.preferredCategories.map((cat) => (
                  <Badge key={cat} variant="default" size="sm">
                    {cat}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="completeness-card">
            <div className="completeness-card__header">
              <h3 className="completeness-card__title">Profile Completeness</h3>
              <span className="completeness-card__percent">
                {completeness.percentage}%
              </span>
            </div>

            <div
              className="completeness-bar"
              role="progressbar"
              aria-valuenow={completeness.percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Profile completeness"
            >
              <div
                className="completeness-bar__fill"
                style={{ width: `${completeness.percentage}%` }}
              />
            </div>

            <p className="completeness-card__caption">
              {completeness.completedCount} of {completeness.total} profile sections completed
            </p>

            <ul className="completeness-list">
              {completeness.checks.map((item) => (
                <li
                  key={item.label}
                  className={`completeness-item ${
                    item.done ? 'completeness-item--done' : ''
                  }`}
                >
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
