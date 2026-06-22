import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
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
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        
        {/* Dashboard Routes */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          
          {/* Other routes */}
          <Route path="copilot" element={<Copilot />} />
          <Route path="documents" element={<Documents />} />
          <Route path="graph" element={<KnowledgeGraph />} />
          <Route path="rca" element={<RcaAgent />} />
          <Route path="compliance" element={<ComplianceCenter />} />
          <Route path="assets" element={<AssetIntelligence />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        
        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
