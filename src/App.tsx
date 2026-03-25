import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from './store';
import { ToastProvider } from './context/ToastContext';
import AdminGuard from './components/guards/AdminGuard';
import BranchGuard from './components/guards/BranchGuard';

// Eagerly loaded (always needed)
import LogIn from './pages/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';

// Lazy-loaded pages
const ChangePassword = lazy(() => import('./pages/ChangePassword'));

// Inventory
const Inventory = lazy(() => import('./pages/Inventory/InventoryCatalog'));
const PartDetailsPage = lazy(() => import('./pages/Inventory/PartDetailsPage'));
const DefinePartPage = lazy(() => import('./pages/Inventory/DefinePartPage'));
const EditPartPage = lazy(() => import('./pages/Inventory/EditPartPage'));
const EditAssetPage = lazy(() => import('./pages/Inventory/EditAssetPage'));

// Branches
const Branches = lazy(() => import('./pages/Branches/BranchList'));
const CreateOrganization = lazy(() => import('./pages/Branches/CreateOrganization'));
const BranchDetails = lazy(() => import('./pages/Branches/BranchDetails'));

// Procurement
const Procurement = lazy(() => import('./pages/Procurement/ProcurementPage'));
const CreateRequisitionPage = lazy(() => import('./pages/Procurement/CreateRequisitionPage'));
const ReceiveProcurementPage = lazy(() => import('./pages/Procurement/ReceiveProcurementPage'));

// Vendor Management
const VendorList = lazy(() => import('./pages/Vendors/VendorList'));
const CreateVendor = lazy(() => import('./pages/Vendors/CreateVendor'));
const VendorContracts = lazy(() => import('./pages/Vendors/VendorContracts'));
const VendorContractDetail = lazy(() => import('./pages/Vendors/VendorContractDetail'));
const CreateVendorContract = lazy(() => import('./pages/Vendors/CreateVendorContract'));
const EditVendorContract = lazy(() => import('./pages/Vendors/EditVendorContract'));
const VendorAssets = lazy(() => import('./pages/Vendors/VendorAssets'));
const VendorContractPaymentHistory = lazy(() => import('./pages/Vendors/VendorContractPaymentHistory'));

// Asset Procurement
const AssetProcurementList = lazy(() => import('./pages/Procurement2/AssetProcurementList'));
const CreateAssetProcurement = lazy(() => import('./pages/Procurement2/CreateAssetProcurement'));
const InvoicePrint = lazy(() => import('./pages/Procurement2/InvoicePrint'));
const ProcurementDetail = lazy(() => import('./pages/Procurement2/ProcurementDetail'));

// Maintenance
const AMCList = lazy(() => import('./pages/Maintenance/AMCList'));
const CreateAMC = lazy(() => import('./pages/Maintenance/CreateAMC'));
const AMCDetail = lazy(() => import('./pages/Maintenance/AMCDetail'));
const EditAMC = lazy(() => import('./pages/Maintenance/EditAMC'));
const AmcPaymentHistory = lazy(() => import('./pages/Maintenance/AmcPaymentHistory'));
const MaintenanceBillingPage = lazy(() => import('./pages/Maintenance/MaintenanceBillingPage'));
const MaintenanceSchedules = lazy(() => import('./pages/Maintenance/MaintenanceSchedules'));
const CreateMaintenanceSchedule = lazy(() => import('./pages/Maintenance/CreateMaintenanceSchedule'));
const CompleteMaintenancePage = lazy(() => import('./pages/Maintenance/CompleteMaintenancePage'));
const MaintenanceHistory = lazy(() => import('./pages/Maintenance/MaintenanceHistory'));
const MaintenanceHistoryDetail = lazy(() => import('./pages/Maintenance/MaintenanceHistoryDetail'));
const MaintenanceReport = lazy(() => import('./pages/Maintenance/MaintenanceReport'));

// Depreciation
const DepreciationList = lazy(() => import('./pages/Depreciation/DepreciationList'));
const CreateDepreciation = lazy(() => import('./pages/Depreciation/CreateDepreciation'));
const DepreciationDetail = lazy(() => import('./pages/Depreciation/DepreciationDetail'));
const EditDepreciation = lazy(() => import('./pages/Depreciation/EditDepreciation'));

// Audit
const AuditList = lazy(() => import('./pages/Audit/AuditList'));
const CreateAuditRecord = lazy(() => import('./pages/Audit/CreateAuditRecord'));
const AuditDetail = lazy(() => import('./pages/Audit/AuditDetail'));
const EditAuditRecord = lazy(() => import('./pages/Audit/EditAuditRecord'));

// Lifecycle Management
const AssetUnitsPage = lazy(() => import('./pages/Lifecycle/AssetUnitsPage'));
const AssetUnitDetail = lazy(() => import('./pages/Lifecycle/AssetUnitDetail'));
const RentalManagement = lazy(() => import('./pages/Lifecycle/RentalManagement'));
const CreateRental = lazy(() => import('./pages/Lifecycle/CreateRental'));
const ReturnRental = lazy(() => import('./pages/Lifecycle/ReturnRental'));
const BranchRequestReturn = lazy(() => import('./pages/Lifecycle/BranchRequestReturn'));
const EmiManagement = lazy(() => import('./pages/Lifecycle/EmiManagement'));
const CreateEmiSchedule = lazy(() => import('./pages/Lifecycle/CreateEmiSchedule'));
const ApplyPenalty = lazy(() => import('./pages/Lifecycle/ApplyPenalty'));

