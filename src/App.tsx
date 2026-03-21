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
import Procurement from './pages/Procurement/ProcurementPage';
import CreateRequisitionPage from './pages/Procurement/CreateRequisitionPage';
import ReceiveProcurementPage from './pages/Procurement/ReceiveProcurementPage';
import DefinePartPage from './pages/Inventory/DefinePartPage';
import EditPartPage from './pages/Inventory/EditPartPage';
import PartDetailsPage from './pages/Inventory/PartDetailsPage';
import EditAssetPage from './pages/Inventory/EditAssetPage';
import ChangePassword from './pages/ChangePassword';
import AdminGuard from './components/guards/AdminGuard';
import BranchGuard from './components/guards/BranchGuard';
import UserManagement from './pages/Admin/UserManagement';
import CreateUser from './pages/Admin/CreateUser';
import RequestReview from './pages/Admin/RequestReview';
import RequestReviewDetail from './pages/Admin/RequestReviewDetail';
import CreateTransfer from './pages/Admin/CreateTransfer';
import TransferDashboard from './pages/Admin/TransferDashboard';
import BranchStock from './pages/Branch/BranchStock';
import BranchRequests from './pages/Branch/BranchRequests';
import CreateRequest from './pages/Branch/CreateRequest';
import RequestDetail from './pages/Branch/RequestDetail';
import BranchTransfers from './pages/Branch/BranchTransfers';
import BranchHistory from './pages/Branch/BranchHistory';
import BranchServiceIntakes from './pages/Branch/BranchServiceIntakes';
import CreateServiceIntake from './pages/Branch/CreateServiceIntake';
import BranchAssetDetails from './pages/Branch/BranchAssetDetails';
import ServiceIntakeReview from './pages/Admin/ServiceIntakeReview';
import ServiceIntakeDetail from './pages/Admin/ServiceIntakeDetail';
import EditUser from './pages/Admin/EditUser';

// Insurance Extensions
import InsuranceExtensionRequests from './pages/Branch/InsuranceExtensionRequests';
import InsuranceExtensionDetail from './pages/Branch/InsuranceExtensionDetail';
import AdminInsuranceExtensions from './pages/Admin/AdminInsuranceExtensions';
import AdminInsuranceExtensionDetail from './pages/Admin/AdminInsuranceExtensionDetail';

// Vendor Management
import VendorList from './pages/Vendors/VendorList';
import CreateVendor from './pages/Vendors/CreateVendor';
import VendorContracts from './pages/Vendors/VendorContracts';
import VendorContractDetail from './pages/Vendors/VendorContractDetail';
import CreateVendorContract from './pages/Vendors/CreateVendorContract';
import EditVendorContract from './pages/Vendors/EditVendorContract';
import VendorAssets from './pages/Vendors/VendorAssets';
import VendorContractPaymentHistory from './pages/Vendors/VendorContractPaymentHistory';

// Asset Procurement
import AssetProcurementList from './pages/Procurement2/AssetProcurementList';
import CreateAssetProcurement from './pages/Procurement2/CreateAssetProcurement';
import InvoicePrint from './pages/Procurement2/InvoicePrint';
import ProcurementDetail from './pages/Procurement2/ProcurementDetail';

// Maintenance
import AMCList from './pages/Maintenance/AMCList';
import CreateAMC from './pages/Maintenance/CreateAMC';
import AMCDetail from './pages/Maintenance/AMCDetail';
import EditAMC from './pages/Maintenance/EditAMC';
import AmcPaymentHistory from './pages/Maintenance/AmcPaymentHistory';
import MaintenanceBillingPage from './pages/Maintenance/MaintenanceBillingPage';
import MaintenanceSchedules from './pages/Maintenance/MaintenanceSchedules';
import CreateMaintenanceSchedule from './pages/Maintenance/CreateMaintenanceSchedule';
import CompleteMaintenancePage from './pages/Maintenance/CompleteMaintenancePage';
import MaintenanceHistory from './pages/Maintenance/MaintenanceHistory';
import MaintenanceHistoryDetail from './pages/Maintenance/MaintenanceHistoryDetail';
import MaintenanceReport from './pages/Maintenance/MaintenanceReport';

// Depreciation
import DepreciationList from './pages/Depreciation/DepreciationList';
import CreateDepreciation from './pages/Depreciation/CreateDepreciation';
import DepreciationDetail from './pages/Depreciation/DepreciationDetail';

// Audit
import AuditList from './pages/Audit/AuditList';
import CreateAuditRecord from './pages/Audit/CreateAuditRecord';
import AuditDetail from './pages/Audit/AuditDetail';

