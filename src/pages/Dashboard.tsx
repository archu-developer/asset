import {
    TrendingUp,
    TrendingDown,
    Activity,
    IndianRupee,
    ShieldCheck,
    ShieldAlert,
    AlertTriangle,
    Package,
} from 'lucide-react';
import { cn } from '../utils/cn';
import { useGetInventoryFinancialDashboardQuery, useGetInsuranceExpiryAlertsQuery } from '../store/api/inventoryFinancialsApiSlice';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

// ── Insurance Expiry severity helpers ──
const getExpiryStyle = (days: number) => {
    if (days <= 0) return {
        row: 'bg-red-100 border-red-400',
        badge: 'bg-red-600 text-white',
        text: 'font-black text-red-700',
        label: 'EXPIRED',
    };
    if (days <= 15) return {
        row: 'bg-red-100 border-red-400',
        badge: 'bg-red-500 text-white',
        text: 'font-black text-red-700',
        label: `${days}d`,
    };
    if (days <= 30) return {
        row: 'bg-red-50 border-red-200',
        badge: 'bg-orange-400 text-white',
        text: 'font-bold text-red-600',
        label: `${days}d`,
    };
    if (days <= 90) return {
        row: 'bg-yellow-50 border-yellow-200',
        badge: 'bg-yellow-400 text-yellow-900',
        text: 'font-bold text-yellow-800',
        label: `${days}d`,
    };
    return {
        row: 'bg-white border-slate-100',
        badge: 'bg-emerald-100 text-emerald-700',
        text: 'font-bold text-slate-600',
        label: `${days}d`,
    };
};

