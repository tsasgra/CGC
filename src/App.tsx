import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { RoadmapPage } from './pages/roadmap/RoadmapPage';
import { CoursesPage } from './pages/courses/CoursesPage';
import { LearnPage } from './pages/learn/LearnPage';
import { PracticePage } from './pages/practice/PracticePage';
import { OnboardingPage } from './pages/onboarding/OnboardingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/roadmap" element={<RoadmapPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/learn/:courseId/:topicId" element={<LearnPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
