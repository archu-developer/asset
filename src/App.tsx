import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from './store';
import LogIn from './pages/Login';
import Dashboard from './pages/Dashboard';
import Layout from './components/Layout';
import Assets from './pages/Assets/AssetsList';
import Branches from './pages/Branches/BranchList';
import Users from './pages/Users/UserList';
import Settings from './pages/Settings/SettingsPage';
import Procurement from './pages/Procurement/ProcurementPage';
import Movement from './pages/Movement/MovementPage';
import Compliance from './pages/Compliance/CompliancePage';
import FinancialHub from './pages/Financial/FinancialHub';
import Maintenance from './pages/Maintenance/MaintenancePage';
import LeasingHub from './pages/Leasing/LeasingHub';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LogIn />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="assets" element={<Assets />} />
        <Route path="procurement" element={<Procurement />} />
        <Route path="movement" element={<Movement />} />
        <Route path="compliance" element={<Compliance />} />
        <Route path="branches" element={<Branches />} />
        <Route path="users" element={<Users />} />
        <Route path="settings" element={<Settings />} />
        <Route path="financial" element={<FinancialHub />} />
        <Route path="maintenance" element={<Maintenance />} />
        <Route path="leasing" element={<LeasingHub />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