const InsuranceExpiryWidget = () => {
    const { data: alerts, isLoading } = useGetInsuranceExpiryAlertsQuery(undefined, {
        refetchOnMountOrArgChange: true,
    });
    const navigate = useNavigate();

    const criticalCount = alerts?.filter((a: any) => a.remainingDays <= 15).length || 0;
    const warningCount = alerts?.filter((a: any) => a.remainingDays > 15 && a.remainingDays <= 90).length || 0;

    return (
        <div className="ent-card overflow-hidden flex flex-col">
            {/* Widget Header */}
            <div className={cn(
                "px-6 py-4 border-b border-slate-100 flex items-center justify-between",
                criticalCount > 0 ? 'bg-red-50/40' : warningCount > 0 ? 'bg-yellow-50/30' : 'bg-emerald-50/20'
            )}>
                <div className="flex items-center gap-2">
                    {criticalCount > 0 ? (
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                    ) : warningCount > 0 ? (
                        <ShieldAlert className="w-4 h-4 text-yellow-600" />
                    ) : (
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    )}
                    <h3 className={cn(
                        "text-xs font-black uppercase tracking-widest",
                        criticalCount > 0 ? 'text-red-700' : warningCount > 0 ? 'text-yellow-700' : 'text-emerald-700'
                    )}>
                        Insurance Expiry Alerts
                    </h3>
                </div>
                {criticalCount > 0 && (
                    <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse">
                        {criticalCount} CRITICAL
                    </span>
                )}
            </div>

            {/* Legend */}
            <div className="px-6 py-2 border-b border-slate-50 bg-slate-50/40 flex flex-wrap gap-4">
                {[
                    { color: 'bg-red-500', label: '≤15 days (Critical)' },
                    { color: 'bg-orange-400', label: '16–30 days' },
                    { color: 'bg-yellow-400', label: '31–90 days' },
                    { color: 'bg-emerald-400', label: '>90 days (Healthy)' },
                ].map(({ color, label }) => (
                    <div key={label} className="flex items-center gap-1.5">
                        <div className={cn('w-2 h-2 rounded-full', color)} />
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{label}</span>
                    </div>
                ))}
            </div>

            {/* Alert Rows */}
            <div className="flex-1 overflow-y-auto max-h-[420px] custom-scrollbar">
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : !alerts || alerts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center px-8">
                        <ShieldCheck className="w-10 h-10 text-emerald-400 mb-3 opacity-50" />
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                            No insurance expiry issues found
                        </p>
                        <p className="text-[9px] text-slate-400 font-bold mt-1">
                            All transferred assets have valid insurance
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-50">
                        {alerts.map((alert: any) => {
                            const style = getExpiryStyle(alert.remainingDays);
                            return (
                                <div key={alert.assetId} className={cn(
                                    "px-6 py-4 border-l-4 transition-all hover:brightness-95",
                                    style.row
                                )}>
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0 flex-1">
                                            <p className={cn("text-xs leading-tight truncate", style.text)}>
                                                {alert.assetName}
                                            </p>
                                            <p className="text-[10px] font-bold text-slate-500 font-mono mt-0.5">
                                                {alert.assetCode} · {alert.serialNumber}
                                            </p>
                                            <p className="text-[10px] font-bold text-slate-600 mt-1">
                                                📍 {alert.subBranchName}
                                            </p>
                                            {alert.insuranceProvider && (
                                                <p className="text-[9px] font-bold text-slate-400 mt-0.5">
                                                    {alert.insuranceProvider}
                                                    {alert.insurancePolicyNumber && ` · ${alert.insurancePolicyNumber}`}
                                                </p>
                                            )}
                                        </div>
                                        <div className="text-right shrink-0">
                                            <span className={cn(
                                                "inline-block text-[11px] font-black px-2.5 py-1 rounded-full",
                                                style.badge
                                            )}>
                                                {style.label}
                                            </span>
                                            <p className="text-[9px] font-bold text-slate-500 mt-1">
                                                {new Date(alert.insuranceEndDate).toLocaleDateString('en-IN', {
                                                    day: '2-digit', month: 'short', year: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Footer */}
            {alerts && alerts.length > 0 && (
                <div className="p-4 border-t border-slate-50 bg-slate-50/20">
                    <button
                        onClick={() => navigate('/inventory')}
                        className="w-full py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-primary-500 transition-colors shadow-lg"
                    >
                        View All Assets
                    </button>
                </div>
            )}
        </div>
    );
};

const Dashboard = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const isGlobal = user?.scope === 'GLOBAL';

    const { data: financialData, isLoading: isFinancialLoading } = useGetInventoryFinancialDashboardQuery(undefined, {
        refetchOnFocus: true,
        refetchOnReconnect: true,
        refetchOnMountOrArgChange: true,
    });

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 1, notation: "compact" }).format(amount || 0);
    };

    const kpis = [
        {
            label: 'Total Revenue',
            value: isFinancialLoading ? '...' : formatCurrency(financialData?.totalRevenue),
            change: '+--',
            trend: 'up',
            icon: IndianRupee,
            color: 'text-primary-500',
            bg: 'bg-primary-500/10'
        },
        {
            label: 'Transferred Units',
            value: isFinancialLoading ? '...' : (financialData?.totalUnitsTransferred || 0).toLocaleString(),
            change: 'Transferred',
            trend: 'up',
            icon: Package,
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/10'
        },
    ];

    return (
        <div className="space-y-8 animate-fade-in pb-12">

            {/* KPI Cards */}
            {isGlobal && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                    {kpis.map((kpi) => (
                        <div key={kpi.label}
                            className="ent-card p-4 md:p-6 group hover:border-primary-500/30 transition-all"
                        >
                            <div className="flex items-start justify-between">
                                <div className={cn("p-2.5 md:p-3 rounded-xl shadow-inner", kpi.bg)}>
                                    <kpi.icon className={cn("w-5 h-5 md:w-6 md:h-6", kpi.color)} />
                                </div>
                                <div className={cn(
                                    "flex items-center gap-1 px-1.5 md:px-2 py-1 rounded-full text-[10px] md:text-[11px] font-black",
                                    kpi.trend === 'up' ? "bg-emerald-50 text-emerald-600" :
                                        kpi.trend === 'down' ? "bg-orange-50 text-orange-600" : "bg-slate-50 text-slate-950"
                                )}>
                                    {kpi.trend === 'up' ? <TrendingUp className="w-3 h-3 md:w-3.5 md:h-3.5" /> :
                                        kpi.trend === 'down' ? <TrendingDown className="w-3 h-3 md:w-3.5 md:h-3.5" /> : <Activity className="w-3 h-3 md:w-3.5 md:h-3.5" />}
                                    {kpi.change}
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

            {/* Insurance Expiry Alerts Widget */}
            <InsuranceExpiryWidget />
        </div>
    );
};

export default Dashboard;
