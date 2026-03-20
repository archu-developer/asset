import {
    IndianRupee,
    ShieldCheck,
    ShieldAlert,
    AlertTriangle,
    Package,
    FileText,
    Truck,
    Wrench,
    CreditCard,
    Calendar,
} from 'lucide-react';
import { cn } from '../utils/cn';
import { useGetInventoryFinancialDashboardQuery, useGetInsuranceExpiryAlertsQuery } from '../store/api/inventoryFinancialsApiSlice';
import { useGetLifecycleDashboardQuery } from '../store/api/assetLifecycleApiSlice';
import { useGetExpiringRentalsQuery } from '../store/api/rentalApiSlice';
import { useGetUpcomingEmiPaymentsQuery } from '../store/api/emiApiSlice';
import { useGetMaintenanceAlertsQuery, useGetSchedulesQuery, useGetUpcomingMaintenanceBillingsQuery } from '../store/api/maintenanceApiSlice';
import { useGetUpcomingPaymentsQuery } from '../store/api/assetProcurementApiSlice';
import { useGetUpcomingContractPaymentsQuery, useMarkContractPaymentPaidMutation } from '../store/api/vendorContractApiSlice';
import { useGetUpcomingAmcPaymentsQuery, useMarkAmcPaymentPaidMutation } from '../store/api/amcApiSlice';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

// ── Insurance Expiry severity helpers ──
const getExpiryStyle = (days: number) => {
    if (days <= 0) return { row: 'bg-red-100 border-red-400', badge: 'bg-red-600 text-white', text: 'font-black text-red-700', label: 'EXPIRED' };
    if (days <= 15) return { row: 'bg-red-100 border-red-400', badge: 'bg-red-500 text-white', text: 'font-black text-red-700', label: `${days}d` };
    if (days <= 30) return { row: 'bg-red-50 border-red-200', badge: 'bg-orange-400 text-white', text: 'font-bold text-red-600', label: `${days}d` };
    if (days <= 90) return { row: 'bg-yellow-50 border-yellow-200', badge: 'bg-yellow-400 text-yellow-900', text: 'font-bold text-yellow-800', label: `${days}d` };
    return { row: 'bg-white border-slate-100', badge: 'bg-emerald-100 text-emerald-700', text: 'font-bold text-slate-600', label: `${days}d` };
};

