import {
    TrendingUp,
    TrendingDown,
    Activity,
    IndianRupee,
    Layers,
    ChevronRight,
    ShieldAlert,
    RefreshCcw,
    LayoutDashboard,
    Zap,
    Clock,
    BarChart3
} from 'lucide-react';
import { cn } from '../utils/cn';
import { useGetInventoryFinancialDashboardQuery } from '../store/api/inventoryFinancialsApiSlice';
import {
    useGetInventoryAlertsQuery,
    useResolveInventoryAlertMutation,
    useRunScannersMutation
} from '../store/api/inventoryIntelligenceApiSlice';

const RevenueChart = ({ data }: { data: any[] }) => {
    if (!data || data.length === 0) return (
        <div className="h-64 flex items-center justify-center text-slate-400 font-bold text-xs uppercase tracking-widest">
            No Revenue Data Available
        </div>
    );

    const maxVal = Math.max(...data.map(d => d.revenue)) || 100; // Avoid div by 0

    // Generate path points
    const points = data.map((d, i) => {
        const x = (i / (data.length - 1)) * 100;
        const y = 100 - (d.revenue / maxVal) * 80; // 20% padding at top, 0 at bottom = 100
        return `${x},${y}`;
    }).join(' ');

    return (
        <div className="relative h-64 w-full pt-4">
            <div className="absolute inset-0 flex items-end justify-between px-2 pb-6 opacity-10">
                {[0, 1, 2, 3, 4].map(i => (
                    <div key={i} className="h-full w-px bg-slate-900 mx-auto" />
                ))}
            </div>
            <svg className="w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                    <linearGradient id="revGradient" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                    </linearGradient>
                </defs>
                <polygon points={`0,100 ${points} 100,100`} fill="url(#revGradient)" />
                <polyline points={points} fill="none" stroke="#2563eb" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />

                {data.map((d, i) => {
                    const x = (i / (data.length - 1)) * 100;
                    const y = 100 - (d.revenue / maxVal) * 80;
                    return (
                        <circle key={i} cx={x} cy={y} r="0.5" className="fill-blue-600 stroke-white" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                    );
                })}
            </svg>
            <div className="absolute bottom-0 inset-x-0 flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
                {data.map((d: any, i: number) => (
                    <span key={i}>{d.date}</span>
                ))}
            </div>
        </div>
    );
};

