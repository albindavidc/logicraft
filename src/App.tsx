import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import HomePage from './pages/HomePage';
import ProblemsPage from './pages/ProblemsPage';
import ProblemDetailPage from './pages/ProblemDetailPage';
import TopicsPage from './pages/TopicsPage';
import FormulasPage from './pages/FormulasPage';
import DashboardPage from './pages/DashboardPage';
import LeaderboardPage from './pages/LeaderboardPage';
import ProfilePage from './pages/ProfilePage';
import { Toaster } from 'react-hot-toast';
import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, syncUserProgressToCloud } from './lib/firebase';
import { useUserStore } from './store/useUserStore';
import { getActiveUsername } from './utils/streak';

function ProfileRedirect() {
  const authUser = useUserStore((s) => s.authUser);
  const storedUsername = useUserStore((s) => s.username);
  const activeUsername = getActiveUsername(authUser, storedUsername);

  if (authUser && activeUsername) {
    return <Navigate to={`/${activeUsername}`} replace />;
  }

  return <ProfilePage requireAuth />;
}

export default function App() {
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      useUserStore.setState({ authUser: user || null });
      if (user) {
        // Hydrate profile and progress from the active Firestore database
        syncUserProgressToCloud({ mode: 'hydrate' }).catch((err) => {
          console.error('Cloud sync failed:', err);
        });
      } else {
        // Clear cached progress and handle so signed-out visitors never inherit another user's data
        useUserStore.getState().resetProgress(false);
      }
      setIsAuthReady(true);
    });
    
    return unsubscribe;
  }, []);

  if (!isAuthReady) return null;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="problems" element={<ProblemsPage />} />
          <Route path="problems/:id" element={<ProblemDetailPage />} />
          <Route path="topics" element={<TopicsPage />} />
          <Route path="formulas" element={<FormulasPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="leaderboard" element={<LeaderboardPage />} />
          <Route path="profile" element={<ProfileRedirect />} />
          <Route path=":username" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <Toaster 
        position="bottom-right" 
        toastOptions={{
          style: {
            background: '#1A1F2E',
            color: '#F1F5F9',
            border: '1px solid rgba(255,255,255,0.06)'
          }
        }}
      />
    </BrowserRouter>
  );
}
