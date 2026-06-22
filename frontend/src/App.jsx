import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Copilot from './pages/Copilot';
import Documents from './pages/Documents';
import RcaAgent from './pages/RcaAgent';
import ComplianceCenter from './pages/ComplianceCenter';
import KnowledgeGraph from './pages/KnowledgeGraph';
import AssetIntelligence from './pages/AssetIntelligence';
import Settings from './pages/Settings';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="copilot" element={<Copilot />} />
            <Route path="documents" element={<Documents />} />
            <Route path="graph" element={<KnowledgeGraph />} />
            <Route path="rca" element={<RcaAgent />} />
            <Route path="compliance" element={<ComplianceCenter />} />
            <Route path="assets" element={<AssetIntelligence />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
