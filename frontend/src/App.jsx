// App.jsx - Defines all the routes for the application
// React Router is used to navigate between pages

import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import HabitsPage from './pages/HabitsPage';
import AddHabitPage from './pages/AddHabitPage';
import EditHabitPage from './pages/EditHabitPage';
import ArchivedHabitsPage from './pages/ArchivedHabitsPage';
import HabitHistoryPage from './pages/HabitHistoryPage';

import './App.css';

function App() {
  return (
    // AuthProvider gives all pages access to login state
    <AuthProvider>
      <Routes>
        {/* Public routes - anyone can visit these */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected routes - only logged-in users can visit */}
        {/* ProtectedRoute redirects to /login if not authenticated */}
        <Route
          path="/dashboard"
          element={<ProtectedRoute><DashboardPage /></ProtectedRoute>}
        />
        <Route
          path="/habits"
          element={<ProtectedRoute><HabitsPage /></ProtectedRoute>}
        />
        <Route
          path="/habits/new"
          element={<ProtectedRoute><AddHabitPage /></ProtectedRoute>}
        />
        <Route
          path="/habits/:id/edit"
          element={<ProtectedRoute><EditHabitPage /></ProtectedRoute>}
        />
        <Route
          path="/habits/:id/history"
          element={<ProtectedRoute><HabitHistoryPage /></ProtectedRoute>}
        />
        <Route
          path="/archived"
          element={<ProtectedRoute><ArchivedHabitsPage /></ProtectedRoute>}
        />

        {/* Default redirect - visiting "/" goes to dashboard (or login if not authenticated) */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Catch-all 404 */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
