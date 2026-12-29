import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { LearningPage } from './pages/LearningPage';
import { LiveTranslatorPage } from './pages/LiveTranslatorPage';
import { ProfilePage } from './pages/ProfilePage';
import { TranslationHistoryPage } from './pages/TranslationHistoryPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/translator" element={<LiveTranslatorPage />} />
        <Route path="/history" element={<TranslationHistoryPage />} />
        <Route path="/learn" element={<LearningPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
