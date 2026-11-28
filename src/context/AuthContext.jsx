import { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

const DEMO_EMAIL = 'student@example.com';
const DEMO_PASSWORD = 'OpporaDemo123!';
const USERS_KEY = 'oppora_users';
const SESSION_KEY = 'oppora_session';
const REMEMBER_KEY = 'oppora_remember';

/**
 * Get stored demo users from localStorage.
 */
function getStoredUsers() {
  try {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

function saveUsers(users) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Storage full
  }
}

function getSession() {
  try {
    const session = sessionStorage.getItem(SESSION_KEY);
    if (session) return JSON.parse(session);

    const remembered = localStorage.getItem(REMEMBER_KEY);
    if (remembered) return JSON.parse(remembered);

    return null;
  } catch {
    return null;
  }
}

function saveSession(user, remember) {
  try {
    const sessionData = {
      email: user.email,
      name: user.name,
      loggedInAt: new Date().toISOString()
    };
    if (remember) {
      localStorage.setItem(REMEMBER_KEY, JSON.stringify(sessionData));
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
      localStorage.removeItem(REMEMBER_KEY);
    }
  } catch {
    // Storage unavailable
  }
}

function clearSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(REMEMBER_KEY);
  } catch {
    // ignore
  }
}

/**
 * Initialize demo user in the users store if not present.
 */
function ensureDemoUser() {
  const users = getStoredUsers();
  if (!users[DEMO_EMAIL]) {
    users[DEMO_EMAIL] = {
      name: 'Demo Student',
      email: DEMO_EMAIL,
      degree: 'B.Tech',
      academicYear: '3',
      skills: ['JavaScript', 'React', 'HTML', 'CSS', 'Git'],
      interests: ['Web Development', 'Open Source', 'Frontend Development'],
      preferredCategories: ['Internship', 'Hackathon', 'Open Source'],
      preferredLocation: 'India',
      preferredWorkMode: 'Remote',
      createdAt: new Date().toISOString()
    };
    saveUsers(users);
  }
  return users;
}

function initializeUserFromStorage() {
  const users = ensureDemoUser();
  const session = getSession();
  if (session?.email && users[session.email]) {
    return users[session.email];
  }
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(initializeUserFromStorage);
  const loading = false;

  const login = useCallback((email, password, remember = false) => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = ensureDemoUser();
    const userData = users[normalizedEmail];

    if (!userData) {
      return { success: false, error: 'No account found with this email. Please sign up first.' };
    }

    if (password !== DEMO_PASSWORD) {
      return { success: false, error: `Incorrect demo password. Use: ${DEMO_PASSWORD}` };
    }

    setUser(userData);
    saveSession(userData, remember);
    return { success: true };
  }, []);

  const loginWithDemo = useCallback(() => {
    const users = ensureDemoUser();
    const userData = users[DEMO_EMAIL];
    setUser(userData);
    saveSession(userData, false);
    return { success: true };
  }, []);

  const signup = useCallback((userData) => {
    const normalizedEmail = userData.email.trim().toLowerCase();
    const users = ensureDemoUser();

    if (users[normalizedEmail]) {
      return { success: false, error: 'An account with this email already exists. Please log in.' };
    }

    if (userData.password !== DEMO_PASSWORD) {
      return { success: false, error: `Demo password must be: ${DEMO_PASSWORD}` };
    }

    const newUser = {
      name: userData.name.trim(),
      email: normalizedEmail,
      degree: userData.degree || '',
      academicYear: userData.academicYear || '',
      skills: [],
      interests: Array.isArray(userData.interests) ? userData.interests : [],
      preferredCategories: [],
      preferredLocation: '',
      preferredWorkMode: '',
      createdAt: new Date().toISOString()
    };

    users[normalizedEmail] = newUser;
    saveUsers(users);
    setUser(newUser);
    saveSession(newUser, false);
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    clearSession();
  }, []);

  const updateProfile = useCallback((updates) => {
    if (!user) return;
    const users = getStoredUsers();
    const updatedUser = { ...users[user.email], ...updates };
    users[user.email] = updatedUser;
    saveUsers(users);
    setUser(updatedUser);

    const session = getSession();
    if (session) {
      let isRemembered = false;
      try {
        isRemembered = !!localStorage.getItem(REMEMBER_KEY);
      } catch {
        isRemembered = false;
      }
      saveSession(updatedUser, isRemembered);
    }
  }, [user]);

  const resetWorkspaceData = useCallback(() => {
    if (!user) return;
    const prefix = `oppora_${user.email}_`;
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(prefix)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
    } catch {
      // ignore
    }
  }, [user]);

  const value = {
    user,
    loading,
    login,
    loginWithDemo,
    signup,
    logout,
    updateProfile,
    resetWorkspaceData,
    isAuthenticated: !!user,
    demoEmail: DEMO_EMAIL,
    demoPassword: DEMO_PASSWORD
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
