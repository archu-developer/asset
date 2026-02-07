import {
    Users,
    UserPlus,
    Search,
    Shield,
    Activity,
    MoreHorizontal,
    Mail,
    Globe,
    Lock,
    Key,
    ShieldCheck,
    Filter,
} from 'lucide-react';
import { cn } from '../../utils/cn';

const UserList = () => {
    const users = [
        { id: 1, name: 'Admin User', email: 'admin@asset.hq', role: 'Super Admin', branch: 'London HQ', status: 'Active', lastActive: 'Just now', accessLevel: 'Global' },
        { id: 2, name: 'Sarah Jenkins', email: 's.jenkins@asset.hq', role: 'Branch Manager', branch: 'Singapore', status: 'Active', lastActive: '12m ago', accessLevel: 'Regional' },
        { id: 3, name: 'David Miller', email: 'd.miller@asset.hq', role: 'Operator', branch: 'San Francisco', status: 'Provisioning', lastActive: 'N/A', accessLevel: 'Local' },
        { id: 4, name: 'Emma Wilson', email: 'e.wilson@asset.hq', role: 'Operator', branch: 'Frankfurt', status: 'Active', lastActive: '2h ago', accessLevel: 'Local' },
    ];

    return (
        <div className="space-y-8 animate-fade-in relative pb-12">
            {/* Action Hub */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight text-slate-900">Identity Registry</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                        Privileged Access Management / Core Operators
                    </p>
                </div>
                <button className="btn-primary h-11 px-6 shadow-blue-500/20 group">
                    <UserPlus className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    Provision New Identity
                </button>
            </div>

            {/* Intelligent Filter Matrix */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by Identity Name, Email, or Assignable Node..."
                        className="ent-input pl-11 h-12 bg-white border-transparent focus:border-blue-500 shadow-sm"
                    />
                </div>
                <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
                    <button className="flex items-center gap-2 h-12 px-5 bg-white border border-slate-200 rounded-lg text-xs font-black text-slate-600 uppercase tracking-widest hover:border-blue-500 transition-colors">
                        <Filter className="w-3.5 h-3.5" /> Identity Filter
                    </button>
                    <div className="flex bg-white p-1 rounded-lg border border-slate-200">
                        <button className="p-2 bg-slate-100 rounded-md text-blue-600"><Users className="w-4 h-4" /></button>
                        <button className="p-2 text-slate-400 hover:text-slate-600"><Shield className="w-4 h-4" /></button>
                    </div>
                </div>
            </div>

            {/* Identity Grid Elevation */}
            <div className="ent-table-container">
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="px-8">Identity Signature</th>
                            <th>Role & Sovereignty</th>
                            <th>Organizational Node</th>
                            <th>Telemetric Sync</th>
                            <th>Current State</th>
                            <th className="text-right px-8">Authority</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => (
                            <tr key={user.id} className="hover:bg-blue-50/20 transition-colors group">
                                <td className="px-8 whitespace-nowrap">
                                    <div className="flex items-center gap-4">
                                        <div className="relative">
                                            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-600 border border-slate-200 shadow-sm group-hover:from-blue-600 group-hover:to-indigo-600 group-hover:text-white transition-all">
                                                <Users className="w-5 h-5" />
                                            </div>
                                            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center border border-slate-200 shadow-sm">
                                                <div className={cn("w-2 h-2 rounded-full", user.status === 'Active' ? 'bg-emerald-500' : 'bg-blue-500')} />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="font-black text-slate-950 text-[14px] leading-tight">{user.name}</p>
                                            <div className="flex items-center gap-1.5 mt-1">
                                                <Mail className="w-3 h-3 text-slate-400" />
                                                <span className="text-[11px] text-slate-500 font-bold">{user.email}</span>
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <Shield className="w-3.5 h-3.5 text-blue-600" />
                                            <span className="text-[13px] font-black text-slate-900">{user.role}</span>
                                        </div>
                                        <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1 ml-5">{user.accessLevel} Authority</span>
                                    </div>
                                </td>
                                <td>
                                    <div className="flex items-center gap-2 text-slate-600 uppercase font-black text-[10px] tracking-[0.1em]">
                                        <Globe className="w-3.5 h-3.5 text-slate-400" /> {user.branch}
                                    </div>
                                </td>
                                <td>
                                    <div className="flex flex-col">
                                        <span className="text-[12px] font-black text-slate-700">{user.lastActive}</span>
                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Last Activity Trace</span>
                                    </div>
                                </td>
                                <td>
                                    <span className={cn(
                                        "ent-badge",
                                        user.status === 'Active' ? "ent-badge-green" : "ent-badge-blue"
                                    )}>
                                        <Activity className="w-3.5 h-3.5 mr-1" />
                                        {user.status}
                                    </span>
                                </td>
                                <td className="text-right px-8">
                                    <div className="flex items-center justify-end gap-2">
                                        <button className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-400 hover:text-blue-600" title="Modify Permissions">
                                            <Lock className="w-4 h-4" />
                                        </button>
                                        <button className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-400 hover:text-blue-600" title="Reset Credentials">
                                            <Key className="w-4 h-4" />
                                        </button>
                                        <button className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-400 hover:text-slate-950">
                                            <MoreHorizontal className="w-5 h-5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Access Distribution Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                <div className="ent-card p-6 bg-[#020617] text-white border-white/10 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 blur-3xl rounded-full" />
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6">Security Baseline</h4>
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-[13px] font-bold">MFA Adoption</span>
                        <span className="text-[13px] font-black text-blue-400">100% Locked</span>
                    </div>
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-blue-600 h-full w-full" />
                    </div>
                </div>
                <div className="ent-card p-6 bg-white border-slate-200">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6">Provisioning Velocity</h4>
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-[13px] font-bold">New Identities (24h)</span>
                        <span className="text-[13px] font-black text-emerald-600">+12 Nodes</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full w-2/3" />
                    </div>
                </div>
                <div className="ent-card p-6 bg-white border-slate-200">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6">Role Heterogeneity</h4>
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-[13px] font-bold">Unique Permission Sets</span>
                        <span className="text-[13px] font-black text-indigo-600">42 Profiles</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-indigo-500 h-full w-1/2" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserList;
