import {
    TrendingUp,
    TrendingDown,
    Activity,
    IndianRupee,
    ShieldAlert,
    BarChart3,
    Wrench,
    Clock,
    CheckCircle2,
    Inbox,
    FileSearch,
    Gavel
} from 'lucide-react';
import { cn } from '../utils/cn';
import { useGetInventoryFinancialDashboardQuery } from '../store/api/inventoryFinancialsApiSlice';
import { useGetPipelineQuery } from '../store/services/serviceJobService';
import { useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

// Helper for smooth curve generation
const getControlPoint = (current: number[], previous: number[], next: number[], reverse?: boolean) => {
    const p = previous || current;
    const n = next || current;
    const smoothing = 0.2;
    const opp = (n[0] - p[0]) * smoothing;
    const adj = (n[1] - p[1]) * smoothing;
    return [
        current[0] + (reverse ? -opp : opp),
        current[1] + (reverse ? -adj : adj),
    ];
};

const RevenueChart = ({ data }: { data: any[] }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    if (!data || data.length === 0) return (
        <div className="h-64 flex items-center justify-center text-slate-700 font-bold text-xs uppercase tracking-widest">
            No Revenue Data Available
        </div>
    );

    const maxVal = useMemo(() => Math.max(...data.map(d => d.revenue)) * 1.2 || 100, [data]);

    const points = useMemo(() => data.map((d, i) => {
        const x = (i / (data.length - 1)) * 100;
        const y = 100 - (d.revenue / maxVal) * 100;
        return [x, y];
    }), [data, maxVal]);

    // Generate smooth path command
    const pathCommand = useMemo(() => {
        if (points.length === 0) return "";

        let d = `M ${points[0][0]},${points[0][1]}`;

        for (let i = 0; i < points.length - 1; i++) {
            const current = points[i];
            const next = points[i + 1];

            const cp1 = getControlPoint(current, points[i - 1], next);
            const cp2 = getControlPoint(next, current, points[i + 2], true);

            d += ` C ${cp1[0]},${cp1[1]} ${cp2[0]},${cp2[1]} ${next[0]},${next[1]}`;
        }
        return d;
    }, [points]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const width = rect.width;
        const index = Math.min(Math.max(Math.round((x / width) * (data.length - 1)), 0), data.length - 1);
        setHoveredIndex(index);
    };

    const handleMouseLeave = () => {
        setHoveredIndex(null);
    };

    return (
        <div
            ref={containerRef}
            className="relative h-72 w-full pt-6 pb-2 cursor-crosshair group select-none"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            {/* Background Grid Lines */}
            <div className="absolute inset-0 flex justify-between px-[2px] opacity-[0.03] pointer-events-none pb-8 pt-6">
                {data.map((_, i) => (
                    <div key={i} className="h-full w-px bg-slate-900" />
                ))}
            </div>

            {/* Main Graph Area */}
            <div className="absolute inset-x-0 top-6 bottom-8">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <defs>
                        <linearGradient id="revGradient" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.15" />
                            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                        </linearGradient>
                    </defs>

                    <path
                        d={`${pathCommand} L 100,150 L 0,150 Z`}
                        fill="url(#revGradient)"
                        className="transition-all duration-300"
                    />

                    <path
                        d={pathCommand}
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                        className="drop-shadow-sm"
                    />

                    {points.map((p, i) => {
                        const isHovered = i === hoveredIndex;
                        return (
                            <g key={i}>
                                <circle
                                    cx={p[0]}
                                    cy={p[1]}
                                    r={isHovered ? "3" : "0"}
                                    className="fill-white stroke-primary-500 stroke-2 transition-all duration-200"
                                    style={{ opacity: isHovered ? 1 : 0 }}
                                    vectorEffect="non-scaling-stroke"
                                />
                                {isHovered && (
                                    <circle
                                        cx={p[0]}
                                        cy={p[1]}
                                        r="6"
                                        className="fill-primary-500/20 animate-ping pointer-events-none"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                )}
                            </g>
                        );
                    })}
                </svg>
            </div>

            {/* Tooltip */}
            {hoveredIndex !== null && (
                <div
                    className="absolute top-0 z-50 pointer-events-none transition-all duration-100 ease-out"
                    style={{
                        left: `${(hoveredIndex / (data.length - 1)) * 100}%`,
                        transform: `translateX(${hoveredIndex === 0 ? '10%' : hoveredIndex === data.length - 1 ? '-110%' : '-50%'}) translateY(-20%)`
                    }}
                >
                    <div className="bg-white border border-slate-100 shadow-xl shadow-slate-200/50 rounded-xl p-3 min-w-[160px] flex flex-col gap-1 ring-1 ring-slate-400/5">
                        <div className="flex items-center justify-between border-b border-slate-50 pb-2 mb-1">
                            <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">{data[hoveredIndex].date}</span>
                            <div className="flex items-center gap-1 bg-emerald-50 px-1.5 py-0.5 rounded text-[9px] font-bold text-emerald-600">
                                <TrendingUp className="w-2.5 h-2.5" />
                                <span>+12.5%</span>
                            </div>
                        </div>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[9px] font-bold text-slate-700 uppercase mb-0.5">Revenue Generated</p>
                                <p className="text-xl font-black text-slate-800 tracking-tight">
                                    {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(data[hoveredIndex].revenue)}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="absolute top-full left-1/2 -translate-x-1/2 w-px h-16 bg-gradient-to-b from-primary-500/20 to-transparent"></div>
                </div>
            )}

            {/* X-Axis Labels */}
            <div className="absolute bottom-0 inset-x-0 flex justify-between px-[2px]">
                {data.map((d: any, i: number) => (
                    <div key={i} className="flex flex-col items-center gap-1 group/label">
                        <div className={cn(
                            "h-1.5 w-px transition-colors duration-300",
                            i === hoveredIndex ? "bg-primary-500" : "bg-slate-200"
                        )} />
                        <span className={cn(
                            "text-[9px] font-bold uppercase tracking-widest transition-colors duration-300",
                            i === hoveredIndex ? "text-primary-500 scale-110" : "text-slate-700"
                        )}>
                            {d.date}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

const Dashboard = () => {
    const navigate = useNavigate();
    const { data: financialData, isLoading: isFinancialLoading } = useGetInventoryFinancialDashboardQuery(undefined, {
        pollingInterval: 15000,
        refetchOnFocus: true,
        refetchOnReconnect: true,
        refetchOnMountOrArgChange: true,
    });

    const { data: pipeline = [], isLoading: isPipelineLoading } = useGetPipelineQuery(undefined, {
        pollingInterval: 10000
    });

    const isLoading = isFinancialLoading || isPipelineLoading;

    // Pipeline Analytics
    const pipelineStats = useMemo(() => {
        return {
            requested: pipeline.filter(j => j.status === 'Requested').length,
            received: pipeline.filter(j => j.status === 'Received').length,
            inspecting: pipeline.filter(j => j.status === 'Inspecting').length,
            decisionPending: pipeline.filter(j => j.status === 'DecisionPending').length,
            activeWork: pipeline.filter(j => ['Approved', 'Replaced', 'Returned'].includes(j.status)).length,
        };
    }, [pipeline]);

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
            label: 'Sold Units',
            value: isFinancialLoading ? '...' : (financialData?.totalUnitsSold || 0).toLocaleString(),
            change: 'Sold',
            trend: 'up',
            icon: TrendingUp,
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/10'
        },
        {
            label: 'Active Job Protocols',
            value: isPipelineLoading ? '...' : pipeline.filter(j => j.status !== 'Completed').length.toLocaleString(),
            change: 'Active',
            trend: 'neutral',
            icon: Wrench,
            color: 'text-indigo-500',
            bg: 'bg-indigo-500/10'
        },
        {
            label: 'Decision Pending',
            value: isPipelineLoading ? '...' : pipelineStats.decisionPending.toLocaleString(),
            change: 'Awaiting Actions',
            trend: 'down',
            icon: Gavel,
            color: 'text-orange-500',
            bg: 'bg-orange-500/10'
        },
    ];

    return (
        <div className="space-y-8 animate-fade-in pb-12">

            {/* High-Fidelity KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {kpis.map((kpi) => (
                    <div key={kpi.label}
                        onClick={() => kpi.label.includes('Job') || kpi.label.includes('Decision') ? navigate('/service-jobs') : null}
                        className={cn(
                            "ent-card p-4 md:p-6 group hover:border-primary-500/30 transition-all cursor-pointer",
                            (kpi.label.includes('Job') || kpi.label.includes('Decision')) && "hover:shadow-lg active:scale-[0.98]"
                        )}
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

            {/* Service Pipeline Overview */}
            <div className="ent-card overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.3em] flex items-center gap-2">
                        <Activity className="w-4 h-4 text-primary-500" />
                        Live Service Pipeline
                    </h3>
                    <button onClick={() => navigate('/service-jobs')} className="text-[10px] font-black text-primary-600 uppercase tracking-widest hover:underline">View All Protocols</button>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                                    <Inbox className="w-4 h-4" />
                                </div>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Requested</span>
                            </div>
                            <p className="text-2xl font-black text-slate-900">{pipelineStats.requested}</p>
                            <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-slate-400 rounded-full" style={{ width: `${(pipelineStats.requested / (pipeline.length || 1)) * 100}%` }} />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                                    <Clock className="w-4 h-4" />
                                </div>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Received</span>
                            </div>
                            <p className="text-2xl font-black text-slate-900">{pipelineStats.received}</p>
                            <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(pipelineStats.received / (pipeline.length || 1)) * 100}%` }} />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600">
                                    <FileSearch className="w-4 h-4" />
                                </div>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Inspecting</span>
                            </div>
                            <p className="text-2xl font-black text-slate-900">{pipelineStats.inspecting}</p>
                            <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-orange-500 rounded-full" style={{ width: `${(pipelineStats.inspecting / (pipeline.length || 1)) * 100}%` }} />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600">
                                    <Gavel className="w-4 h-4" />
                                </div>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Awaiting Decision</span>
                            </div>
                            <p className="text-2xl font-black text-slate-900">{pipelineStats.decisionPending}</p>
                            <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-purple-500 rounded-full" style={{ width: `${(pipelineStats.decisionPending / (pipeline.length || 1)) * 100}%` }} />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600">
                                    <CheckCircle2 className="w-4 h-4" />
                                </div>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Solutions</span>
                            </div>
                            <p className="text-2xl font-black text-slate-900">{pipelineStats.activeWork}</p>
                            <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(pipelineStats.activeWork / (pipeline.length || 1)) * 100}%` }} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Visual Analytics Hub & Low Stock Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 ent-card overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                        <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                            <BarChart3 className="w-4 h-4 text-primary-500" />
                            Revenue Performance Graph
                        </h3>
                        <button className="text-[10px] font-black text-primary-500 uppercase tracking-widest hover:underline">Last 7 Days</button>
                    </div>
                    <div className="p-4 md:p-8">
                        {(!financialData || isLoading) ? (
                            <div className="h-64 flex items-center justify-center">
                                <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : (
                            <RevenueChart data={financialData?.revenueChart || []} />
                        )}
                    </div>
                </div>

                {/* Low Stock Alerts Side Panel */}
                <div className="ent-card overflow-hidden h-full flex flex-col">
                    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-orange-50/30">
                        <h3 className="text-xs font-black text-orange-700 uppercase tracking-widest flex items-center gap-2">
                            <ShieldAlert className="w-4 h-4" />
                            Low Stock Alerts
                        </h3>
                        {financialData?.lowStockCount > 0 && (
                            <span className="bg-orange-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse">
                                CRITICAL
                            </span>
                        )}
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar max-h-[400px]">
                        {(!financialData || isFinancialLoading) ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : financialData?.lowStockItems?.length > 0 ? (
                            <div className="space-y-3">
                                {financialData.lowStockItems.map((item: any) => (
                                    <div key={item.id} className="p-3 bg-white border border-slate-100 rounded-xl hover:border-orange-200 transition-colors group">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-700 uppercase tracking-tight">{item.partNumber}</p>
                                                <p className="font-bold text-slate-950 text-xs mt-0.5 line-clamp-1">{item.partName}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[14px] font-black text-orange-600 tabular-nums">{item.stockLevel}</p>
                                                <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Left</p>
                                            </div>
                                        </div>
                                        <div className="mt-2 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-orange-500 rounded-full"
                                                style={{ width: `${Math.min((item.stockLevel / 10) * 100, 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <Activity className="w-8 h-8 text-emerald-500 mb-3 opacity-20" />
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Inventory Levels Healthy</p>
                            </div>
                        )}
                    </div>
                    {financialData?.lowStockItems?.length > 0 && (
                        <div className="p-4 border-t border-slate-50 bg-slate-50/20">
                            <button className="w-full py-2 bg-orange-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20">
                                Initiate Procurement
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
