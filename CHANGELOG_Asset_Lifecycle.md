# Asset Lifecycle Management System — Recent Changes

> **Date**: March 2026
> **Scope**: Full-stack implementation across .NET 9 API and React 19 UI

---

## Backend Changes (Assets_Management_API)

### New Domain Entities

| Entity | File | Description |
|--------|------|-------------|
| `AssetLifecycleEvent` | `Domain/Entities/AssetLifecycleEvent.cs` | Tracks every lifecycle event per AssetUnit (Procured, Transferred, Rented, Returned, etc.) |
| `RentalAgreement` | `Domain/Entities/RentalAgreement.cs` | Rental contracts linking AssetUnit → Branch with dates, amounts, penalties |
| `EmiSchedule` | `Domain/Entities/EmiSchedule.cs` | EMI financing schedule per AssetUnit with installment count and total amount |
| `EmiPayment` | `Domain/Entities/EmiSchedule.cs` | Individual installment records with due date, amount, penalty, and payment status |
| `Notification` | `Domain/Entities/Notification.cs` | Scope-based notification system (GLOBAL / BRANCH / USER targeting) |

### Modified Domain Entity

- **`AssetUnit.cs`** — Added `PurchaseType` field (`FullPurchase` / `EMI` / `Rental`), navigation properties for `LifecycleEvents`, `RentalAgreements`, `EmiSchedules`. Status options: `Available`, `Assigned`, `InService`, `Returned`, `Retired`.

### New DTOs (`Application/DTOs/LifecycleDtos.cs`)

- `AssetUnitDetailDto`, `AssetUnitListDto`
- `AssetLifecycleEventDto`, `ServiceHistoryDto`
- `RentalAgreementDto`, `CreateRentalAgreementDto`, `ReturnRentalDto`
- `EmiScheduleDto`, `EmiPaymentDto`, `CreateEmiScheduleDto`, `RecordEmiPaymentDto`
- `NotificationDto`, `AdminDashboardDto`, `ExtendInsuranceDto`

### New Service Interfaces & Implementations

| Interface | Service | Key Operations |
|-----------|---------|----------------|
| `IAssetLifecycleService` | `AssetLifecycleService.cs` | Asset unit queries, lifecycle event logging, insurance extension, admin dashboard aggregation |
| `IRentalService` | `RentalService.cs` | Create rental, return with inspection, penalty application, expiring rental queries |
| `IEmiService` | `EmiService.cs` | Create EMI schedule (auto-generates installments), record payments, apply penalties, overdue queries |
| `INotificationService` | `NotificationService.cs` | Create/read notifications with scope-based filtering, mark read/all read |

### Modified Services

- **`ProcurementService.cs`** — Procured assets now always enter RK BAJAJ main warehouse (found by `OrganizationType`: MainBranch/Main/Warehouse). New AssetUnits created with `PurchaseType = "FullPurchase"`. Lifecycle event logged on completion.
- **`AssetMovementService.cs`** — Transfer now sets asset status to `Assigned` (was `Transferred`). Lifecycle event with `EventType = "Transferred"` created per moved unit.

### New API Controllers

| Controller | Route | Endpoints |
|------------|-------|-----------|
| `AssetLifecycleController` | `api/asset-lifecycle` | `GET units`, `GET units/{id}`, `GET units/branch/{branchId}`, `GET units/{id}/events`, `POST units/{id}/extend-insurance`, `GET dashboard` |
| `RentalController` | `api/rentals` | `POST` (create), `POST {id}/return`, `GET` (all/branch-scoped), `GET {id}`, `GET expiring`, `GET branch/{branchId}` |
| `EmiController` | `api/emi` | `POST` (create), `POST {id}/pay`, `POST payments/{paymentId}/penalty`, `GET` (all/branch-scoped), `GET {id}`, `GET overdue`, `GET branch/{branchId}` |
| `NotificationController` | `api/notifications` | `GET` (all), `GET unread-count`, `POST {id}/read`, `POST read-all` |

