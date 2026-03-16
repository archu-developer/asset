import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Wrench, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useGetSchedulesQuery } from '../../store/api/maintenanceApiSlice';

const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
    Upcoming: { color: 'bg-blue-100 text-blue-700 border-blue-200', icon: <Clock className="w-3 h-3" /> },
    Due: { color: 'bg-orange-100 text-orange-700 border-orange-200', icon: <AlertTriangle className="w-3 h-3" /> },
    Overdue: { color: 'bg-red-100 text-red-700 border-red-200', icon: <AlertTriangle className="w-3 h-3" /> },
    Completed: { color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <CheckCircle className="w-3 h-3" /> },
};

const MaintenanceSchedules = () => {
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const { data: schedules, isLoading } = useGetSchedulesQuery(
        statusFilter ? { status: statusFilter } : undefined
    );

    const filtered = schedules?.filter((s: any) =>
        s.assetName?.toLowerCase().includes(search.toLowerCase()) ||
        s.assetCode?.toLowerCase().includes(search.toLowerCase()) ||
        s.serialNumber?.toLowerCase().includes(search.toLowerCase()) ||
        s.assignedTechnician?.toLowerCase().includes(search.toLowerCase())
    ) || [];

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

    const actionableStatuses = ['Due', 'Overdue'];

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Maintenance Schedules</h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-primary-500" />
                        Preventive maintenance tracking
                    </p>
                </div>
                <button
                    onClick={() => navigate('/maintenance/schedules/create')}
                    className="flex items-center gap-2 px-5 h-10 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-lg shadow-slate-900/10"
                >
                    <Plus className="w-4 h-4" /> Add Schedule
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by asset, serial, technician..."
                        className="ent-input pl-10 w-full"
                    />
                </div>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="ent-input w-full sm:w-44">
                    <option value="">All Statuses</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Due">Due</option>
                    <option value="Overdue">Overdue</option>
                    <option value="Completed">Completed</option>
                </select>
            </div>

            {/* Content */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <Wrench className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">No maintenance schedules found</p>
                </div>
            ) : (
                <>
                    <div className="ent-table-container hidden md:block">
                        <table className="ent-table">
                            <thead>
                                <tr>
                                    <th>Asset</th>
                                    <th>Frequency</th>
                                    <th>Last Service</th>
                                    <th>Next Service</th>
                                    <th>Technician</th>
                                    <th className="text-center">Status</th>
                                    <th className="text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((s: any) => {
                                    const cfg = statusConfig[s.maintenanceStatus] || statusConfig['Upcoming'];
                                    const isActionable = actionableStatuses.includes(s.maintenanceStatus);
                                    return (
                                        <tr key={s.id} className={cn('hover:bg-slate-50/50 transition-colors', s.maintenanceStatus === 'Overdue' && 'bg-red-50/30')}>
                                            <td>
                                                <p className="text-xs font-bold text-slate-900">{s.assetName}</p>
                                                <p className="text-[10px] font-mono text-slate-400">{s.serialNumber || s.assetCode}</p>
                                            </td>
                                            <td className="text-xs text-slate-600">{s.maintenanceFrequency?.replace(/([A-Z])/g, ' $1').trim()}</td>
                                            <td className="text-xs text-slate-600">{fmtDate(s.lastServiceDate)}</td>
                                            <td className="text-xs text-slate-600">{fmtDate(s.nextServiceDate)}</td>
                                            <td className="text-xs text-slate-600">{s.assignedTechnician || '—'}</td>
                                            <td className="text-center">
                                                <span className={cn('ent-badge flex items-center gap-1 w-fit mx-auto', cfg.color)}>
                                                    {cfg.icon} {s.maintenanceStatus}
                                                </span>
                                            </td>
                                            <td className="text-right">
                                                {isActionable && (
                                                    <button
                                                        onClick={() => navigate(`/maintenance/schedules/${s.id}/complete`)}
                                                        className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-colors"
                                                    >
                                                        Complete
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden space-y-3">
                        {filtered.map((s: any) => {
                            const cfg = statusConfig[s.maintenanceStatus] || statusConfig['Upcoming'];
                            const isActionable = actionableStatuses.includes(s.maintenanceStatus);
                            return (
                                <div key={s.id} className={cn('ent-card p-4', s.maintenanceStatus === 'Overdue' && 'border-l-4 border-red-400')}>
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">{s.assetName}</p>
                                            <p className="text-[10px] font-mono text-slate-400">{s.serialNumber}</p>
                                        </div>
                                        <span className={cn('ent-badge flex items-center gap-1', cfg.color)}>
                                            {cfg.icon} {s.maintenanceStatus}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-1 text-xs text-slate-600 mb-3">
                                        <p><span className="text-slate-400">Frequency: </span>{s.maintenanceFrequency}</p>
                                        <p><span className="text-slate-400">Technician: </span>{s.assignedTechnician || '—'}</p>
                                        <p><span className="text-slate-400">Last: </span>{fmtDate(s.lastServiceDate)}</p>
                                        <p><span className="text-slate-400">Next: </span>{fmtDate(s.nextServiceDate)}</p>
                                    </div>
                                    {isActionable && (
                                        <button onClick={() => navigate(`/maintenance/schedules/${s.id}/complete`)} className="w-full py-2 bg-emerald-600 text-white rounded-lg text-xs font-black uppercase tracking-widest hover:bg-emerald-700">
                                            Complete Maintenance
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
};

export default MaintenanceSchedules;
