import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import InterviewSetup from './pages/InterviewSetup';
import InterviewSession from './pages/InterviewSession';
import InterviewFeedback from './pages/InterviewFeedback';
import History from './pages/History';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import Leaderboard from './pages/Leaderboard';
import Pricing from './pages/Pricing';
import Admin from './pages/Admin';

const AppContent = () => {
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // App Layout for Authenticated Users
  const AuthenticatedLayout = ({ children }) => {
    return (
      <div className="flex min-h-screen bg-slate-50 dark:bg-dark-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
          <Navbar onMenuClick={() => setSidebarOpen(true)} />
          <main className="flex-grow p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {children}
          </main>
          <Footer />
        </div>
      </div>
    );
  };

  // General Layout (for Landing, Auth pages)
  const GeneralLayout = ({ children }) => {
    return (
      <div className="flex flex-col min-h-screen bg-[#f9fafb] dark:bg-[#0b0f19] text-slate-800 dark:text-slate-100 transition-colors duration-200">
        <Navbar onMenuClick={() => {}} />
        <main className="flex-grow">
          {children}
        </main>
        <Footer />
      </div>
    );
  };

  if (loading) {
    return null; // Let the ProtectedRoute/App load spinner handle it
  }

  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<GeneralLayout><Landing /></GeneralLayout>} />
      <Route path="/login" element={<GeneralLayout><Login /></GeneralLayout>} />
      <Route path="/signup" element={<GeneralLayout><Signup /></GeneralLayout>} />
      <Route path="/forgot-password" element={<GeneralLayout><ForgotPassword /></GeneralLayout>} />
      <Route path="/reset-password" element={<GeneralLayout><ResetPassword /></GeneralLayout>} />

      {/* Protected Member Pages */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <Dashboard />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/interview/setup"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <InterviewSetup />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/interview/session/:id"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <InterviewSession />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/interview/feedback/:id"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <InterviewFeedback />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/history"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <History />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/resume-analyzer"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <ResumeAnalyzer />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/leaderboard"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <Leaderboard />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/pricing"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <Pricing />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin Protected Pages */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <AuthenticatedLayout>
                <Admin />
              </AuthenticatedLayout>
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      {/* Catch All Redirect */}
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/"} replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
