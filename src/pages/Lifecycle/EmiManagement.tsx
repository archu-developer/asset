import { useState } from 'react';
import { useGetAllEmiSchedulesQuery, useCreateEmiScheduleMutation, useRecordEmiPaymentMutation, useApplyEmiPenaltyMutation } from '../../store/api/emiApiSlice';
import { useGetAssetUnitsQuery } from '../../store/api/assetLifecycleApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../utils/cn';
import { Plus, CreditCard, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';

const EmiManagement = () => {
    const { addToast } = useToast();
    const { user } = useSelector((state: RootState) => state.auth);
    const isAdmin = user?.scope === 'GLOBAL';
    const [statusFilter, setStatusFilter] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [expandedSchedule, setExpandedSchedule] = useState<number | null>(null);

    const { data: schedules, isLoading } = useGetAllEmiSchedulesQuery(statusFilter || undefined);
    const { data: units } = useGetAssetUnitsQuery(undefined);
    const { data: branches } = useGetBranchesQuery(undefined);
    const [createSchedule] = useCreateEmiScheduleMutation();
    const [recordPayment] = useRecordEmiPaymentMutation();
    const [applyPenalty] = useApplyEmiPenaltyMutation();

    const [form, setForm] = useState({ assetUnitId: '', branchId: '', totalInstallments: '', totalAmount: '' });

    const handleCreate = async () => {
        try {
            await createSchedule({
                assetUnitId: Number(form.assetUnitId),
                branchId: Number(form.branchId),
                totalInstallments: Number(form.totalInstallments),
                totalAmount: Number(form.totalAmount),
            }).unwrap();
            addToast('EMI schedule created', 'success');
            setShowCreateModal(false);
            setForm({ assetUnitId: '', branchId: '', totalInstallments: '', totalAmount: '' });
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to create schedule', 'error');
        }
    };

    const handlePay = async (scheduleId: number, paymentId: number) => {
        try {
            await recordPayment({ scheduleId, paymentId }).unwrap();
            addToast('Payment recorded', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to record payment', 'error');
        }
    };

    const handleApplyPenalty = async (paymentId: number) => {
        const amount = prompt('Enter penalty amount:');
        if (!amount) return;
        try {
            await applyPenalty({ paymentId, penaltyAmount: Number(amount) }).unwrap();
            addToast('Penalty applied', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to apply penalty', 'error');
        }
    };

    const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const fmtCurrency = (n: number) => n?.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-black text-slate-900">EMI Schedules</h1>
                    <p className="text-xs font-bold text-slate-500 mt-1">{schedules?.length || 0} schedules</p>
                </div>
                {isAdmin && (
                    <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center gap-2 text-xs px-4 py-2">
                        <Plus className="w-4 h-4" /> New EMI
                    </button>
                )}
            </div>

            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="ent-input">
                <option value="">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="Defaulted">Defaulted</option>
            </select>

            <div className="space-y-4">
                {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : !schedules?.length ? (
                    <div className="ent-card flex flex-col items-center justify-center py-16">
                        <CreditCard className="w-10 h-10 text-slate-300 mb-3" />
                        <p className="text-sm font-bold text-slate-400">No EMI schedules</p>
                    </div>
                ) : (
                    schedules.map((emi: any) => (
                        <div key={emi.id} className="ent-card overflow-hidden">
                            <button onClick={() => setExpandedSchedule(expandedSchedule === emi.id ? null : emi.id)}
                                className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50/50 transition">
                                <div className="flex items-center gap-4">
                                    <div>
                                        <p className="text-xs font-bold text-slate-900">{emi.assetName}</p>
                                        <p className="text-[10px] text-slate-400 font-mono">{emi.serialNumber} · {emi.branchName}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-right">
                                        <p className="text-xs font-bold">{fmtCurrency(emi.monthlyAmount)}/mo</p>
                                        <p className="text-[10px] text-slate-400">{emi.paidCount}/{emi.totalInstallments} paid</p>
                                    </div>
                                    {emi.overdueCount > 0 && (
                                        <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full">
                                            <AlertTriangle className="w-3 h-3" /> {emi.overdueCount} overdue
                                        </span>
                                    )}
                                    <span className={cn("text-[10px] font-black px-2 py-0.5 rounded-full",
                                        emi.status === 'Active' ? 'bg-blue-100 text-blue-700' :
                                        emi.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                                        'bg-red-100 text-red-700')}>
                                        {emi.status}
                                    </span>
                                    {expandedSchedule === emi.id ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                                </div>
                            </button>

                            {expandedSchedule === emi.id && (
                                <div className="border-t border-slate-100">
                                    <div className="px-6 py-3 bg-slate-50/50 grid grid-cols-4 gap-4 text-[10px]">
                                        <div><span className="text-slate-400">Total Amount:</span> <span className="font-bold">{fmtCurrency(emi.totalAmount)}</span></div>
                                        <div><span className="text-slate-400">Total Paid:</span> <span className="font-bold text-emerald-600">{fmtCurrency(emi.totalPaid)}</span></div>
                                        <div><span className="text-slate-400">Pending:</span> <span className="font-bold text-orange-600">{fmtCurrency(emi.totalPending)}</span></div>
                                        <div><span className="text-slate-400">Progress:</span> <span className="font-bold">{Math.round((emi.paidCount / emi.totalInstallments) * 100)}%</span></div>
                                    </div>
                                    <table className="w-full text-xs">
                                        <thead>
                                            <tr className="bg-slate-50">
                                                <th className="px-4 py-2 text-left font-bold text-slate-500">#</th>
                                                <th className="px-4 py-2 text-left font-bold text-slate-500">Due Date</th>
                                                <th className="px-4 py-2 text-right font-bold text-slate-500">Amount</th>
                                                <th className="px-4 py-2 text-right font-bold text-slate-500">Penalty</th>
                                                <th className="px-4 py-2 text-center font-bold text-slate-500">Status</th>
                                                {isAdmin && <th className="px-4 py-2 text-center font-bold text-slate-500">Action</th>}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {emi.payments?.map((p: any) => (
                                                <tr key={p.id} className={cn(
                                                    p.status === 'Overdue' ? 'bg-red-50' : p.status === 'Paid' ? 'bg-emerald-50/30' : '')}>
                                                    <td className="px-4 py-2 font-bold">{p.installmentNumber}</td>
                                                    <td className="px-4 py-2">{fmtDate(p.dueDate)}</td>
                                                    <td className="px-4 py-2 text-right font-mono">{fmtCurrency(p.amount)}</td>
                                                    <td className="px-4 py-2 text-right font-mono text-red-600">{p.penaltyAmount > 0 ? fmtCurrency(p.penaltyAmount) : '—'}</td>
                                                    <td className="px-4 py-2 text-center">
                                                        <span className={cn("text-[9px] font-black px-2 py-0.5 rounded-full",
                                                            p.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                                                            p.status === 'Overdue' ? 'bg-red-100 text-red-700' :
                                                            'bg-yellow-100 text-yellow-700')}>
                                                            {p.status}
                                                        </span>
                                                    </td>
                                                    {isAdmin && (
                                                        <td className="px-4 py-2 text-center">
                                                            {p.status !== 'Paid' && (
                                                                <div className="flex items-center justify-center gap-2">
                                                                    <button onClick={() => handlePay(emi.id, p.id)}
                                                                        className="text-[10px] font-bold text-emerald-600 hover:underline">Pay</button>
                                                                    {p.status === 'Overdue' && (
                                                                        <button onClick={() => handleApplyPenalty(p.id)}
                                                                            className="text-[10px] font-bold text-red-500 hover:underline">Penalty</button>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </td>
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center" onClick={() => setShowCreateModal(false)}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6" onClick={e => e.stopPropagation()}>
                        <h3 className="text-sm font-black text-slate-900 mb-4">Create EMI Schedule</h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Asset Unit *</label>
                                <select value={form.assetUnitId} onChange={e => setForm(f => ({ ...f, assetUnitId: e.target.value }))} className="ent-input mt-1 w-full">
                                    <option value="">Select asset</option>
                                    {units?.map((u: any) => <option key={u.id} value={u.id}>{u.serialNumber} — {u.assetName}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Branch *</label>
                                <select value={form.branchId} onChange={e => setForm(f => ({ ...f, branchId: e.target.value }))} className="ent-input mt-1 w-full">
                                    <option value="">Select branch</option>
                                    {branches?.filter((b: any) => b.organizationType !== 'MainBranch' && b.organizationType !== 'Main')
                                        .map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500 uppercase">Total Installments *</label>
                                    <input type="number" value={form.totalInstallments} onChange={e => setForm(f => ({ ...f, totalInstallments: e.target.value }))} className="ent-input mt-1 w-full" min="1" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500 uppercase">Total Amount *</label>
                                    <input type="number" value={form.totalAmount} onChange={e => setForm(f => ({ ...f, totalAmount: e.target.value }))} className="ent-input mt-1 w-full" placeholder="0.00" />
                                </div>
                            </div>
                            {form.totalInstallments && form.totalAmount && (
                                <p className="text-xs text-slate-500 bg-slate-50 p-2 rounded">
                                    Monthly: <span className="font-bold">{fmtCurrency(Number(form.totalAmount) / Number(form.totalInstallments))}</span>
                                </p>
                            )}
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button onClick={() => setShowCreateModal(false)} className="flex-1 py-2 bg-slate-100 rounded-lg text-xs font-bold text-slate-600">Cancel</button>
                            <button onClick={handleCreate}
                                disabled={!form.assetUnitId || !form.branchId || !form.totalInstallments || !form.totalAmount}
                                className="flex-1 py-2 btn-primary text-xs font-bold disabled:opacity-50">
                                Create Schedule
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmiManagement;
