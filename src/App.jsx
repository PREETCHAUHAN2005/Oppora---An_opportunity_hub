import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { OpportunityProvider } from './context/OpportunityContext';
import { ToastProvider } from './components/common/Toast';
import PublicLayout from './components/layout/PublicLayout';
import WorkspaceLayout from './components/layout/WorkspaceLayout';

/* Lazy-loaded pages for better performance */
const Home = lazy(() => import('./pages/Home'));
const Explore = lazy(() => import('./pages/Explore'));
const OpportunityDetails = lazy(() => import('./pages/OpportunityDetails'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Saved = lazy(() => import('./pages/Saved'));
const Tracker = lazy(() => import('./pages/Tracker'));
const Calendar = lazy(() => import('./pages/Calendar'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const About = lazy(() => import('./pages/About'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-label="Loading page">
      <div className="page-loader__spinner" />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <OpportunityProvider>
          <ToastProvider>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public routes with navbar + footer */}
                <Route element={<PublicLayout />}>
                  <Route index element={<Home />} />
                  <Route path="explore" element={<Explore />} />
                  <Route path="opportunity/:id" element={<OpportunityDetails />} />
                  <Route path="about" element={<About />} />
                </Route>

                {/* Split-screen authentication routes */}
                <Route path="login" element={<Login />} />
                <Route path="signup" element={<Signup />} />

                {/* Workspace routes (require demo session) */}
                <Route element={<WorkspaceLayout />}>
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="saved" element={<Saved />} />
                  <Route path="tracker" element={<Tracker />} />
                  <Route path="calendar" element={<Calendar />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="settings" element={<Settings />} />
                </Route>

                {/* 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ToastProvider>
        </OpportunityProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
