import {
    GitBranch,
    Plus,
    Search,
    MapPin,
    Activity,
    Users,
    ArrowUpRight,
    Server,
    Globe,
    Zap,
    Filter
} from 'lucide-react';
import { cn } from '../../utils/cn';

const BranchList = () => {
    const branches = [
        { id: 'BR-001', name: 'Main Headquarters', territory: 'London, UK', capacity: '2,500 Nodes', status: 'Stable', workload: 82, region: 'Europe/London' },
        { id: 'BR-002', name: 'Regional Hub East', territory: 'Singapore', capacity: '1,200 Nodes', status: 'Stable', workload: 45, region: 'Asia/Singapore' },
        { id: 'BR-003', name: 'West Coast Node', territory: 'San Francisco, USA', capacity: '800 Nodes', status: 'Overloaded', workload: 96, region: 'US/Pacific' },
        { id: 'BR-004', name: 'EU Central Branch', territory: 'Frankfurt, GE', capacity: '1,500 Nodes', status: 'Maintenance', workload: 12, region: 'Europe/Berlin' },
    ];

    return (
        <div className="space-y-8 animate-fade-in relative pb-12">
            {/* Action Hub */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight text-slate-900">Territorial Infrastructure</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Globe className="w-3.5 h-3.5 text-blue-600" />
                        Edge Node Registry / Regional Matrix
                    </p>
                </div>
                <button className="btn-primary h-11 px-6 shadow-blue-500/20 group animate-pulse-subtle">
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                    Initialize New Node
                </button>
            </div>

            {/* Intelligent Filter Matrix */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by Node ID, Physical Location, or Territory..."
                        className="ent-input pl-11 h-12 bg-white border-transparent focus:border-blue-500 shadow-sm"
                    />
                </div>
                <button className="flex items-center gap-2 h-12 px-5 bg-white border border-slate-200 rounded-lg text-xs font-black text-slate-600 uppercase tracking-widest hover:border-blue-500 transition-colors">
                    <Filter className="w-3.5 h-3.5" /> Filter Matrix
                </button>
            </div>

            {/* Architectural Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {branches.map((branch) => (
                    <div key={branch.id} className="ent-card p-6 bg-white hover:border-blue-500/30 transition-all group flex flex-col justify-between h-[280px] relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-2xl rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-blue-500/10 transition-colors" />

                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-lg group-hover:bg-blue-600 transition-colors">
                                    <GitBranch className="w-5 h-5" />
                                </div>
                                <span className="font-mono text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 uppercase">{branch.id}</span>
                            </div>

                            <h3 className="text-lg font-black text-slate-950 tracking-tight leading-tight group-hover:text-blue-600 transition-colors">{branch.name}</h3>
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-bold uppercase mt-2 tracking-tight">
                                <MapPin className="w-3.5 h-3.5 text-blue-400" /> {branch.territory}
                            </div>
                        </div>

                        <div className="space-y-4 relative z-10 pt-6">
                            <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-tight">
                                <span className="text-slate-400">Node Load</span>
                                <span className={cn(
                                    branch.workload > 85 ? "text-red-500" : "text-blue-600"
                                )}>{branch.workload}%</span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden shadow-inner">
                                <div
                                    className={cn(
                                        "h-full rounded-full transition-all duration-1000",
                                        branch.workload > 85 ? "bg-red-500" : "bg-blue-600"
                                    )}
                                    style={{ width: `${branch.workload}%` }}
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Server className="w-3.5 h-3.5 text-slate-400" />
                                    <span className="text-[12px] font-bold text-slate-700">{branch.capacity}</span>
                                </div>
                                <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors group/btn">
                                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover/btn:text-blue-600 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-all" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Initialize Node Placeholder */}
                <button className="ent-card p-6 border-dashed border-2 border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center gap-3 hover:border-blue-500 hover:bg-white transition-all group overflow-hidden h-[280px]">
                    <div className="w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 group-hover:border-blue-200 transition-all">
                        <Plus className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[12px] font-black text-slate-900 uppercase tracking-[0.2em]">Deploy Edge Node</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Expansion Phase Active</p>
                    </div>
                </button>
            </div>

            {/* Performance Ledger Overlay */}
            <div className="ent-table-container">
                <div className="px-8 py-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                    <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.3em] flex items-center gap-2">
                        <Zap className="w-4 h-4 text-blue-600" />
                        Real-Time Node Telemetry
                    </h3>
                    <span className="text-[10px] font-black bg-emerald-500/10 text-emerald-600 px-3 py-1 rounded-full border border-emerald-500/20 uppercase tracking-widest">Network Synchronized</span>
                </div>
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="px-8">Node Identifier</th>
                            <th>Active Territory</th>
                            <th>Local Authority</th>
                            <th>Protocol State</th>
                            <th className="text-right px-8">Connectivity</th>
                        </tr>
                    </thead>
                    <tbody>
                        {branches.map((branch) => (
                            <tr key={branch.id} className="hover:bg-blue-50/20 transition-colors">
                                <td className="px-8 font-mono text-[12px] font-black text-blue-600 uppercase tabular-nums">{branch.id}</td>
                                <td className="text-[13px] font-bold text-slate-900">{branch.name}</td>
                                <td>
                                    <div className="flex items-center gap-2">
                                        <Users className="w-3.5 h-3.5 text-slate-400" />
                                        <span className="text-[12px] font-bold text-slate-700">Regional Admin Team</span>
                                    </div>
                                </td>
                                <td>
                                    <span className={cn(
                                        "ent-badge",
                                        branch.status === 'Stable' ? "ent-badge-green" :
                                            branch.status === 'Maintenance' ? "ent-badge-orange" : "ent-badge-red"
                                    )}>
                                        <Activity className="w-3.5 h-3.5 mr-1" />
                                        {branch.status}
                                    </span>
                                </td>
                                <td className="text-right px-8">
                                    <div className="flex items-center justify-end gap-1">
                                        {[1, 2, 3, 4, 5].map(i => (
                                            <div key={i} className={`w-1.5 h-4 rounded-full ${i <= (branch.workload < 50 ? 5 : branch.workload < 90 ? 3 : 1) ? 'bg-blue-500' : 'bg-slate-200'}`} />
                                        ))}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default BranchList;
