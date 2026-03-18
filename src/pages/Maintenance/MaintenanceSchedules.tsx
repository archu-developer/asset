import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Wrench, AlertTriangle, CheckCircle, Clock, IndianRupee, X, Loader2, CreditCard } from 'lucide-react';
import { cn } from '../../utils/cn';
import {
    useGetSchedulesQuery,
    useDeleteScheduleMutation,
    useGetBillingSchedulesQuery,
    useGenerateBillingScheduleMutation,
    useMarkBillingPaidMutation,
} from '../../store/api/maintenanceApiSlice';
import { useToast } from '../../context/ToastContext';

const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
    Upcoming: { color: 'bg-blue-100 text-blue-700 border-blue-200', icon: <Clock className="w-3 h-3" /> },
    Due: { color: 'bg-orange-100 text-orange-700 border-orange-200', icon: <AlertTriangle className="w-3 h-3" /> },
    Overdue: { color: 'bg-red-100 text-red-700 border-red-200', icon: <AlertTriangle className="w-3 h-3" /> },
    Completed: { color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <CheckCircle className="w-3 h-3" /> },
};

const BillingModal = ({ schedule, onClose }: { schedule: any; onClose: () => void }) => {
    const { addToast } = useToast();
    const [installments, setInstallments] = useState('');
    const { data: billings, isLoading: loadingBillings } = useGetBillingSchedulesQuery(schedule.id);
    const [generateBilling, { isLoading: generating }] = useGenerateBillingScheduleMutation();
    const [markPaid, { isLoading: paying }] = useMarkBillingPaidMutation();

    const handleGenerate = async () => {
        if (!installments || Number(installments) < 1) {
            addToast('Enter a valid number of installments', 'error');
            return;
        }
        try {
            await generateBilling({ scheduleId: schedule.id, numberOfInstallments: Number(installments) }).unwrap();
            addToast('Billing schedule generated', 'success');
            setInstallments('');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to generate', 'error');
        }
    };

    const handleMarkPaid = async (billingId: number) => {
        try {
            await markPaid(billingId).unwrap();
            addToast('Payment marked as paid', 'success');
        } catch {
            addToast('Failed to mark paid', 'error');
        }
    };

    const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const fmtCurrency = (n: number) => n.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <div>
                        <h3 className="text-sm font-black text-slate-900">Billing Schedule</h3>
                        <p className="text-[10px] text-slate-500">{schedule.assetName} · {schedule.serialNumber}</p>
                    </div>
                    <button onClick={onClose} className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50">
                        <X className="w-4 h-4 text-slate-500" />
                    </button>
                </div>

                {/* Service cost info */}
                <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
                    <IndianRupee className="w-4 h-4 text-slate-500" />
                    <span className="text-xs text-slate-600">
                        Service Cost: <strong>{fmtCurrency(schedule.serviceCost || 0)}</strong>
                        {' · '}Frequency: <strong>{schedule.maintenanceFrequency?.replace(/([A-Z])/g, ' $1').trim()}</strong>
                    </span>
                </div>

                {/* Generate section */}
                <div className="px-6 py-4 border-b border-slate-100">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Generate Payment Schedule</p>
                    <div className="flex items-center gap-2">
                        <input
                            type="number"
                            value={installments}
                            onChange={e => setInstallments(e.target.value)}
                            placeholder="No. of installments"
                            min="1"
                            className="ent-input flex-1 text-sm"
                        />
                        <button
                            onClick={handleGenerate}
                            disabled={generating}
                            className="px-4 h-10 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-all flex items-center gap-2 shrink-0"
                        >
                            {generating ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Generate'}
                        </button>
                    </div>
                    {schedule.serviceCost > 0 && installments && Number(installments) > 0 && (
                        <p className="text-[10px] text-slate-500 mt-1">
                            Each installment: {fmtCurrency(Math.round(schedule.serviceCost / Number(installments)))}
                        </p>
                    )}
                </div>

                {/* Billing list */}
                <div className="flex-1 overflow-y-auto">
                    {loadingBillings ? (
                        <div className="flex items-center justify-center py-10">
                            <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : !billings || billings.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 text-center">
                            <CreditCard className="w-10 h-10 text-slate-200 mb-3" />
                            <p className="text-xs font-bold text-slate-400">No billing schedule yet</p>
                            <p className="text-[10px] text-slate-400 mt-1">Generate one above</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-50">
                            {billings.map((b: any) => {
                                const isOverdue = new Date(b.dueDate) < new Date() && b.status === 'Pending';
                                return (
                                    <div key={b.id} className={cn(
                                        'flex items-center justify-between px-6 py-3',
                                        b.status === 'Paid' ? 'opacity-60' : isOverdue ? 'bg-red-50' : ''
                                    )}>
                                        <div>
                                            <p className="text-xs font-bold text-slate-900">#{b.installmentNumber} · {fmtDate(b.dueDate)}</p>
                                            <p className="text-[10px] text-slate-500">{fmtCurrency(b.amount)}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={cn('text-[9px] font-black px-2 py-0.5 rounded-full',
                                                b.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                                                isOverdue ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700')}>
                                                {isOverdue ? 'OVERDUE' : b.status.toUpperCase()}
                                            </span>
                                            {b.status !== 'Paid' && (
                                                <button
                                                    onClick={() => handleMarkPaid(b.id)}
                                                    disabled={paying}
                                                    className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-[9px] font-black uppercase hover:bg-emerald-700 transition-colors"
                                                >
                                                    Mark Paid
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const MaintenanceSchedules = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [deleteTarget, setDeleteTarget] = useState<any>(null);
    const [billingTarget, setBillingTarget] = useState<any>(null);

    const { data: schedules, isLoading } = useGetSchedulesQuery(
        statusFilter ? { status: statusFilter } : undefined
    );
    const [deleteSchedule, { isLoading: deleting }] = useDeleteScheduleMutation();

    const filtered = schedules?.filter((s: any) =>
        s.assetName?.toLowerCase().includes(search.toLowerCase()) ||
        s.serialNumber?.toLowerCase().includes(search.toLowerCase()) ||
        s.assignedTechnician?.toLowerCase().includes(search.toLowerCase())
    ) || [];

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
    const fmtCurrency = (n: number) => n > 0 ? n.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }) : '—';

    const handleDelete = async () => {
        if (!deleteTarget) return;
        try {
            await deleteSchedule(deleteTarget.id).unwrap();
            addToast('Schedule deleted', 'success');
            setDeleteTarget(null);
        } catch {
            addToast('Failed to delete', 'error');
        }
    };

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
                                    <th>Service Cost</th>
                                    <th>Technician</th>
                                    <th className="text-center">Status</th>
                                    <th className="text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((s: any) => {
                                    const cfg = statusConfig[s.status] || statusConfig['Upcoming'];
                                    return (
                                        <tr key={s.id} className={cn('hover:bg-slate-50/50 transition-colors', s.status === 'Overdue' && 'bg-red-50/30')}>
                                            <td>
                                                <p className="text-xs font-bold text-slate-900">{s.assetName}</p>
                                                <p className="text-[10px] font-mono text-slate-400">{s.serialNumber}</p>
                                            </td>
                                            <td className="text-xs text-slate-600">{s.maintenanceFrequency?.replace(/([A-Z])/g, ' $1').trim()}</td>
                                            <td className="text-xs text-slate-600">{fmtDate(s.lastServiceDate)}</td>
                                            <td className="text-xs text-slate-600">{fmtDate(s.nextServiceDate)}</td>
                                            <td className="text-xs font-bold text-slate-700">{fmtCurrency(s.serviceCost)}</td>
                                            <td className="text-xs text-slate-600">{s.assignedTechnician || '—'}</td>
                                            <td className="text-center">
                                                <span className={cn('ent-badge flex items-center gap-1 w-fit mx-auto', cfg.color)}>
                                                    {cfg.icon} {s.status}
                                                </span>
                                            </td>
                                            <td className="text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {(s.status === 'Due' || s.status === 'Overdue') && (
                                                        <button
                                                            onClick={() => navigate(`/maintenance/schedules/${s.id}/complete`)}
                                                            className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-colors"
                                                        >
                                                            Complete
                                                        </button>
                                                    )}
                                                    {s.serviceCost > 0 && (
                                                        <button
                                                            onClick={() => setBillingTarget(s)}
                                                            className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-colors"
                                                        >
                                                            Billing
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => setDeleteTarget(s)}
                                                        className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-red-100 transition-colors"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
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
                            const cfg = statusConfig[s.status] || statusConfig['Upcoming'];
                            return (
                                <div key={s.id} className={cn('ent-card p-4', s.status === 'Overdue' && 'border-l-4 border-red-400')}>
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">{s.assetName}</p>
                                            <p className="text-[10px] font-mono text-slate-400">{s.serialNumber}</p>
                                        </div>
                                        <span className={cn('ent-badge flex items-center gap-1', cfg.color)}>
                                            {cfg.icon} {s.status}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-1 text-xs text-slate-600 mb-3">
                                        <p><span className="text-slate-400">Frequency: </span>{s.maintenanceFrequency}</p>
                                        <p><span className="text-slate-400">Technician: </span>{s.assignedTechnician || '—'}</p>
                                        <p><span className="text-slate-400">Last: </span>{fmtDate(s.lastServiceDate)}</p>
                                        <p><span className="text-slate-400">Next: </span>{fmtDate(s.nextServiceDate)}</p>
                                        {s.serviceCost > 0 && <p className="col-span-2"><span className="text-slate-400">Cost: </span><strong>{fmtCurrency(s.serviceCost)}</strong></p>}
                                    </div>
                                    <div className="flex gap-2">
                                        {(s.status === 'Due' || s.status === 'Overdue') && (
                                            <button onClick={() => navigate(`/maintenance/schedules/${s.id}/complete`)} className="flex-1 py-2 bg-emerald-600 text-white rounded-lg text-xs font-black uppercase hover:bg-emerald-700">
                                                Complete
                                            </button>
                                        )}
                                        {s.serviceCost > 0 && (
                                            <button onClick={() => setBillingTarget(s)} className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-xs font-black uppercase hover:bg-indigo-700">
                                                Billing
                                            </button>
                                        )}
                                        <button onClick={() => setDeleteTarget(s)} className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-black uppercase hover:bg-red-100">
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            {/* Delete Confirmation Modal */}
            {deleteTarget && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
                        <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-4">
                            <AlertTriangle className="w-6 h-6 text-red-600" />
                        </div>
                        <h3 className="text-base font-black text-slate-900 mb-1">Delete Schedule?</h3>
                        <p className="text-xs text-slate-500 mb-6">
                            This will permanently delete the maintenance schedule for <strong>{deleteTarget.assetName}</strong>.
                        </p>
                        <div className="flex gap-3">
                            <button onClick={handleDelete} disabled={deleting} className="flex-1 h-10 bg-red-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-700 transition-colors flex items-center justify-center gap-2">
                                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete'}
                            </button>
                            <button onClick={() => setDeleteTarget(null)} className="flex-1 h-10 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50">Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Billing Modal */}
            {billingTarget && (
                <BillingModal schedule={billingTarget} onClose={() => setBillingTarget(null)} />
            )}
        </div>
    );
};

export default MaintenanceSchedules;