// Lifecycle Management
import AssetUnitsPage from './pages/Lifecycle/AssetUnitsPage';
import AssetUnitDetail from './pages/Lifecycle/AssetUnitDetail';
import ReplacedAssetsPage from './pages/Lifecycle/ReplacedAssetsPage';
import RentalManagement from './pages/Lifecycle/RentalManagement';
import CreateRental from './pages/Lifecycle/CreateRental';
import ReturnRental from './pages/Lifecycle/ReturnRental';
import BranchRequestReturn from './pages/Lifecycle/BranchRequestReturn';
import EmiManagement from './pages/Lifecycle/EmiManagement';
import CreateEmiSchedule from './pages/Lifecycle/CreateEmiSchedule';
import ApplyPenalty from './pages/Lifecycle/ApplyPenalty';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  if (!isAuthenticated) return <Navigate to="/login" />;
  return <>{children}</>;
};

const HomeRedirect = () => {
  return <Dashboard />;
};

import { ToastProvider } from './context/ToastContext';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LogIn />} />
      <Route path="/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<HomeRedirect />} />

        {/* Inventory */}
        <Route path="inventory" element={<AdminGuard><Inventory /></AdminGuard>} />
        <Route path="inventory/view/:id" element={<AdminGuard><PartDetailsPage /></AdminGuard>} />
        <Route path="inventory/define" element={<AdminGuard><DefinePartPage /></AdminGuard>} />
        <Route path="inventory/edit/:id" element={<AdminGuard><EditPartPage /></AdminGuard>} />
        <Route path="inventory/asset/edit/:assetId" element={<AdminGuard><EditAssetPage /></AdminGuard>} />

        {/* Procurement */}
        <Route path="procurement" element={<AdminGuard><Procurement /></AdminGuard>} />
        <Route path="procurement/new" element={<AdminGuard><CreateRequisitionPage /></AdminGuard>} />
        <Route path="procurement/receive/:id" element={<AdminGuard><ReceiveProcurementPage /></AdminGuard>} />

        {/* Vendor Management */}
        <Route path="vendors" element={<AdminGuard><VendorList /></AdminGuard>} />
        <Route path="vendors/create" element={<AdminGuard><CreateVendor /></AdminGuard>} />
        <Route path="vendors/edit/:id" element={<AdminGuard><CreateVendor /></AdminGuard>} />
        <Route path="vendors/contracts" element={<AdminGuard><VendorContracts /></AdminGuard>} />
        <Route path="vendors/contracts/create" element={<AdminGuard><CreateVendorContract /></AdminGuard>} />
        <Route path="vendors/contracts/:id" element={<AdminGuard><VendorContractDetail /></AdminGuard>} />
        <Route path="vendors/contracts/edit/:id" element={<AdminGuard><EditVendorContract /></AdminGuard>} />
        <Route path="vendors/contracts/payment-history" element={<AdminGuard><VendorContractPaymentHistory /></AdminGuard>} />
        <Route path="vendors/:id/assets" element={<AdminGuard><VendorAssets /></AdminGuard>} />

        {/* Asset Procurement */}
        <Route path="procurement/asset" element={<AdminGuard><AssetProcurementList /></AdminGuard>} />
        <Route path="procurement/asset/create" element={<AdminGuard><CreateAssetProcurement /></AdminGuard>} />
        <Route path="procurement/asset/:id/invoice" element={<AdminGuard><InvoicePrint /></AdminGuard>} />
        <Route path="procurement/asset/:id/view" element={<AdminGuard><ProcurementDetail /></AdminGuard>} />

        {/* Maintenance */}
        <Route path="maintenance/amc" element={<AdminGuard><AMCList /></AdminGuard>} />
        <Route path="maintenance/amc/create" element={<AdminGuard><CreateAMC /></AdminGuard>} />
        <Route path="maintenance/amc/:id" element={<AdminGuard><AMCDetail /></AdminGuard>} />
        <Route path="maintenance/amc/edit/:id" element={<AdminGuard><EditAMC /></AdminGuard>} />
        <Route path="maintenance/amc/payment-history" element={<AdminGuard><AmcPaymentHistory /></AdminGuard>} />
        <Route path="maintenance/schedules" element={<AdminGuard><MaintenanceSchedules /></AdminGuard>} />
        <Route path="maintenance/schedules/create" element={<AdminGuard><CreateMaintenanceSchedule /></AdminGuard>} />
        <Route path="maintenance/schedules/:id/complete" element={<AdminGuard><CompleteMaintenancePage /></AdminGuard>} />
        <Route path="maintenance/schedules/:id/billing" element={<AdminGuard><MaintenanceBillingPage /></AdminGuard>} />
        <Route path="maintenance/history" element={<AdminGuard><MaintenanceHistory /></AdminGuard>} />
        <Route path="maintenance/history/:id" element={<AdminGuard><MaintenanceHistoryDetail /></AdminGuard>} />
        <Route path="maintenance/report" element={<AdminGuard><MaintenanceReport /></AdminGuard>} />

        {/* Depreciation */}
        <Route path="depreciation" element={<AdminGuard><DepreciationList /></AdminGuard>} />
        <Route path="depreciation/create" element={<AdminGuard><CreateDepreciation /></AdminGuard>} />
        <Route path="depreciation/:id" element={<AdminGuard><DepreciationDetail /></AdminGuard>} />

        {/* Audit */}
        <Route path="audit" element={<AdminGuard><AuditList /></AdminGuard>} />
        <Route path="audit/create" element={<AdminGuard><CreateAuditRecord /></AdminGuard>} />
        <Route path="audit/:id" element={<AdminGuard><AuditDetail /></AdminGuard>} />

        {/* Organization */}
        <Route path="branches" element={<AdminGuard><Branches /></AdminGuard>} />
        <Route path="branches/create" element={<AdminGuard><CreateOrganization /></AdminGuard>} />
        <Route path="branches/view/:id" element={<AdminGuard><BranchDetails /></AdminGuard>} />
        <Route path="branches/edit/:id" element={<AdminGuard><CreateOrganization /></AdminGuard>} />

        {/* Lifecycle Management (admin only for financial routes) */}
        <Route path="lifecycle/units" element={<AdminGuard><AssetUnitsPage /></AdminGuard>} />
        <Route path="lifecycle/units/:id" element={<AdminGuard><AssetUnitDetail /></AdminGuard>} />
        <Route path="lifecycle/replaced-assets" element={<AdminGuard><ReplacedAssetsPage /></AdminGuard>} />
        <Route path="lifecycle/rentals" element={<AdminGuard><RentalManagement /></AdminGuard>} />
        <Route path="lifecycle/rentals/create" element={<AdminGuard><CreateRental /></AdminGuard>} />
        <Route path="lifecycle/rentals/:id/return" element={<AdminGuard><ReturnRental /></AdminGuard>} />
        <Route path="lifecycle/rentals/:id/request-return" element={<BranchGuard><BranchRequestReturn /></BranchGuard>} />
        <Route path="lifecycle/emi" element={<AdminGuard><EmiManagement /></AdminGuard>} />
        <Route path="lifecycle/emi/create" element={<AdminGuard><CreateEmiSchedule /></AdminGuard>} />
        <Route path="lifecycle/emi/penalty/:paymentId" element={<AdminGuard><ApplyPenalty /></AdminGuard>} />

        {/* Admin (GLOBAL scope) */}
        <Route path="admin/users" element={<AdminGuard><UserManagement /></AdminGuard>} />
        <Route path="admin/users/create" element={<AdminGuard><CreateUser /></AdminGuard>} />
        <Route path="admin/users/edit/:id" element={<AdminGuard><EditUser /></AdminGuard>} />
        <Route path="admin/requests" element={<AdminGuard><RequestReview /></AdminGuard>} />
        <Route path="admin/requests/:id" element={<AdminGuard><RequestReviewDetail /></AdminGuard>} />
        <Route path="admin/transfers" element={<AdminGuard><TransferDashboard /></AdminGuard>} />
        <Route path="admin/transfers/create" element={<AdminGuard><CreateTransfer /></AdminGuard>} />
        <Route path="admin/service-intakes" element={<AdminGuard><ServiceIntakeReview /></AdminGuard>} />
        <Route path="admin/service-intakes/:id" element={<AdminGuard><ServiceIntakeDetail /></AdminGuard>} />
        <Route path="admin/insurance-extensions" element={<AdminGuard><AdminInsuranceExtensions /></AdminGuard>} />
        <Route path="admin/insurance-extensions/:id" element={<AdminGuard><AdminInsuranceExtensionDetail /></AdminGuard>} />

        {/* Branch (BRANCH scope) */}
        <Route path="branch/stock" element={<BranchGuard><BranchStock /></BranchGuard>} />
        <Route path="branch/stock/:id" element={<BranchGuard><BranchAssetDetails /></BranchGuard>} />
        <Route path="branch/requests" element={<BranchGuard><BranchRequests /></BranchGuard>} />
        <Route path="branch/requests/create" element={<BranchGuard><CreateRequest /></BranchGuard>} />
        <Route path="branch/requests/:id" element={<BranchGuard><RequestDetail /></BranchGuard>} />
        <Route path="branch/transfers" element={<BranchGuard><BranchTransfers /></BranchGuard>} />
        <Route path="branch/history" element={<BranchGuard><BranchHistory /></BranchGuard>} />
        <Route path="branch/service-intakes" element={<BranchGuard><BranchServiceIntakes /></BranchGuard>} />
        <Route path="branch/service-intakes/create" element={<BranchGuard><CreateServiceIntake /></BranchGuard>} />
        <Route path="branch/insurance-extensions" element={<BranchGuard><InsuranceExtensionRequests /></BranchGuard>} />
        <Route path="branch/insurance-extensions/:id" element={<BranchGuard><InsuranceExtensionDetail /></BranchGuard>} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