### Infrastructure Changes

- **`AssetsContext.cs`** — Added 5 new `DbSet`s: `AssetLifecycleEvents`, `RentalAgreements`, `EmiSchedules`, `EmiPayments`, `Notifications`. Added query filters for tenant isolation and soft delete. Configured relationships with appropriate `DeleteBehavior`.
- **`ServiceRegistration.cs`** — Registered `IAssetLifecycleService`, `IRentalService`, `IEmiService`, `INotificationService`.
- **EF Migration**: `AddAssetLifecycleManagement` — creates all new tables.

---

## Frontend Changes (Assets_Management_UI)

### New RTK Query API Slices (`src/store/api/`)

| File | Description |
|------|-------------|
| `assetLifecycleApiSlice.ts` | Asset units, lifecycle events, insurance extension, dashboard |
| `rentalApiSlice.ts` | Rental CRUD, return, expiring rentals |
| `emiApiSlice.ts` | EMI schedule CRUD, payments, penalties |
| `notificationApiSlice.ts` | Notifications with 30s polling |

### Modified API Slice

- **`apiSlice.ts`** — Added 6 new tag types: `AssetUnit`, `Lifecycle`, `Rental`, `Emi`, `Notification`, `Dashboard`

### New Pages (`src/pages/Lifecycle/`)

| Page | Route | Description |
|------|-------|-------------|
| `AssetUnitsPage.tsx` | `/lifecycle/units` | Searchable/filterable table of all serialized asset units with color-coded status and purchase type badges |
| `AssetUnitDetail.tsx` | `/lifecycle/units/:id` | Full lifecycle view with 5 tabs: Overview, Timeline, Images, Rental History, EMI Schedules. Insurance extension modal. |
| `RentalManagement.tsx` | `/lifecycle/rentals` | Create/return rental modals, table view with status badges, remaining days, branch-filtered for non-admin |
| `EmiManagement.tsx` | `/lifecycle/emi` | Create EMI modal, expandable accordion per schedule with payment table, Pay/Penalty actions per installment |

### New Component

- **`NotificationPanel.tsx`** (`src/components/`) — Bell icon with animated unread count badge, dropdown panel with notification list, type-specific icons, relative time formatting, mark read/all read, 30s polling.

### Modified Components

- **`Layout.tsx`** — Added `LIFECYCLE` navigation group (Asset Units, Rentals, EMI Schedules) for both admin and branch users. Added `NotificationPanel` to the header.

### Modified Pages

- **`Dashboard.tsx`** — Complete admin dashboard overhaul:
  - 4 primary KPI cards (Revenue, Asset Units, Available, In Service)
  - 5 clickable alert cards (New Requests, Pending Transfers, Service Intakes, EMI Overdue, Rental Expiring)
  - Revenue breakdown section (Asset Sales, EMI Payments, Rental Income, Insurance Extensions, Penalties)
  - Insurance Expiry widget with tiered alerts (90d/30d/15d)
  - Overdue EMI Payments widget
  - Expiring Rentals widget

### Routing Changes (`App.tsx`)

Added 4 new routes (accessible to both admin and branch users):
```
/lifecycle/units        → AssetUnitsPage
/lifecycle/units/:id    → AssetUnitDetail
/lifecycle/rentals      → RentalManagement
/lifecycle/emi          → EmiManagement
```

---

## Key Design Decisions

1. **All procured assets enter RK BAJAJ main warehouse first** — ensures central inventory control before distribution.
2. **Scope-based notifications** — GLOBAL users see admin notifications, BRANCH users see branch-specific ones.
3. **Lifecycle event sourcing** — every status change, transfer, rental, and service action is logged as an `AssetLifecycleEvent`.
4. **EMI auto-generation** — creating a schedule auto-generates all monthly installment records.
5. **Rental return flow** — assets return to main warehouse with inspection notes and optional penalty.