// Admin
const UserManagement = lazy(() => import('./pages/Admin/UserManagement'));
const CreateUser = lazy(() => import('./pages/Admin/CreateUser'));
const EditUser = lazy(() => import('./pages/Admin/EditUser'));
const RequestReview = lazy(() => import('./pages/Admin/RequestReview'));
const RequestReviewDetail = lazy(() => import('./pages/Admin/RequestReviewDetail'));
const CreateTransfer = lazy(() => import('./pages/Admin/CreateTransfer'));
const TransferDashboard = lazy(() => import('./pages/Admin/TransferDashboard'));
const ServiceIntakeReview = lazy(() => import('./pages/Admin/ServiceIntakeReview'));
const ServiceIntakeDetail = lazy(() => import('./pages/Admin/ServiceIntakeDetail'));
const ReplacedAssets = lazy(() => import('./pages/Admin/ReplacedAssets'));
const ReplacedAssetDetail = lazy(() => import('./pages/Admin/ReplacedAssetDetail'));
const AdminInsuranceExtensions = lazy(() => import('./pages/Admin/AdminInsuranceExtensions'));
const AdminInsuranceExtensionDetail = lazy(() => import('./pages/Admin/AdminInsuranceExtensionDetail'));
const AdminDocuments = lazy(() => import('./pages/Admin/AdminDocuments'));
const TechnicianManagement = lazy(() => import('./pages/Admin/TechnicianManagement'));

// Branch
const BranchStock = lazy(() => import('./pages/Branch/BranchStock'));
const BranchAssetDetails = lazy(() => import('./pages/Branch/BranchAssetDetails'));
const BranchRequests = lazy(() => import('./pages/Branch/BranchRequests'));
const CreateRequest = lazy(() => import('./pages/Branch/CreateRequest'));
const RequestDetail = lazy(() => import('./pages/Branch/RequestDetail'));
const BranchTransfers = lazy(() => import('./pages/Branch/BranchTransfers'));
const BranchHistory = lazy(() => import('./pages/Branch/BranchHistory'));
const BranchServiceIntakes = lazy(() => import('./pages/Branch/BranchServiceIntakes'));
const CreateServiceIntake = lazy(() => import('./pages/Branch/CreateServiceIntake'));
const InsuranceExtensionRequests = lazy(() => import('./pages/Branch/InsuranceExtensionRequests'));
const InsuranceExtensionDetail = lazy(() => import('./pages/Branch/InsuranceExtensionDetail'));
const BranchDocuments = lazy(() => import('./pages/Branch/BranchDocuments'));
const BranchAuditList = lazy(() => import('./pages/Branch/BranchAuditList'));
const CreateBranchAudit = lazy(() => import('./pages/Branch/CreateBranchAudit'));
const BranchAuditDetail = lazy(() => import('./pages/Branch/BranchAuditDetail'));
const AdminAuditList = lazy(() => import('./pages/Admin/AdminAuditList'));
const AdminAuditDetail = lazy(() => import('./pages/Admin/AdminAuditDetail'));

// Page loader fallback
const PageLoader = () => (
  <div className="flex items-center justify-center h-64">
    <div className="w-7 h-7 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  if (!isAuthenticated) return <Navigate to="/login" />;
  return <>{children}</>;
};

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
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
          <Route index element={<Dashboard />} />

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
          <Route path="depreciation/:id/edit" element={<AdminGuard><EditDepreciation /></AdminGuard>} />

          {/* Audit */}
          <Route path="audit" element={<AdminGuard><AuditList /></AdminGuard>} />
          <Route path="audit/create" element={<AdminGuard><CreateAuditRecord /></AdminGuard>} />
          <Route path="audit/:id" element={<AdminGuard><AuditDetail /></AdminGuard>} />
          <Route path="audit/:id/edit" element={<AdminGuard><EditAuditRecord /></AdminGuard>} />

          {/* Organization */}
          <Route path="branches" element={<AdminGuard><Branches /></AdminGuard>} />
          <Route path="branches/create" element={<AdminGuard><CreateOrganization /></AdminGuard>} />
          <Route path="branches/view/:id" element={<AdminGuard><BranchDetails /></AdminGuard>} />
          <Route path="branches/edit/:id" element={<AdminGuard><CreateOrganization /></AdminGuard>} />

          {/* Lifecycle Management */}
          <Route path="lifecycle/units" element={<AdminGuard><AssetUnitsPage /></AdminGuard>} />
          <Route path="lifecycle/units/:id" element={<AdminGuard><AssetUnitDetail /></AdminGuard>} />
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
          <Route path="admin/replaced-assets" element={<AdminGuard><ReplacedAssets /></AdminGuard>} />
          <Route path="admin/replaced-assets/:id" element={<AdminGuard><ReplacedAssetDetail /></AdminGuard>} />
          <Route path="admin/insurance-extensions" element={<AdminGuard><AdminInsuranceExtensions /></AdminGuard>} />
          <Route path="admin/insurance-extensions/:id" element={<AdminGuard><AdminInsuranceExtensionDetail /></AdminGuard>} />
          <Route path="admin/documents" element={<AdminGuard><AdminDocuments /></AdminGuard>} />
          <Route path="admin/technicians" element={<AdminGuard><TechnicianManagement /></AdminGuard>} />
          <Route path="admin/branch-audits" element={<AdminGuard><AdminAuditList /></AdminGuard>} />
          <Route path="admin/branch-audits/:id" element={<AdminGuard><AdminAuditDetail /></AdminGuard>} />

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
          <Route path="branch/documents" element={<BranchGuard><BranchDocuments /></BranchGuard>} />
          <Route path="branch/audits" element={<BranchGuard><BranchAuditList /></BranchGuard>} />
          <Route path="branch/audits/create" element={<BranchGuard><CreateBranchAudit /></BranchGuard>} />
          <Route path="branch/audits/:id" element={<BranchGuard><BranchAuditDetail /></BranchGuard>} />
        </Route>
      </Routes>
    </Suspense>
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
