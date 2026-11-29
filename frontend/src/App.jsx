import { Route, Routes } from 'react-router';
import Layout from './components/Layout/Layout';
import RequireAuth from './auth/RequireAuth';
import HomePage from './pages/HomePage';
import TrainingPage from './pages/training/TrainingPage';
import RankedPage from './pages/ranked/RankedPage';
import RankedGamePage from './pages/ranked/RankedGamePage';
import LeaderboardPage from './pages/LeaderboardPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="training" element={<TrainingPage />} />
        <Route path="ranked" element={<RankedPage />} />
        <Route path="ranked/games/:gameId" element={<RequireAuth><RankedGamePage /></RequireAuth>} />
        <Route path="leaderboard" element={<LeaderboardPage />} />
        <Route path="profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
