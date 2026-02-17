import {
    IndianRupee,
    BarChart3,
    Download,
    Activity,
    Landmark,
    ArrowUpRight
} from 'lucide-react';
import { useGetInventoryFinancialDashboardQuery } from '../../store/api/inventoryFinancialsApiSlice';
import { cn } from '../../utils/cn';

const FinancialAnalytics = () => {
    const { data: dashboard, isLoading } = useGetInventoryFinancialDashboardQuery(undefined);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs font-black text-slate-800 uppercase tracking-widest">Aggregating Financial Intelligence...</p>
                </div>
            </div>
        );
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount || 0);
    };

    return (
        <div className="space-y-8 animate-fade-in relative pb-12">
            {/* Header Hub */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Financial Intelligence</h1>
                    <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Landmark className="w-3.5 h-3.5 text-primary-500" />
                        Inventory Valuation / Sourcing & Ops Analytics
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex bg-white border border-slate-200 rounded-lg p-1">
                        <button className="px-4 py-1.5 rounded text-[10px] font-black uppercase tracking-wider bg-slate-900 text-white shadow-lg">Overview</button>
                        <button className="px-4 py-1.5 rounded text-[10px] font-black uppercase tracking-wider text-slate-800 hover:text-slate-900">Reports</button>
                    </div>
                    <button className="btn-secondary h-10 px-4 flex items-center gap-2">
                        <Download className="w-4 h-4" /> Export
                    </button>
                </div>
            </div>

            {/* KPI Stream */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="ent-card p-6 border-l-4 border-l-primary-500">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Spare Parts Inventory</span>
                        <span className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center text-primary-500">
                            <IndianRupee className="w-4 h-4" />
                        </span>
                    </div>
                    <p className="text-3xl font-black text-slate-900 tracking-tight">{formatCurrency(dashboard?.networkValuation)}</p>
                    <p className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
                        <Activity className="w-3 h-3" /> Real-time Valuation
                    </p>
                </div>

                <div className="ent-card p-6 border-l-4 border-l-purple-600">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Gross Revenue (YTD)</span>
                        <span className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
                            <BarChart3 className="w-4 h-4" />
                        </span>
                    </div>
                    <p className="text-3xl font-black text-slate-900 tracking-tight">{formatCurrency(dashboard?.totalRevenue)}</p>
                    <p className="text-[11px] font-bold text-slate-700 mt-1">
                        Synthesized Ledger Total
                    </p>
                </div>

                <div className="ent-card p-6 border-l-4 border-l-amber-500">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Portfolio Breadth</span>
                        <span className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
                            <Landmark className="w-4 h-4" />
                        </span>
                    </div>
                    <p className="text-3xl font-black text-slate-900 tracking-tight">{dashboard?.branchCount || 1}</p>
                    <p className="text-[11px] font-bold text-slate-700 mt-1">
                        Active Network Nodes
                    </p>
                </div>

                <div className="ent-card p-6 border-l-4 border-l-emerald-500 bg-[#020617] text-white">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Total units sold</span>
                        <span className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                            <Activity className="w-4 h-4" />
                        </span>
                    </div>
                    <p className="text-3xl font-black tracking-tight">{dashboard?.totalUnitsSold || 0}</p>
                    <p className="text-[11px] font-bold text-emerald-500 flex items-center gap-1 mt-1">
                        <ArrowUpRight className="w-3 h-3" /> Cumulative Volume
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Valuation Analysis Chart Area (CSS Mockup) */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="ent-card p-8 bg-white/60 relative overflow-hidden group">
                        <div className="flex items-center justify-between mb-8 relative z-10">
                            <div>
                                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Revenue velocity (Last 7 Days)</h3>
                                <p className="text-[11px] text-slate-800 font-bold uppercase tracking-widest mt-1">Rolling window fiscal performance</p>
                            </div>
                        </div>

                        {/* CSS Chart */}
                        <div className="h-64 flex items-end justify-between gap-4 px-4 relative z-10">
                            {dashboard?.revenueChart?.map((point: any, i: number) => (
                                <div key={i} className="flex-1 flex flex-col justify-end group/bar cursor-pointer">
                                    <div
                                        className="relative w-full rounded-t-sm bg-primary-500 transition-all duration-500 hover:bg-indigo-600"
                                        style={{ height: `${Math.min(100, (point.revenue / (Math.max(...dashboard.revenueChart.map((p: any) => p.revenue)) || 1)) * 100)}%` }}
                                    >
                                        <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] font-black px-2 py-1 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap shadow-xl">
                                            {formatCurrency(point.revenue)}
                                        </div>
                                    </div>
                                    <div className="h-4 border-t border-slate-200 mt-2 text-center">
                                        <span className="text-[8px] font-black text-slate-700 uppercase">{point.date}</span>
                                    </div>
                                </div>
                            )) || <div className="w-full text-center text-[10px] font-black uppercase text-slate-700">Initializing chart protocol...</div>}
                        </div>
                    </div>

                    {/* Top Valued Assets Table */}
                    <div className="ent-table-container">
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">High-Value Part Registry</h3>
                            <button className="text-[10px] font-bold text-primary-500 uppercase hover:text-primary-600">View All Valuation Reports</button>
                        </div>
                        <table className="ent-table">
                            <thead>
                                <tr>
                                    <th>Signature</th>
                                    <th>Identity</th>
                                    <th>Stock</th>
                                    <th>Unit Value</th>
                                    <th className="text-right">Total Capital</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dashboard?.topAssets?.map((asset: any) => (
                                    <tr key={asset.assetId} className="hover:bg-primary-50/20 transition-colors">
                                        <td className="font-mono text-[10px] font-black text-primary-500 uppercase tracking-tighter">{asset.assetCode}</td>
                                        <td className="font-black text-slate-900 uppercase text-[11px]">{asset.name}</td>
                                        <td className="text-[11px] font-bold text-slate-800">{asset.stockLevel} Units</td>
                                        <td className="text-[11px] font-black text-slate-800">₹{asset.currentValue?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                        <td className="text-right font-black text-slate-900 tabular-nums text-[12px]">{formatCurrency(asset.totalValue)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Side Intelligence */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="ent-card p-6 bg-slate-900 text-white">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] mb-6 opacity-70">Budget Utilization</h3>

                        <div className="space-y-6">
                            {[
                                { label: 'IT Infrastructure', val: 78, max: 100, color: 'bg-primary-500' },
                                { label: 'Logistics Fleet', val: 42, max: 100, color: 'bg-purple-500' },
                                { label: 'Facilities', val: 91, max: 100, color: 'bg-amber-500' },
                                { label: 'R&D Lab', val: 24, max: 100, color: 'bg-emerald-500' }
                            ].map((item, i) => (
                                <div key={i}>
                                    <div className="flex justify-between mb-2 text-[11px] font-bold uppercase tracking-wide">
                                        <span>{item.label}</span>
                                        <span>{item.val}%</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                                        <div className={cn("h-full rounded-full", item.color)} style={{ width: `${item.val}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 pt-6 border-t border-white/10">
                            <p className="text-[10px] text-slate-700 leading-relaxed">
                                <strong className="text-white">Alert:</strong> Facilities budget is approaching the fiscal hard-stop limit. Procurement lock expected in 14 days.
                            </p>
                        </div>
                    </div>

                    <div className="ent-card p-6 border-slate-200">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-700 mb-6">Cost Center Distribution</h3>
                        <div className="flex items-center justify-center py-8">
                            <div className="w-48 h-48 rounded-full border-[16px] border-slate-100 flex items-center justify-center relative">
                                <div className="absolute inset-0 border-[16px] border-primary-500 rounded-full border-l-transparent border-t-transparent -rotate-45" />
                                <div className="absolute inset-0 border-[16px] border-indigo-500 rounded-full border-l-transparent border-b-transparent border-r-transparent rotate-45" />
                                <div className="text-center">
                                    <p className="text-3xl font-black text-slate-900">{dashboard?.branchCount || 1}</p>
                                    <p className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Active Nodes</p>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-center">
                            <div className="p-3 bg-slate-50 rounded">
                                <p className="text-[12px] font-black text-primary-500">65%</p>
                                <p className="text-[9px] font-bold text-slate-700 uppercase">Operational</p>
                            </div>
                            <div className="p-3 bg-slate-50 rounded">
                                <p className="text-[12px] font-black text-indigo-500">35%</p>
                                <p className="text-[9px] font-bold text-slate-700 uppercase">Strategic</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FinancialAnalytics;
