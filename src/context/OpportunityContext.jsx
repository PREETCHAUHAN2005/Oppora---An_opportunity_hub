import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import opportunitiesData from '../data/opportunities.json';
import { initializeDeadlines } from '../utils/dateUtils';
import { useAuth } from './AuthContext';

const OpportunityContext = createContext(null);

function getUserKey(email, key) {
  return `oppora_${email}_${key}`;
}

function getStorageData(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function setStorageData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full
  }
}

function loadUserSaved(email) {
  if (!email) return [];
  return getStorageData(getUserKey(email, 'saved'), []);
}

function loadUserApplications(email) {
  if (!email) return [];
  return getStorageData(getUserKey(email, 'applications'), []);
}

export function OpportunityProvider({ children }) {
  const { user, isAuthenticated, resetWorkspaceData } = useAuth();
  const userEmail = isAuthenticated && user?.email ? user.email : null;

  const [deadlines] = useState(() => initializeDeadlines(opportunitiesData));
  const [workspaceData, setWorkspaceData] = useState(() => ({
    email: userEmail,
    savedIds: loadUserSaved(userEmail),
    applications: loadUserApplications(userEmail)
  }));

  // Derive active user data cleanly when user switches without cascading effect renders
  const savedIds = useMemo(() => {
    if (!userEmail) return [];
    if (workspaceData.email === userEmail) return workspaceData.savedIds;
    return loadUserSaved(userEmail);
  }, [userEmail, workspaceData]);

  const applications = useMemo(() => {
    if (!userEmail) return [];
    if (workspaceData.email === userEmail) return workspaceData.applications;
    return loadUserApplications(userEmail);
  }, [userEmail, workspaceData]);

  // ── Bookmark operations ──
  const toggleSaved = useCallback((oppId) => {
    if (!userEmail) return;
    setWorkspaceData(prev => {
      const currentSaved = prev.email === userEmail ? prev.savedIds : loadUserSaved(userEmail);
      const currentApps = prev.email === userEmail ? prev.applications : loadUserApplications(userEmail);
      const updated = currentSaved.includes(oppId)
        ? currentSaved.filter(id => id !== oppId)
        : [...currentSaved, oppId];
      setStorageData(getUserKey(userEmail, 'saved'), updated);
      return { email: userEmail, savedIds: updated, applications: currentApps };
    });
  }, [userEmail]);

  const isSaved = useCallback((oppId) => {
    return savedIds.includes(oppId);
  }, [savedIds]);

  // ── Application tracker operations ──
  const addApplication = useCallback((oppId, stage = 'Saved') => {
    if (!userEmail) return false;
    let added = false;
    setWorkspaceData(prev => {
      const currentSaved = prev.email === userEmail ? prev.savedIds : loadUserSaved(userEmail);
      const currentApps = prev.email === userEmail ? prev.applications : loadUserApplications(userEmail);
      if (currentApps.some(app => app.oppId === oppId)) {
        return { email: userEmail, savedIds: currentSaved, applications: currentApps };
      }
      added = true;
      const newApp = {
        id: `app-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        oppId,
        stage,
        notes: '',
        history: [{ stage, date: new Date().toISOString(), action: `Added to ${stage}` }],
        createdAt: new Date().toISOString()
      };
      const updated = [...currentApps, newApp];
      setStorageData(getUserKey(userEmail, 'applications'), updated);
      return { email: userEmail, savedIds: currentSaved, applications: updated };
    });
    return added;
  }, [userEmail]);

  const moveApplication = useCallback((appId, newStage) => {
    if (!userEmail) return;
    setWorkspaceData(prev => {
      const currentSaved = prev.email === userEmail ? prev.savedIds : loadUserSaved(userEmail);
      const currentApps = prev.email === userEmail ? prev.applications : loadUserApplications(userEmail);
      const updated = currentApps.map(app => {
        if (app.id === appId && app.stage !== newStage) {
          return {
            ...app,
            stage: newStage,
            history: [
              ...(app.history || []),
              {
                stage: newStage,
                date: new Date().toISOString(),
                action: `Moved to ${newStage}`
              }
            ]
          };
        }
        return app;
      });
      setStorageData(getUserKey(userEmail, 'applications'), updated);
      return { email: userEmail, savedIds: currentSaved, applications: updated };
    });
  }, [userEmail]);

  const updateApplicationNotes = useCallback((appId, notes) => {
    if (!userEmail) return;
    setWorkspaceData(prev => {
      const currentSaved = prev.email === userEmail ? prev.savedIds : loadUserSaved(userEmail);
      const currentApps = prev.email === userEmail ? prev.applications : loadUserApplications(userEmail);
      const updated = currentApps.map(app =>
        app.id === appId ? { ...app, notes } : app
      );
      setStorageData(getUserKey(userEmail, 'applications'), updated);
      return { email: userEmail, savedIds: currentSaved, applications: updated };
    });
  }, [userEmail]);

  const removeApplication = useCallback((appId) => {
    if (!userEmail) return;
    setWorkspaceData(prev => {
      const currentSaved = prev.email === userEmail ? prev.savedIds : loadUserSaved(userEmail);
      const currentApps = prev.email === userEmail ? prev.applications : loadUserApplications(userEmail);
      const updated = currentApps.filter(app => app.id !== appId);
      setStorageData(getUserKey(userEmail, 'applications'), updated);
      return { email: userEmail, savedIds: currentSaved, applications: updated };
    });
  }, [userEmail]);

  const clearWorkspace = useCallback(() => {
    resetWorkspaceData();
    if (userEmail) {
      setWorkspaceData({ email: userEmail, savedIds: [], applications: [] });
    }
  }, [resetWorkspaceData, userEmail]);

  const loadSampleWorkspace = useCallback(() => {
    if (!userEmail) return;
    const now = Date.now();
    const sampleSaved = ['opp-001', 'opp-002', 'opp-003', 'opp-004', 'opp-005', 'opp-007'];
    const sampleApps = [
      {
        id: `app-sample-1`,
        oppId: 'opp-002',
        stage: 'Saved',
        notes: 'Draft 500-word essay and collect faculty recommendation.',
        history: [{ stage: 'Saved', date: new Date(now - 5 * 86400000).toISOString(), action: 'Added to Saved (Sample)' }],
        createdAt: new Date(now - 5 * 86400000).toISOString()
      },
      {
        id: `app-sample-2`,
        oppId: 'opp-004',
        stage: 'Saved',
        notes: 'Shortlist 2 beginner-friendly repositories before proposal deadline.',
        history: [{ stage: 'Saved', date: new Date(now - 4 * 86400000).toISOString(), action: 'Added to Saved (Sample)' }],
        createdAt: new Date(now - 4 * 86400000).toISOString()
      },
      {
        id: `app-sample-3`,
        oppId: 'opp-046',
        stage: 'Applied',
        notes: 'Submitted CV and portfolio repository links.',
        history: [
          { stage: 'Saved', date: new Date(now - 6 * 86400000).toISOString(), action: 'Added to Saved (Sample)' },
          { stage: 'Applied', date: new Date(now - 3 * 86400000).toISOString(), action: 'Moved to Applied' }
        ],
        createdAt: new Date(now - 6 * 86400000).toISOString()
      },
      {
        id: `app-sample-4`,
        oppId: 'opp-001',
        stage: 'Applied',
        notes: 'Updated React projects on resume prior to applying.',
        history: [
          { stage: 'Saved', date: new Date(now - 4 * 86400000).toISOString(), action: 'Added to Saved (Sample)' },
          { stage: 'Applied', date: new Date(now - 2 * 86400000).toISOString(), action: 'Moved to Applied' }
        ],
        createdAt: new Date(now - 4 * 86400000).toISOString()
      },
      {
        id: `app-sample-5`,
        oppId: 'opp-003',
        stage: 'Shortlisted',
        notes: 'Team finalized — prepare problem pitch slides.',
        history: [
          { stage: 'Applied', date: new Date(now - 7 * 86400000).toISOString(), action: 'Added to Applied (Sample)' },
          { stage: 'Shortlisted', date: new Date(now - 1 * 86400000).toISOString(), action: 'Moved to Shortlisted' }
        ],
        createdAt: new Date(now - 7 * 86400000).toISOString()
      },
      {
        id: `app-sample-6`,
        oppId: 'opp-005',
        stage: 'Selected',
        notes: 'Completed onboarding documentation.',
        history: [
          { stage: 'Applied', date: new Date(now - 10 * 86400000).toISOString(), action: 'Added to Applied (Sample)' },
          { stage: 'Shortlisted', date: new Date(now - 5 * 86400000).toISOString(), action: 'Moved to Shortlisted' },
          { stage: 'Selected', date: new Date(now - 3600000).toISOString(), action: 'Moved to Selected' }
        ],
        createdAt: new Date(now - 10 * 86400000).toISOString()
      }
    ];

    setStorageData(getUserKey(userEmail, 'saved'), sampleSaved);
    setStorageData(getUserKey(userEmail, 'applications'), sampleApps);
    setWorkspaceData({
      email: userEmail,
      savedIds: sampleSaved,
      applications: sampleApps
    });
  }, [userEmail]);

  const getApplication = useCallback((oppId) => {
    return applications.find(app => app.oppId === oppId) || null;
  }, [applications]);

  const isTracked = useCallback((oppId) => {
    return applications.some(app => app.oppId === oppId);
  }, [applications]);

  const stats = useMemo(() => {
    const stages = { Saved: 0, Applied: 0, Shortlisted: 0, Selected: 0, Rejected: 0 };
    applications.forEach(app => {
      if (stages[app.stage] !== undefined) stages[app.stage]++;
    });
    return {
      ...stages,
      total: applications.length,
      savedCount: savedIds.length
    };
  }, [applications, savedIds]);

  const getOpportunity = useCallback((id) => {
    return opportunitiesData.find(opp => opp.id === id) || null;
  }, []);

  const value = {
    opportunities: opportunitiesData,
    deadlines,
    savedIds,
    applications,
    stats,
    toggleSaved,
    isSaved,
    addApplication,
    moveApplication,
    updateApplicationNotes,
    removeApplication,
    clearWorkspace,
    loadSampleWorkspace,
    getApplication,
    isTracked,
    getOpportunity
  };

  return (
    <OpportunityContext.Provider value={value}>
      {children}
    </OpportunityContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useOpportunities() {
  const context = useContext(OpportunityContext);
  if (!context) {
    throw new Error('useOpportunities must be used within an OpportunityProvider');
  }
  return context;
}
