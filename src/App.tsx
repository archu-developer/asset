import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from './store';
import LogIn from './pages/Login';
import Dashboard from './pages/Dashboard';
import Layout from './components/Layout';
import Inventory from './pages/Inventory/InventoryCatalog';
import Branches from './pages/Branches/BranchList';
import CreateOrganization from './pages/Branches/CreateOrganization';
import Users from './pages/Users/UserList';
import Settings from './pages/Settings/SettingsPage';
import Procurement from './pages/Procurement/ProcurementPage';
import Movement from './pages/Movement/MovementPage';
import Compliance from './pages/Compliance/CompliancePage';
import FinancialHub from './pages/Financial/FinancialHub';
import ServiceJobs from './pages/SalesService/ServiceJobsPage';
import SalesHub from './pages/SalesService/SalesHub';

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
        <Route path="inventory" element={<Inventory />} />
        <Route path="procurement" element={<Procurement />} />
        <Route path="movement" element={<Movement />} />
        <Route path="compliance" element={<Compliance />} />
        <Route path="branches" element={<Branches />} />
        <Route path="branches/create" element={<CreateOrganization />} />
        <Route path="users" element={<Users />} />
        <Route path="settings" element={<Settings />} />
        <Route path="financial" element={<FinancialHub />} />
        <Route path="service-jobs" element={<ServiceJobs />} />
        <Route path="sales" element={<SalesHub />} />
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
