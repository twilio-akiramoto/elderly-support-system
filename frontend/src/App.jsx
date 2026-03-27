import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './features/auth/pages/LoginPage';
import SignupPage from './features/auth/pages/SignupPage';
import PhoneVerificationPage from './features/auth/pages/PhoneVerificationPage';
import SmsOptInPage from './features/auth/pages/SmsOptInPage';
import DashboardPage from './features/dashboard/DashboardPage';
import FamiliesListPage from './features/families/pages/FamiliesListPage';
import FamilyDetailsPage from './features/families/pages/FamilyDetailsPage';
import AlertsDashboardPage from './features/alerts/pages/AlertsDashboardPage';
import TriggerAlertPage from './features/alerts/pages/TriggerAlertPage';
import VisitsPage from './features/visits/pages/VisitsPage';
import VisitDetailsPage from './features/visits/pages/VisitDetailsPage';
import EventsPage from './features/events/pages/EventsPage';
import EventDetailsPage from './features/events/pages/EventDetailsPage';
import ProfilePage from './features/profile/ProfilePage';
import SettingsPage from './features/settings/SettingsPage';
import ProtectedRoute from './shared/components/ProtectedRoute';
import AppLayout from './shared/components/Layout/AppLayout';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Protected routes with layout */}
        <Route element={<ProtectedRoute />}>
          <Route path="/verify-phone" element={<PhoneVerificationPage />} />
          <Route path="/opt-in" element={<SmsOptInPage />} />

          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/families" element={<FamiliesListPage />} />
            <Route path="/families/:familyId" element={<FamilyDetailsPage />} />
            <Route path="/alerts" element={<AlertsDashboardPage />} />
            <Route path="/alerts/trigger" element={<TriggerAlertPage />} />
            <Route path="/visits" element={<VisitsPage />} />
            <Route path="/visits/:visitId" element={<VisitDetailsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:eventId" element={<EventDetailsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            {/* More routes will be added here */}
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
