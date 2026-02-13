import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from './store';
import LogIn from './pages/Login';
import Dashboard from './pages/Dashboard';
import Layout from './components/Layout';
import Inventory from './pages/Inventory/InventoryCatalog';
import Branches from './pages/Branches/BranchList';
import CreateOrganization from './pages/Branches/CreateOrganization';
import BranchDetails from './pages/Branches/BranchDetails';
import Users from './pages/Users/UserList';
import Settings from './pages/Settings/SettingsPage';
import Procurement from './pages/Procurement/ProcurementPage';
import CreateRequisitionPage from './pages/Procurement/CreateRequisitionPage';
import ReceiveProcurementPage from './pages/Procurement/ReceiveProcurementPage';
import Movement from './pages/Movement/MovementPage';
import Compliance from './pages/Compliance/CompliancePage';
import FinancialHub from './pages/Financial/FinancialHub';
import ServiceJobs from './pages/SalesService/ServiceJobsPage';
import SalesHub from './pages/SalesService/SalesHub';
import NewInvoicePage from './pages/SalesService/NewInvoicePage';
import InvoiceDetailsPage from './pages/SalesService/InvoiceDetailsPage';
import IntakeJobPage from './pages/SalesService/IntakeJobPage';
import DefinePartPage from './pages/Inventory/DefinePartPage';
import EditPartPage from './pages/Inventory/EditPartPage';
import PartDetailsPage from './pages/Inventory/PartDetailsPage';
import AssetRegistry from './pages/Inventory/AssetRegistry';
import AssetDetailsPage from './pages/Inventory/AssetDetailsPage';
import TransferAssetsPage from './pages/Inventory/TransferAssetsPage';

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
        <Route path="inventory/assets" element={<AssetRegistry />} />
        <Route path="inventory/assets/transfer" element={<TransferAssetsPage />} />
        <Route path="inventory/assets/:id" element={<AssetDetailsPage />} />
        <Route path="inventory/view/:id" element={<PartDetailsPage />} />
        <Route path="inventory/define" element={<DefinePartPage />} />
        <Route path="inventory/edit/:id" element={<EditPartPage />} />
        <Route path="procurement" element={<Procurement />} />
        <Route path="procurement/new" element={<CreateRequisitionPage />} />
        <Route path="procurement/receive/:id" element={<ReceiveProcurementPage />} />
        <Route path="movement" element={<Movement />} />
        <Route path="compliance" element={<Compliance />} />
        <Route path="branches" element={<Branches />} />
        <Route path="branches/create" element={<CreateOrganization />} />
        <Route path="branches/view/:id" element={<BranchDetails />} />
        <Route path="branches/edit/:id" element={<CreateOrganization />} />
        <Route path="users" element={<Users />} />
        <Route path="settings" element={<Settings />} />
        <Route path="financial" element={<FinancialHub />} />
        <Route path="service-jobs" element={<ServiceJobs />} />
        <Route path="service-jobs/intake" element={<IntakeJobPage />} />
        <Route path="sales" element={<SalesHub />} />
        <Route path="sales/new-invoice" element={<NewInvoicePage />} />
        <Route path="sales/view/:id" element={<InvoiceDetailsPage />} />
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