const Dashboard = () => {
    const { data: financialData, isLoading } = useGetInventoryFinancialDashboardQuery(undefined, {
        pollingInterval: 15000,
        refetchOnFocus: true,
        refetchOnReconnect: true,
        refetchOnMountOrArgChange: true,
    });
    const { data: alertsData } = useGetInventoryAlertsQuery(undefined, {
        pollingInterval: 30000 // Poll alerts every 30s
    });
    const [runScanners] = useRunScannersMutation();
    const [resolveAlert] = useResolveInventoryAlertMutation();

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 1, notation: "compact" }).format(amount || 0);
    };

    const kpis = [
        // Changed Network Evaluation to Total Earned (Total Revenue)
        {
            label: 'Total Revenue',
            value: isLoading ? '...' : formatCurrency(financialData?.totalRevenue),
            change: '+--',
            trend: 'up',
            icon: IndianRupee,
            color: 'text-blue-500',
            bg: 'bg-blue-500/10'
        },
        // Changed to Sold Units and Total Stock
        {
            label: 'Sold Units',
            value: isLoading ? '...' : (financialData?.totalUnitsSold || 0).toLocaleString(),
            change: 'Sold',
            trend: 'up',
            icon: TrendingUp,
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/10'
        },
        {
            label: 'Stock On Hand',
            value: isLoading ? '...' : (financialData?.totalUnitsInStock || 0).toLocaleString(),
            change: 'Available',
            trend: 'neutral',
            icon: Layers,
            color: 'text-indigo-500',
            bg: 'bg-indigo-500/10'
        },
        {
            label: 'Low Stock Alerts',
            value: isLoading ? '...' : (financialData?.lowStockCount || 0).toLocaleString(),
            change: 'Low Stock',
            trend: 'down',
            icon: ShieldAlert,
            color: 'text-orange-500',
            bg: 'bg-orange-500/10'
        },
    ];

    const recentEvents = [
        { type: 'Procurement', desc: 'New Batch Initialized (PO-992)', date: '14:20', actor: 'Sarah J.' },
        { type: 'Movement', desc: 'Transfer: HQ -> Branch B', date: '11:45', actor: 'System' },
        { type: 'Compliance', desc: 'Audit Cycle AUD-Q1 Finalized', date: '09:30', actor: 'Admin' },
    ];

    const handleSync = async () => {
        try {
            await runScanners().unwrap();
        } catch (err) {
            console.error('Failed to run scanners:', err);
        }
    };

    const handleResolve = async (id: number) => {
        try {
            await resolveAlert(id).unwrap();
        } catch (err) {
            console.error('Failed to resolve alert:', err);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Premium Glass Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 md:p-8 ent-card relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />

                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <LayoutDashboard className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em]">Operational Core</span>
                    </div>
                    <h1 className="text-4xl font-black tracking-tight text-slate-950">
                        Inventory Intelligence <span className="text-blue-600">Command</span>
                    </h1>
                    <p className="text-[14px] text-slate-500 font-medium mt-2 max-w-xl leading-relaxed italic border-l-2 border-blue-500 pl-4">
                        Cross-regional spare parts lifecycle orchestration and high-fidelity operational health monitoring for Bajaj global distribution nodes.
                    </p>
                </div>

                <div className="flex items-center gap-4 relative z-10">
                    <div className="hidden lg:flex items-center gap-3 px-4 py-2 bg-slate-100/50 rounded-full border border-slate-200/50">
                        <div className="flex -space-x-2">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-600 ring-2 ring-slate-100">U{i}</div>
                            ))}
                        </div>
                        <span className="text-[11px] font-black text-slate-500 uppercase">Live Operators</span>
                    </div>
                    <button
                        onClick={handleSync}
                        className="ent-btn-primary h-12 px-6 group"
                    >
                        <RefreshCcw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                        Intelligence Sync
                    </button>
                </div>
            </div>

            {/* High-Fidelity KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {kpis.map((kpi) => (
                    <div key={kpi.label} className="ent-card p-6 group hover:border-blue-500/30 transition-all">
                        <div className="flex items-start justify-between">
                            <div className={cn("p-3 rounded-xl shadow-inner", kpi.bg)}>
                                <kpi.icon className={cn("w-6 h-6", kpi.color)} />
                            </div>
                            <div className={cn(
                                "flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-black",
                                kpi.trend === 'up' ? "bg-emerald-50 text-emerald-600" :
                                    kpi.trend === 'down' ? "bg-orange-50 text-orange-600" : "bg-slate-50 text-slate-600"
                            )}>
                                {kpi.trend === 'up' ? <TrendingUp className="w-3.5 h-3.5" /> :
                                    kpi.trend === 'down' ? <TrendingDown className="w-3.5 h-3.5" /> : <Activity className="w-3.5 h-3.5" />}
                                {kpi.change}
                            </div>
                        </div>
                        <div className="mt-6">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{kpi.label}</p>
                            <h3 className="text-3xl font-black text-slate-950 tabular-nums">{kpi.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Visual Analytics Hub */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Revenue Analytics (Replaced Heatmap) */}
                    <div className="ent-card overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                            <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                                <BarChart3 className="w-4 h-4 text-blue-600" />
                                Revenue Performance Graph
                            </h3>
                            <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">Last 7 Days</button>
                        </div>
                        <div className="p-8">
                            {(!financialData || isLoading) ? (
                                <div className="h-64 flex items-center justify-center">
                                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                </div>
                            ) : (
                                <RevenueChart data={financialData?.revenueChart || []} />
                            )}
                        </div>
                    </div>

                    {/* Operational Alerts */}
                    <div className="ent-table-container">
                        <div className="px-6 py-4 border-b border-slate-100 bg-[#0f172a] flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <ShieldAlert className="w-4 h-4 text-orange-500" />
                                <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-white">Critical Integrity Ledger</h2>
                            </div>
                            <div className="flex gap-2">
                                <span className="bg-orange-500/10 text-orange-500 text-[10px] px-2 py-0.5 rounded-sm border border-orange-500/20 font-black">{alertsData?.length || 0} DISCREPANCIES</span>
                            </div>
                        </div>
                        <table className="ent-table">
                            <thead>
                                <tr>
                                    <th>Signature</th>
                                    <th>Violation / Metric</th>
                                    <th>Source Node</th>
                                    <th>Severity</th>
                                    <th className="text-right">Execution</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {alertsData?.map((alert: any) => (
                                    <tr key={alert.id} className="group">
                                        <td className="font-mono text-[12px] font-black text-blue-600">AL-{alert.id}</td>
                                        <td>
                                            <p className="text-[13px] font-bold text-slate-900 uppercase leading-none">{alert.title}</p>
                                            <p className="text-[11px] text-slate-500 mt-1">{alert.message}</p>
                                        </td>
                                        <td className="text-[12px] font-black text-slate-600 uppercase">System Node</td>
                                        <td className="text-[12px] text-slate-500 font-medium">
                                            <span className={cn(
                                                "px-2 py-0.5 rounded text-[10px] font-black uppercase",
                                                alert.severity === 'Critical' ? "bg-red-500 text-white" :
                                                    alert.severity === 'High' ? "bg-orange-500 text-white" : "bg-blue-500 text-white"
                                            )}>
                                                {alert.severity}
                                            </span>
                                        </td>
                                        <td className="text-right">
                                            <button
                                                onClick={() => handleResolve(alert.id)}
                                                className="bg-slate-900 text-white text-[10px] font-black uppercase px-4 py-2 rounded-lg hover:bg-black transition-all active:scale-95"
                                            >
                                                Resolve
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {(!alertsData || alertsData.length === 0) && (
                                    <tr>
                                        <td colSpan={5} className="text-center py-12 text-slate-400 font-bold uppercase text-[10px] tracking-widest">
                                            Integrity Shield Active - No Discrepancies Detected
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Intelligent Activity Feed */}
                <div className="space-y-8">
                    <div className="ent-card overflow-hidden h-full flex flex-col">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white/50 backdrop-blur-sm sticky top-0 z-10">
                            <h3 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Activity className="w-4 h-4 text-emerald-500 animate-pulse" />
                                Live Protocol Log
                            </h3>
                            <button className="p-2 hover:bg-slate-50 rounded-full transition-colors">
                                <RefreshCcw className="w-3.5 h-3.5 text-slate-400" />
                            </button>
                        </div>
                        <div className="p-6 space-y-8 flex-1">
                            {recentEvents.map((event, i) => (
                                <div key={i} className="flex gap-4 relative">
                                    {i !== recentEvents.length - 1 && (
                                        <div className="absolute left-[7px] top-6 bottom-[-24px] w-px bg-slate-100"></div>
                                    )}
                                    <div className="mt-1.5 w-4 h-4 rounded-full border-2 border-slate-200 bg-white flex items-center justify-center z-10">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div>
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{event.type}</span>
                                            <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                                <Clock className="w-3 h-3" /> {event.date}
                                            </span>
                                        </div>
                                        <p className="text-[13px] font-black text-slate-900 leading-tight">{event.desc}</p>
                                        <p className="text-[11px] text-slate-500 mt-1 italic">Operator Signature: {event.actor}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-6 bg-slate-50/50 border-t border-slate-100">
                            <button className="w-full btn-secondary h-10 group">
                                System Audit Explorer <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>

                    {/* Quick Launch Panel */}
                    <div className="ent-card p-6 bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-xl shadow-blue-500/20">
                        <h3 className="text-[11px] font-black uppercase tracking-[0.3em] opacity-80 mb-6">Inventory Sync Node</h3>
                        <div className="space-y-4">
                            <p className="text-[13px] font-medium leading-relaxed opacity-90">
                                Synchronize with regional warehouses to ensure inventory accuracy and optimize stock distributed across global branches.
                            </p>
                            <button className="w-full bg-white text-blue-700 font-black uppercase text-[11px] h-12 rounded-lg hover:bg-slate-50 transition-all flex items-center justify-center gap-2 group">
                                <Zap className="w-4 h-4 fill-blue-700" />
                                Execute Inventory Sync
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
