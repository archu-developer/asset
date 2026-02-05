/** @jsxImportSource react */
import {
    Package,
    Hash,
    GitBranch,
    AlertCircle,
    TrendingUp,
    ArrowUpRight,
    Clock,
    CheckCircle2,
    Calendar,
    Filter
} from 'lucide-react';
import { cn } from '../utils/cn.ts';

const Dashboard = () => {
    const stats = [
        { name: 'Total Inventory', value: '1,280', icon: Package, color: 'text-blue-600', bg: 'bg-blue-50', change: '+2.5%', trend: 'up' },
        { name: 'Active Nodes', value: '450', icon: Hash, color: 'text-emerald-600', bg: 'bg-emerald-50', change: '+12 unidades', trend: 'up' },
        { name: 'Operational Branches', value: '12', icon: GitBranch, color: 'text-indigo-600', bg: 'bg-indigo-50', change: 'Stable', trend: 'neutral' },
        { name: 'System Alerts', value: '8', icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50', change: '-2 this week', trend: 'down' },
    ];

    const recentActivities = [
        { id: 1, type: 'Deployment', asset: 'MacBook Pro M3 - 14"', user: 'Tech Ops', time: '2 hours ago', status: 'Success' },
        { id: 2, type: 'Maintenance', asset: 'Dell PowerEdge R760', user: 'Infrastructure', time: '5 hours ago', status: 'Pending' },
        { id: 3, type: 'Archived', asset: 'iPhone 13 Enterprise', user: 'Asset Admin', time: '1 day ago', status: 'Notice' },
        { id: 4, type: 'Deployment', asset: 'Logitech MX Master 3S', user: 'Remote Support', time: '1 day ago', status: 'Success' },
    ];

    return (
        <div className="space-y-10 animate-fade-in">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200/60">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Executive Overview</h1>
                    <p className="text-slate-500 mt-1 font-medium italic">Operational metrics for global asset infrastructure</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="btn-secondary text-xs flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Last 30 Days
                    </button>
                    <button className="btn-primary text-xs flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        Generate Report
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div key={stat.name} className="enterprise-card p-6 enterprise-card-hover group">
                        <div className="flex items-start justify-between">
                            <div className={cn("p-3 rounded-xl transition-all duration-300", stat.bg)}>
                                <stat.icon className={cn("w-6 h-6", stat.color)} />
                            </div>
                            <span className={cn(
                                "text-[10px] font-bold px-2 py-1 rounded-md flex items-center gap-1",
                                stat.trend === 'up' ? "bg-emerald-50 text-emerald-700" :
                                    stat.trend === 'down' ? "bg-red-50 text-red-700" : "bg-slate-50 text-slate-700"
                            )}>
                                {stat.trend === 'up' && <ArrowUpRight className="w-3 h-3" />}
                                {stat.change}
                            </span>
                        </div>
                        <div className="mt-5">
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">{stat.name}</p>
                            <h3 className="text-2xl font-bold mt-1 text-slate-900 tabular-nums">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                {/* Recent Activity Table */}
                <div className="xl:col-span-8 enterprise-card overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                        <div className="flex items-center gap-2 text-slate-900">
                            <Clock className="w-5 h-5 text-blue-600" />
                            <h3 className="font-bold">Recent System Activity</h3>
                        </div>
                        <button className="text-xs font-bold text-blue-600 hover:text-blue-700 uppercase tracking-widest transition-colors flex items-center gap-1">
                            Full Log <ArrowUpRight className="w-3 h-3" />
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50/10 text-slate-500 text-[10px] font-bold uppercase tracking-widest border-b border-slate-100">
                                    <th className="px-6 py-4">Transaction</th>
                                    <th className="px-6 py-4">Asset Identification</th>
                                    <th className="px-6 py-4">Authorizer</th>
                                    <th className="px-6 py-4">Timing</th>
                                    <th className="px-6 py-4 text-center">Outcome</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {recentActivities.map((activity) => (
                                    <tr key={activity.id} className="hover:bg-slate-50/80 transition-colors group cursor-pointer">
                                        <td className="px-6 py-4 text-sm font-semibold text-slate-700">{activity.type}</td>
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-bold text-slate-900">{activity.asset}</p>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600 font-medium">{activity.user}</td>
                                        <td className="px-6 py-4 text-sm text-slate-500">{activity.time}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-center">
                                                <span className={cn(
                                                    "badge",
                                                    activity.status === 'Success' ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                                                        activity.status === 'Pending' ? "bg-amber-50 text-amber-700 border-amber-100" :
                                                            "bg-blue-50 text-blue-700 border-blue-100"
                                                )}>
                                                    {activity.status}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right Sidebar: Quick Actions & Alerts */}
                <div className="xl:col-span-4 space-y-6">
                    <div className="enterprise-card p-6 bg-slate-900 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <CheckCircle2 className="w-24 h-24" />
                        </div>
                        <h3 className="text-lg font-bold mb-2">System Integrity</h3>
                        <p className="text-slate-400 text-sm leading-relaxed mb-6">Your asset database is currently synchronized with all branches.</p>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-slate-500 font-bold uppercase tracking-widest">Global Sync Status</span>
                                <span className="text-emerald-400 font-bold">100% Secure</span>
                            </div>
                            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-emerald-500 h-full w-full"></div>
                            </div>
                        </div>
                    </div>

                    <div className="enterprise-card p-6">
                        <div className="flex items-center gap-2 mb-6 text-slate-900 border-b border-slate-100 pb-4">
                            <AlertCircle className="w-5 h-5 text-amber-600" />
                            <h3 className="font-bold">Urgent Alerts</h3>
                        </div>
                        <div className="space-y-5">
                            <div className="flex gap-4 p-3 rounded-xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 cursor-pointer">
                                <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
                                    <AlertCircle className="w-5 h-5 text-red-600" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900">Overdue Warranty</p>
                                    <p className="text-xs text-slate-500 mt-1 uppercase tracking-tight font-medium">SRV-740-HQ • 12 Days Left</p>
                                </div>
                            </div>
                            <div className="flex gap-4 p-3 rounded-xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 cursor-pointer">
                                <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
                                    <Filter className="w-5 h-5 text-amber-600" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900">Compliance Review</p>
                                    <p className="text-xs text-slate-500 mt-1 uppercase tracking-tight font-medium">Branch #04 • Pending Audit</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
