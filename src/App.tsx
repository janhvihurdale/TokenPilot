
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Home from './pages/Home';
import CostAnalyzer from './pages/CostAnalyzer';
import ModelComparison from './pages/ModelComparison';
import UsageHistory from './pages/UsageHistory';
import Dashboard from './pages/Dashboard';
import LeadCapture from './pages/LeadCapture';
import AppLayout from './components/AppLayout';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Home keeps its existing landing-page navbar */}
        <Route path="/" element={<Home />} />

        {/* All application pages share one navigation bar */}
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/analyzer" element={<CostAnalyzer />} />
          <Route path="/comparison" element={<ModelComparison />} />
          <Route path="/history" element={<UsageHistory />} />
          <Route path="/request-demo" element={<LeadCapture />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;