const InsuranceExpiryWidget = () => {
    const { data: alerts, isLoading } = useGetInsuranceExpiryAlertsQuery(undefined, { refetchOnMountOrArgChange: true });
    const navigate = useNavigate();

    const criticalCount = alerts?.filter((a: any) => a.remainingDays <= 15).length || 0;
    const warningCount = alerts?.filter((a: any) => a.remainingDays > 15 && a.remainingDays <= 90).length || 0;

    return (
        <div className="ent-card overflow-hidden flex flex-col">
            <div className={cn("px-6 py-4 border-b border-slate-100 flex items-center justify-between",
                criticalCount > 0 ? 'bg-red-50/40' : warningCount > 0 ? 'bg-yellow-50/30' : 'bg-emerald-50/20')}>
                <div className="flex items-center gap-2">
                    {criticalCount > 0 ? <AlertTriangle className="w-4 h-4 text-red-500" /> :
                     warningCount > 0 ? <ShieldAlert className="w-4 h-4 text-yellow-600" /> :
                     <ShieldCheck className="w-4 h-4 text-emerald-500" />}
                    <h3 className={cn("text-xs font-black uppercase tracking-widest",
                        criticalCount > 0 ? 'text-red-700' : warningCount > 0 ? 'text-yellow-700' : 'text-emerald-700')}>
                        Insurance Expiry Alerts
                    </h3>
                </div>
                {criticalCount > 0 && (
                    <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse">
                        {criticalCount} CRITICAL
                    </span>
                )}
            </div>

            <div className="px-6 py-2 border-b border-slate-50 bg-slate-50/40 flex flex-wrap gap-4">
                {[
                    { color: 'bg-red-500', label: '<=15 days (Critical)' },
                    { color: 'bg-orange-400', label: '16-30 days' },
                    { color: 'bg-yellow-400', label: '31-90 days' },
                    { color: 'bg-emerald-400', label: '>90 days (Healthy)' },
                ].map(({ color, label }) => (
                    <div key={label} className="flex items-center gap-1.5">
                        <div className={cn('w-2 h-2 rounded-full', color)} />
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{label}</span>
                    </div>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto max-h-[320px] custom-scrollbar">
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : !alerts || alerts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center px-8">
                        <ShieldCheck className="w-10 h-10 text-emerald-400 mb-3 opacity-50" />
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">No insurance expiry issues</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-50">
                        {alerts.slice(0, 10).map((alert: any) => {
                            const style = getExpiryStyle(alert.remainingDays);
                            return (
                                <div key={alert.assetId} className={cn("px-6 py-3 border-l-4 transition-all hover:brightness-95 cursor-pointer", style.row)}
                                    onClick={() => navigate(`/lifecycle/units/${alert.assetId}`)}>
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0 flex-1">
                                            <p className={cn("text-xs leading-tight truncate", style.text)}>{alert.assetName}</p>
                                            <p className="text-[10px] font-bold text-slate-500 font-mono mt-0.5">{alert.serialNumber}</p>
                                            <p className="text-[10px] font-bold text-slate-600 mt-0.5">{alert.subBranchName}</p>
                                        </div>
                                        <span className={cn("text-[11px] font-black px-2.5 py-1 rounded-full shrink-0", style.badge)}>{style.label}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

// ── Payment Schedule urgency helpers ──
const getScheduleStyle = (daysUntilDue: number) => {
    if (daysUntilDue <= 7)  return { row: 'bg-red-100 border-red-600',   badge: 'bg-red-700 text-white',       text: 'font-black text-red-800',   label: `${daysUntilDue}d` };
    if (daysUntilDue <= 15) return { row: 'bg-red-50 border-red-400',    badge: 'bg-red-500 text-white',       text: 'font-black text-red-700',   label: `${daysUntilDue}d` };
    if (daysUntilDue <= 30) return { row: 'bg-yellow-50 border-yellow-400', badge: 'bg-yellow-400 text-yellow-900', text: 'font-bold text-yellow-800', label: `${daysUntilDue}d` };
    return { row: 'bg-white border-slate-100', badge: 'bg-slate-100 text-slate-600', text: 'font-bold text-slate-700', label: `${daysUntilDue}d` };
};

const UpcomingPaymentsWidget = () => {
    const { data: schedules, isLoading } = useGetUpcomingPaymentsQuery(30, { refetchOnMountOrArgChange: true });
    const navigate = useNavigate();

    const pending = schedules?.filter((s: any) => s.status !== 'Paid') ?? [];
    const criticalCount = pending.filter((s: any) => s.daysUntilDue <= 7).length;
    const urgentCount   = pending.filter((s: any) => s.daysUntilDue > 7 && s.daysUntilDue <= 15).length;

    return (
        <div className="ent-card overflow-hidden flex flex-col">
            <div className={cn("px-6 py-4 border-b border-slate-100 flex items-center justify-between",
                criticalCount > 0 ? 'bg-red-50/40' : urgentCount > 0 ? 'bg-yellow-50/30' : 'bg-slate-50/20')}>
                <div className="flex items-center gap-2">
                    {criticalCount > 0
                        ? <AlertTriangle className="w-4 h-4 text-red-500" />
                        : urgentCount > 0
                        ? <CreditCard className="w-4 h-4 text-yellow-600" />
                        : <CreditCard className="w-4 h-4 text-slate-400" />}
                    <h3 className={cn("text-xs font-black uppercase tracking-widest",
                        criticalCount > 0 ? 'text-red-700' : urgentCount > 0 ? 'text-yellow-700' : 'text-slate-600')}>
                        Upcoming Procurement Payments
                    </h3>
                </div>
                {criticalCount > 0 && (
                    <span className="bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse">
                        {criticalCount} URGENT
                    </span>
                )}
            </div>

            <div className="px-6 py-2 border-b border-slate-50 bg-slate-50/40 flex flex-wrap gap-4">
                {[
                    { color: 'bg-red-700',    label: '≤7 days (Critical)' },
                    { color: 'bg-red-500',    label: '≤15 days' },
                    { color: 'bg-yellow-400', label: '≤30 days' },
                    { color: 'bg-slate-300',  label: '>30 days' },
                ].map(({ color, label }) => (
                    <div key={label} className="flex items-center gap-1.5">
                        <div className={cn('w-2 h-2 rounded-full', color)} />
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{label}</span>
                    </div>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto max-h-[320px] custom-scrollbar">
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : pending.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center px-8">
                        <CreditCard className="w-10 h-10 text-slate-300 mb-3" />
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">No upcoming payments</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-50">
                        {pending.slice(0, 10).map((s: any) => {
                            const style = getScheduleStyle(s.daysUntilDue);
                            return (
                                <div key={s.id}
                                    className={cn("px-6 py-3 border-l-4 transition-all hover:brightness-95 cursor-pointer", style.row)}
                                    onClick={() => navigate(`/procurement2/${s.procurementId}`)}>
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0 flex-1">
                                            <p className={cn("text-xs leading-tight truncate", style.text)}>
                                                {s.assetName}
                                            </p>
                                            <p className="text-[10px] font-bold text-slate-500 font-mono mt-0.5">
                                                {s.procurementNumber} · Inst #{s.installmentNumber}
                                            </p>
                                            <p className="text-[10px] font-bold text-slate-600 mt-0.5">
                                                Due: {new Date(s.dueDate).toLocaleDateString('en-IN')}
                                            </p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className="text-xs font-black text-slate-800">
                                                {s.amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}
                                            </p>
                                            <span className={cn("text-[11px] font-black px-2 py-0.5 rounded-full mt-1 inline-block", style.badge)}>
                                                {style.label}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {pending.length > 0 && (
                <div className="p-4 border-t border-slate-50">
                    <button onClick={() => navigate('/procurement2')}
                        className="w-full py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-primary-500 transition-colors shadow-lg">
                        View All Procurements
                    </button>
                </div>
            )}
        </div>
    );
};

const getMaintenanceUrgencyStyle = (daysUntil: number) => {
    if (daysUntil < 0)  return { row: 'bg-red-100 border-red-500', badge: 'bg-red-600 text-white',    label: 'OVERDUE' };
    if (daysUntil === 0) return { row: 'bg-red-50 border-red-400',  badge: 'bg-red-500 text-white',    label: 'TODAY' };
    if (daysUntil <= 7)  return { row: 'bg-orange-50 border-orange-400', badge: 'bg-orange-500 text-white', label: `${daysUntil}d` };
    if (daysUntil <= 30) return { row: 'bg-yellow-50 border-yellow-300', badge: 'bg-yellow-400 text-yellow-900', label: `${daysUntil}d` };
    return { row: 'bg-white border-slate-100', badge: 'bg-slate-100 text-slate-600', label: `${daysUntil}d` };
};

const UpcomingMaintenanceWidget = () => {
    const { data: schedules, isLoading } = useGetSchedulesQuery({}, { refetchOnMountOrArgChange: true });
    const navigate = useNavigate();
    const today = new Date();

    const upcoming = (schedules ?? [])
        .filter((s: any) => s.status !== 'Completed')
        .map((s: any) => {
            const next = s.nextServiceDate ? new Date(s.nextServiceDate) : null;
            const daysUntil = next ? Math.floor((next.getTime() - today.getTime()) / 86400000) : 9999;
            return { ...s, daysUntil };
        })
        .filter((s: any) => s.daysUntil <= 30)
        .sort((a: any, b: any) => a.daysUntil - b.daysUntil)
        .slice(0, 10);

    const overdueCount = upcoming.filter((s: any) => s.daysUntil < 0).length;

    return (
        <div className="ent-card overflow-hidden flex flex-col">
            <div className={cn("px-6 py-4 border-b border-slate-100 flex items-center justify-between",
                overdueCount > 0 ? 'bg-red-50/40' : 'bg-orange-50/20')}>
                <div className="flex items-center gap-2">
                    {overdueCount > 0
                        ? <AlertTriangle className="w-4 h-4 text-red-500" />
                        : <Wrench className="w-4 h-4 text-orange-500" />}
                    <h3 className={cn("text-xs font-black uppercase tracking-widest",
                        overdueCount > 0 ? 'text-red-700' : 'text-orange-700')}>
                        Upcoming Maintenance
                    </h3>
                </div>
                {overdueCount > 0 && (
                    <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse">
                        {overdueCount} OVERDUE
                    </span>
                )}
            </div>

            <div className="flex-1 overflow-y-auto max-h-[320px] custom-scrollbar">
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : upcoming.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center px-8">
                        <Wrench className="w-10 h-10 text-slate-200 mb-3" />
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">No upcoming maintenance in 30 days</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-50">
                        {upcoming.map((s: any) => {
                            const style = getMaintenanceUrgencyStyle(s.daysUntil);
                            return (
                                <div key={s.id}
                                    className={cn("px-6 py-3 border-l-4 transition-all hover:brightness-95 cursor-pointer", style.row)}
                                    onClick={() => navigate('/maintenance/schedules')}>
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-bold text-slate-900 truncate">{s.assetName || s.assetUnit?.assetName || 'Asset'}</p>
                                            <p className="text-[10px] font-bold text-slate-500 font-mono mt-0.5">{s.serialNumber || s.assetUnit?.serialNumber}</p>
                                            <p className="text-[10px] font-bold text-slate-500 mt-0.5">
                                                {s.nextServiceDate ? new Date(s.nextServiceDate).toLocaleDateString('en-IN') : '—'} · {s.maintenanceFrequency}
                                            </p>
                                        </div>
                                        <span className={cn("text-[11px] font-black px-2.5 py-1 rounded-full shrink-0", style.badge)}>
                                            {style.label}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {upcoming.length > 0 && (
                <div className="p-4 border-t border-slate-50">
                    <button onClick={() => navigate('/maintenance/schedules')}
                        className="w-full py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-primary-500 transition-colors shadow-lg">
                        View All Schedules
                    </button>
                </div>
            )}
        </div>
    );
};

const UpcomingMaintenanceBillingsWidget = () => {
    const navigate = useNavigate();
    const { data: billings, isLoading } = useGetUpcomingMaintenanceBillingsQuery(30, { refetchOnMountOrArgChange: true });
    const today = new Date();

    const overdueCount = (billings ?? []).filter((b: any) => new Date(b.dueDate) < today).length;

    return (
        <div className="ent-card overflow-hidden flex flex-col">
            <div className={cn("px-6 py-4 border-b border-slate-100 flex items-center justify-between",
                overdueCount > 0 ? 'bg-red-50/40' : 'bg-orange-50/20')}>
                <div className="flex items-center gap-2">
                    {overdueCount > 0
                        ? <AlertTriangle className="w-4 h-4 text-red-500" />
                        : <Wrench className="w-4 h-4 text-orange-500" />}
                    <h3 className={cn("text-xs font-black uppercase tracking-widest",
                        overdueCount > 0 ? 'text-red-700' : 'text-orange-700')}>
                        Maintenance Billing Payments
                    </h3>
                </div>
                {overdueCount > 0 && (
                    <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse">
                        {overdueCount} OVERDUE
                    </span>
                )}
            </div>

            <div className="flex-1 overflow-y-auto max-h-[320px] custom-scrollbar">
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : !billings || billings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center px-8">
                        <Wrench className="w-10 h-10 text-slate-200 mb-3" />
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">No maintenance billing due in 30 days</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-50">
                        {billings.map((b: any) => {
                            const dueDate = new Date(b.dueDate);
                            const isOverdue = dueDate < today;
                            const daysUntil = Math.floor((dueDate.getTime() - today.getTime()) / 86400000);
                            return (
                                <div key={b.id}
                                    className={cn("px-6 py-3 border-l-4 transition-all hover:brightness-95 cursor-pointer",
                                        isOverdue ? 'border-red-400 bg-red-50' : daysUntil <= 7 ? 'border-orange-400 bg-orange-50/50' : 'border-orange-200 bg-white')}
                                    onClick={() => navigate('/maintenance/schedules')}>
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-bold text-slate-900 truncate">{b.assetName}</p>
                                            <p className="text-[10px] text-slate-500 font-mono">{b.serialNumber} · Installment #{b.installmentNumber}</p>
                                            <p className="text-[10px] text-slate-500 mt-0.5">Due: {dueDate.toLocaleDateString('en-IN')}</p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className="text-xs font-black text-slate-900">
                                                {b.amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}
                                            </p>
                                            <span className={cn("text-[9px] font-black px-2 py-0.5 rounded-full",
                                                isOverdue ? 'bg-red-100 text-red-700' : daysUntil <= 7 ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700')}>
                                                {isOverdue ? 'OVERDUE' : `${daysUntil}d`}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {billings && billings.length > 0 && (
                <div className="p-4 border-t border-slate-50">
                    <button onClick={() => navigate('/maintenance/schedules')}
                        className="w-full py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-primary-500 transition-colors shadow-lg">
                        View All Schedules
                    </button>
                </div>
            )}
        </div>
    );
};

// Color coding: >30d normal, ≤30d yellow, ≤15d red, ≤7d dark red
const getPaymentAlertStyle = (daysUntil: number, isOverdue: boolean) => {
    if (isOverdue) return { row: 'bg-red-100 border-red-600', badge: 'bg-red-700 text-white', label: 'OVERDUE' };
    if (daysUntil <= 7)  return { row: 'bg-red-50 border-red-500',    badge: 'bg-red-600 text-white',          label: `${daysUntil}d` };
    if (daysUntil <= 15) return { row: 'bg-red-50 border-red-300',    badge: 'bg-red-500 text-white',          label: `${daysUntil}d` };
    if (daysUntil <= 30) return { row: 'bg-yellow-50 border-yellow-400', badge: 'bg-yellow-500 text-white',    label: `${daysUntil}d` };
    return { row: 'bg-white border-slate-100', badge: 'bg-slate-200 text-slate-600', label: `${daysUntil}d` };
};

const UpcomingContractPaymentsWidget = () => {
    const navigate = useNavigate();
    const { data: payments, isLoading } = useGetUpcomingContractPaymentsQuery(30, { refetchOnMountOrArgChange: true });
    const [markPaid] = useMarkContractPaymentPaidMutation();
    const today = new Date();

    const overdueCount = (payments ?? []).filter((p: any) => new Date(p.dueDate) < today).length;

    return (
        <div className="ent-card overflow-hidden flex flex-col">
            <div className={cn("px-6 py-4 border-b border-slate-100 flex items-center justify-between",
                overdueCount > 0 ? 'bg-red-50/40' : 'bg-indigo-50/20')}>
                <div className="flex items-center gap-2">
                    {overdueCount > 0
                        ? <AlertTriangle className="w-4 h-4 text-red-500" />
                        : <FileText className="w-4 h-4 text-indigo-500" />}
                    <h3 className={cn("text-xs font-black uppercase tracking-widest",
                        overdueCount > 0 ? 'text-red-700' : 'text-indigo-700')}>
                        Vendor Contract Payments
                    </h3>
                </div>
                {overdueCount > 0 && (
                    <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse">
                        {overdueCount} OVERDUE
                    </span>
                )}
            </div>

            <div className="flex-1 overflow-y-auto max-h-[320px] custom-scrollbar">
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : !payments || payments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center px-8">
                        <FileText className="w-10 h-10 text-slate-200 mb-3" />
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">No pending contract payments</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-50">
                        {payments.map((p: any) => {
                            const dueDate = new Date(p.dueDate);
                            const isOverdue = dueDate < today;
                            const daysUntil = Math.floor((dueDate.getTime() - today.getTime()) / 86400000);
                            const style = getPaymentAlertStyle(daysUntil, isOverdue);
                            return (
                                <div key={p.id} className={cn("px-4 py-3 border-l-4", style.row)}>
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-bold text-slate-900 truncate">{p.contractName}</p>
                                            <p className="text-[10px] text-slate-500">{p.vendorName} · Inst #{p.installmentNumber}</p>
                                            <p className="text-[10px] text-slate-500">Due: {dueDate.toLocaleDateString('en-IN')}</p>
                                        </div>
                                        <div className="flex flex-col items-end gap-1 shrink-0">
                                            <p className="text-xs font-black text-slate-900">
                                                {p.amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}
                                            </p>
                                            <span className={cn("text-[9px] font-black px-2 py-0.5 rounded-full", style.badge)}>
                                                {style.label}
                                            </span>
                                            <button
                                                onClick={() => markPaid(p.id)}
                                                className="text-[9px] font-black px-2 py-0.5 bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors">
                                                MARK PAID
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {payments && payments.length > 0 && (
                <div className="p-4 border-t border-slate-50 flex gap-2">
                    <button onClick={() => navigate('/vendors/contracts')}
                        className="flex-1 py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-primary-500 transition-colors">
                        View Contracts
                    </button>
                    <button onClick={() => navigate('/vendors/contracts/payment-history')}
                        className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-colors">
                        History
                    </button>
                </div>
            )}
        </div>
    );
};

const UpcomingAmcPaymentsWidget = () => {
    const navigate = useNavigate();
    const { data: payments, isLoading } = useGetUpcomingAmcPaymentsQuery(30, { refetchOnMountOrArgChange: true });
    const [markPaid] = useMarkAmcPaymentPaidMutation();
    const today = new Date();

    const overdueCount = (payments ?? []).filter((p: any) => new Date(p.dueDate) < today).length;

    return (
        <div className="ent-card overflow-hidden flex flex-col">
            <div className={cn("px-6 py-4 border-b border-slate-100 flex items-center justify-between",
                overdueCount > 0 ? 'bg-red-50/40' : 'bg-teal-50/20')}>
                <div className="flex items-center gap-2">
                    {overdueCount > 0
                        ? <AlertTriangle className="w-4 h-4 text-red-500" />
                        : <Wrench className="w-4 h-4 text-teal-500" />}
                    <h3 className={cn("text-xs font-black uppercase tracking-widest",
                        overdueCount > 0 ? 'text-red-700' : 'text-teal-700')}>
                        AMC Payments
                    </h3>
                </div>
                {overdueCount > 0 && (
                    <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse">
                        {overdueCount} OVERDUE
                    </span>
                )}
            </div>

            <div className="flex-1 overflow-y-auto max-h-[320px] custom-scrollbar">
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : !payments || payments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center px-8">
                        <Wrench className="w-10 h-10 text-slate-200 mb-3" />
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">No pending AMC payments</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-50">
                        {payments.map((p: any) => {
                            const dueDate = new Date(p.dueDate);
                            const isOverdue = dueDate < today;
                            const daysUntil = Math.floor((dueDate.getTime() - today.getTime()) / 86400000);
                            const style = getPaymentAlertStyle(daysUntil, isOverdue);
                            return (
                                <div key={p.id} className={cn("px-4 py-3 border-l-4", style.row)}>
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-bold text-slate-900 truncate">{p.assetName}</p>
                                            <p className="text-[10px] text-slate-500 font-mono">{p.serialNumber}</p>
                                            <p className="text-[10px] text-slate-500">{p.vendorName} · Inst #{p.installmentNumber}</p>
                                            <p className="text-[10px] text-slate-500">Due: {dueDate.toLocaleDateString('en-IN')}</p>
                                        </div>
                                        <div className="flex flex-col items-end gap-1 shrink-0">
                                            <p className="text-xs font-black text-slate-900">
                                                {p.amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}
                                            </p>
                                            <span className={cn("text-[9px] font-black px-2 py-0.5 rounded-full", style.badge)}>
                                                {style.label}
                                            </span>
                                            <button
                                                onClick={() => markPaid(p.id)}
                                                className="text-[9px] font-black px-2 py-0.5 bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors">
                                                MARK PAID
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {payments && payments.length > 0 && (
                <div className="p-4 border-t border-slate-50 flex gap-2">
                    <button onClick={() => navigate('/maintenance/amc')}
                        className="flex-1 py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-primary-500 transition-colors">
                        View AMC
                    </button>
                    <button onClick={() => navigate('/maintenance/amc/payment-history')}
                        className="flex-1 py-2 bg-teal-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-teal-700 transition-colors">
                        History
                    </button>
                </div>
            )}
        </div>
    );
};

const UpcomingEmiPaymentsWidget = () => {
    const navigate = useNavigate();
    const { data: payments, isLoading } = useGetUpcomingEmiPaymentsQuery(30, { refetchOnMountOrArgChange: true });
    const today = new Date();

    const overdueCount = (payments ?? []).filter((p: any) => new Date(p.dueDate) < today).length;

    return (
        <div className="ent-card overflow-hidden flex flex-col">
            <div className={cn("px-6 py-4 border-b border-slate-100 flex items-center justify-between",
                overdueCount > 0 ? 'bg-red-50/40' : 'bg-purple-50/20')}>
                <div className="flex items-center gap-2">
                    {overdueCount > 0
                        ? <AlertTriangle className="w-4 h-4 text-red-500" />
                        : <CreditCard className="w-4 h-4 text-purple-500" />}
                    <h3 className={cn("text-xs font-black uppercase tracking-widest",
                        overdueCount > 0 ? 'text-red-700' : 'text-purple-700')}>
                        EMI Payments
                    </h3>
                </div>
                {overdueCount > 0 && (
                    <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse">
                        {overdueCount} OVERDUE
                    </span>
                )}
            </div>

            <div className="flex-1 overflow-y-auto max-h-[320px] custom-scrollbar">
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : !payments || payments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center px-8">
                        <CreditCard className="w-10 h-10 text-slate-200 mb-3" />
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">No pending EMI payments</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-50">
                        {payments.map((p: any) => {
                            const dueDate = new Date(p.dueDate);
                            const isOverdue = dueDate < today;
                            const daysUntil = Math.floor((dueDate.getTime() - today.getTime()) / 86400000);
                            const style = getPaymentAlertStyle(daysUntil, isOverdue);
                            return (
                                <div key={p.id} className={cn("px-4 py-3 border-l-4", style.row)}>
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-bold text-slate-900 truncate">{p.assetName}</p>
                                            <p className="text-[10px] text-slate-500 font-mono">{p.serialNumber}</p>
                                            <p className="text-[10px] text-slate-500">{p.vendorName} · Inst #{p.installmentNumber}</p>
                                            <p className="text-[10px] text-slate-500">Due: {dueDate.toLocaleDateString('en-IN')}</p>
                                        </div>
                                        <div className="flex flex-col items-end gap-1 shrink-0">
                                            <p className="text-xs font-black text-slate-900">
                                                {p.amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}
                                            </p>
                                            <span className={cn("text-[9px] font-black px-2 py-0.5 rounded-full", style.badge)}>
                                                {style.label}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {payments && payments.length > 0 && (
                <div className="p-4 border-t border-slate-50">
                    <button onClick={() => navigate('/lifecycle/emi')}
                        className="w-full py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-primary-500 transition-colors shadow-lg">
                        Manage EMI Schedules
                    </button>
                </div>
            )}
        </div>
    );
};

const Dashboard = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const isGlobal = user?.scope === 'GLOBAL';
    const navigate = useNavigate();

    const { data: financialData, isLoading: isFinancialLoading } = useGetInventoryFinancialDashboardQuery(undefined, {
        refetchOnFocus: true, refetchOnReconnect: true, refetchOnMountOrArgChange: true,
    });
    const { data: dashboard } = useGetLifecycleDashboardQuery(undefined, {
        skip: !isGlobal, refetchOnMountOrArgChange: true,
    });
    const { data: expiringRentals } = useGetExpiringRentalsQuery(30, { skip: !isGlobal });
    const { data: maintenanceAlerts } = useGetMaintenanceAlertsQuery(undefined, { skip: !isGlobal, refetchOnMountOrArgChange: true });

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 1, notation: "compact" }).format(amount || 0);
    };

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Welcome Header */}
            <div>
                <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                    {isGlobal ? 'Admin Dashboard' : 'Dashboard'}
                </h1>
                <p className="text-xs md:text-sm text-slate-500 font-medium mt-1">
                    Welcome back, {user?.email?.split('@')[0] || 'User'}
                </p>
            </div>

            {/* Admin Dashboard Stats */}
            {isGlobal && dashboard && (
                <>
                    {/* Primary KPIs */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                        {[
                            { label: 'Total Revenue', value: formatCurrency(dashboard.totalRevenue), icon: IndianRupee, color: 'text-primary-500', bg: 'bg-primary-50' },
                            { label: 'Asset Units', value: dashboard.totalAssetUnits, icon: Package, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                            { label: 'Available', value: dashboard.availableUnits, icon: ShieldCheck, color: 'text-blue-500', bg: 'bg-blue-50' },
                            { label: 'In Service', value: dashboard.inServiceUnits, icon: Wrench, color: 'text-orange-500', bg: 'bg-orange-50' },
                        ].map(kpi => (
                            <div key={kpi.label} className="ent-card p-4 md:p-5">
                                <div className="flex items-center gap-3">
                                    <div className={cn("p-2 rounded-lg", kpi.bg)}>
                                        <kpi.icon className={cn("w-4 h-4 md:w-5 md:h-5", kpi.color)} />
                                    </div>
                                    <p className="text-[9px] md:text-[10px] font-bold text-slate-500 uppercase tracking-widest">{kpi.label}</p>
                                </div>
                                <h3 className="text-xl md:text-2xl font-black text-slate-900 tabular-nums mt-3">{kpi.value}</h3>
                            </div>
                        ))}
                    </div>

                    {/* Maintenance Alert Cards */}
                    {maintenanceAlerts && (maintenanceAlerts.dueTodayCount > 0 || maintenanceAlerts.upcoming15DaysCount > 0) && (
                        <div className="flex flex-wrap gap-3">
                            {maintenanceAlerts.dueTodayCount > 0 && (
                                <button onClick={() => navigate('/maintenance/schedules')} className="flex items-center gap-2 px-4 py-2.5 bg-orange-50 border border-orange-200 rounded-xl hover:bg-orange-100 transition-colors">
                                    <Wrench className="w-4 h-4 text-orange-500" />
                                    <div className="text-left">
                                        <span className="text-lg font-black text-orange-700">{maintenanceAlerts.dueTodayCount}</span>
                                        <p className="text-[9px] font-black text-orange-500 uppercase tracking-widest">Due Today</p>
                                    </div>
                                </button>
                            )}
                            {maintenanceAlerts.upcoming15DaysCount > 0 && (
                                <button onClick={() => navigate('/maintenance/schedules')} className="flex items-center gap-2 px-4 py-2.5 bg-yellow-50 border border-yellow-200 rounded-xl hover:bg-yellow-100 transition-colors">
                                    <Wrench className="w-4 h-4 text-yellow-600" />
                                    <div className="text-left">
                                        <span className="text-lg font-black text-yellow-700">{maintenanceAlerts.upcoming15DaysCount}</span>
                                        <p className="text-[9px] font-black text-yellow-600 uppercase tracking-widest">Upcoming 15d</p>
                                    </div>
                                </button>
                            )}
                        </div>
                    )}

                    {/* Alert Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                        {[
                            { label: 'New Requests', value: dashboard.newAssetRequests, icon: FileText, color: 'text-blue-600', borderColor: 'border-blue-200', onClick: () => navigate('/admin/requests') },
                            { label: 'Pending Transfers', value: dashboard.pendingTransfers, icon: Truck, color: 'text-indigo-600', borderColor: 'border-indigo-200', onClick: () => navigate('/admin/transfers') },
                            { label: 'Service Intakes', value: dashboard.serviceIntakeRequests, icon: Wrench, color: 'text-orange-600', borderColor: 'border-orange-200', onClick: () => navigate('/admin/service-intakes') },
                            { label: 'EMI Overdue', value: dashboard.emiDueAlerts, icon: CreditCard, color: 'text-red-600', borderColor: 'border-red-200', onClick: () => navigate('/lifecycle/emi') },
                            { label: 'Rental Expiring', value: dashboard.rentalExpiryAlerts, icon: Calendar, color: 'text-amber-600', borderColor: 'border-amber-200', onClick: () => navigate('/lifecycle/rentals') },
                        ].map(card => (
                            <button key={card.label} onClick={card.onClick}
                                className={cn("ent-card p-3 md:p-4 text-left", card.value > 0 && `border-l-4 ${card.borderColor}`)}>
                                <card.icon className={cn("w-4 h-4 md:w-5 md:h-5 mb-2", card.color)} />
                                <p className="text-xl md:text-2xl font-black text-slate-900">{card.value}</p>
                                <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-slate-500 mt-1">{card.label}</p>
                            </button>
                        ))}
                    </div>

                    {/* Revenue Breakdown */}
                    <div className="ent-card p-4 md:p-6">
                        <h3 className="text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-500 mb-4">Revenue Breakdown</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                            {[
                                { label: 'Asset Sales', value: dashboard.assetSalesRevenue, color: 'border-primary-500' },
                                { label: 'EMI Payments', value: dashboard.emiPaymentsRevenue, color: 'border-purple-500' },
                                { label: 'Rental Income', value: dashboard.rentalPaymentsRevenue, color: 'border-amber-500' },
                                { label: 'Insurance Ext.', value: dashboard.insuranceExtensionsRevenue, color: 'border-blue-500' },
                                { label: 'Penalties', value: dashboard.penaltyChargesRevenue, color: 'border-red-500' },
                            ].map(rev => (
                                <div key={rev.label} className={cn("border-l-4 pl-3", rev.color)}>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase">{rev.label}</p>
                                    <p className="text-base md:text-lg font-black text-slate-900">{formatCurrency(rev.value)}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}

            {/* Non-admin fallback */}
            {!isGlobal && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                        { label: 'Total Revenue', value: isFinancialLoading ? '...' : formatCurrency(financialData?.totalRevenue), icon: IndianRupee, color: 'text-primary-500', bg: 'bg-primary-500/10' },
                        { label: 'Transferred Units', value: isFinancialLoading ? '...' : (financialData?.totalUnitsTransferred || 0).toLocaleString(), icon: Package, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                    ].map(kpi => (
                        <div key={kpi.label} className="ent-card p-4 md:p-6">
                            <div className="flex items-start justify-between">
                                <div className={cn("p-2.5 md:p-3 rounded-xl shadow-inner", kpi.bg)}>
                                    <kpi.icon className={cn("w-5 h-5 md:w-6 md:h-6", kpi.color)} />
                                </div>
                            </div>
                            <div className="mt-4 md:mt-6">
                                <p className="text-[9px] md:text-[10px] font-black text-slate-700 uppercase tracking-[0.2em] mb-1">{kpi.label}</p>
                                <h3 className="text-2xl md:text-3xl font-black text-slate-950 tabular-nums">{kpi.value}</h3>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Widgets Grid */}
            <div className={cn("grid gap-4 md:gap-6", isGlobal ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3" : "grid-cols-1")}>
                <InsuranceExpiryWidget />

                {/* Upcoming Procurement Payments Widget */}
                {isGlobal && <UpcomingPaymentsWidget />}

                {/* Upcoming Maintenance Widget */}
                {isGlobal && <UpcomingMaintenanceWidget />}

                {/* Upcoming Maintenance Billing Widget */}
                {isGlobal && <UpcomingMaintenanceBillingsWidget />}

                {/* Upcoming Contract Payments Widget */}
                {isGlobal && <UpcomingContractPaymentsWidget />}

                {/* Upcoming AMC Payments Widget */}
                {isGlobal && <UpcomingAmcPaymentsWidget />}

                {/* Upcoming EMI Payments Widget */}
                {isGlobal && <UpcomingEmiPaymentsWidget />}

                {/* Expiring Rentals Widget */}
                {isGlobal && expiringRentals && expiringRentals.length > 0 && (
                    <div className="ent-card overflow-hidden flex flex-col">
                        <div className="px-6 py-4 border-b border-slate-100 bg-amber-50/30 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-amber-500" />
                            <h3 className="text-xs font-black uppercase tracking-widest text-amber-700">Expiring Rentals</h3>
                            <span className="bg-amber-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full ml-auto">
                                {expiringRentals.length}
                            </span>
                        </div>
                        <div className="overflow-y-auto max-h-[320px] custom-scrollbar divide-y divide-slate-50">
                            {expiringRentals.map((r: any) => (
                                <div key={r.id} className="px-6 py-3 border-l-4 border-amber-400 bg-amber-50/50 hover:brightness-95">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs font-bold text-slate-800">{r.assetName}</p>
                                            <p className="text-[10px] text-slate-500">{r.serialNumber} · {r.branchName}</p>
                                        </div>
                                        <span className={cn("text-[10px] font-black px-2 py-0.5 rounded-full",
                                            r.remainingDays <= 7 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700')}>
                                            {r.remainingDays}d left
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 border-t border-slate-50">
                            <button onClick={() => navigate('/lifecycle/rentals')}
                                className="w-full py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-primary-500 transition-colors shadow-lg">
                                Manage Rentals
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
