import { useState } from 'react';
import { useGetAllRentalsQuery, useCreateRentalMutation, useReturnRentalMutation } from '../../store/api/rentalApiSlice';
import { useGetAssetUnitsQuery } from '../../store/api/assetLifecycleApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../utils/cn';
import { Plus, RotateCcw, CreditCard } from 'lucide-react';

const statusColor: Record<string, string> = {
    Active: 'bg-emerald-100 text-emerald-700',
    Expired: 'bg-orange-100 text-orange-700',
    Returned: 'bg-slate-100 text-slate-700',
    Terminated: 'bg-red-100 text-red-700',
    PenaltyApplied: 'bg-red-100 text-red-700',
};

const RentalManagement = () => {
    const { addToast } = useToast();
    const { user } = useSelector((state: RootState) => state.auth);
    const isAdmin = user?.scope === 'GLOBAL';
    const [statusFilter, setStatusFilter] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showReturnModal, setShowReturnModal] = useState<number | null>(null);

    const { data: rentals, isLoading } = useGetAllRentalsQuery(statusFilter || undefined);
    const { data: units } = useGetAssetUnitsQuery({ status: 'Available' });
    const { data: branches } = useGetBranchesQuery(undefined);
    const [createRental] = useCreateRentalMutation();
    const [returnRental] = useReturnRentalMutation();

    const [form, setForm] = useState({ assetUnitId: '', branchId: '', rentalStartDate: '', rentalEndDate: '', monthlyAmount: '' });
    const [returnForm, setReturnForm] = useState({ inspectionNotes: '', penaltyAmount: '0' });

    const handleCreate = async () => {
        try {
            await createRental({
                assetUnitId: Number(form.assetUnitId),
                branchId: Number(form.branchId),
                rentalStartDate: form.rentalStartDate,
                rentalEndDate: form.rentalEndDate,
                monthlyAmount: Number(form.monthlyAmount),
            }).unwrap();
            addToast('Rental agreement created', 'success');
            setShowCreateModal(false);
            setForm({ assetUnitId: '', branchId: '', rentalStartDate: '', rentalEndDate: '', monthlyAmount: '' });
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to create rental', 'error');
        }
    };

    const handleReturn = async () => {
        if (!showReturnModal) return;
        try {
            await returnRental({
                id: showReturnModal,
                inspectionNotes: returnForm.inspectionNotes,
                penaltyAmount: Number(returnForm.penaltyAmount),
            }).unwrap();
            addToast('Rental returned successfully', 'success');
            setShowReturnModal(null);
            setReturnForm({ inspectionNotes: '', penaltyAmount: '0' });
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to return rental', 'error');
        }
    };

    const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const fmtCurrency = (n: number) => n?.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-black text-slate-900">Rental Agreements</h1>
                    <p className="text-xs font-bold text-slate-500 mt-1">{rentals?.length || 0} agreements</p>
                </div>
                {isAdmin && (
                    <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center gap-2 text-xs px-4 py-2">
                        <Plus className="w-4 h-4" /> New Rental
                    </button>
                )}
            </div>

            <div className="flex gap-3">
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="ent-input">
                    <option value="">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Returned">Returned</option>
                    <option value="PenaltyApplied">Penalty Applied</option>
                </select>
            </div>

            <div className="ent-card overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : !rentals?.length ? (
                    <div className="flex flex-col items-center justify-center py-16">
                        <CreditCard className="w-10 h-10 text-slate-300 mb-3" />
                        <p className="text-sm font-bold text-slate-400">No rental agreements</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="ent-table w-full">
                            <thead>
                                <tr>
                                    <th className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-slate-500">Asset</th>
                                    <th className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-slate-500">Branch</th>
                                    <th className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-slate-500">Period</th>
                                    <th className="px-4 py-3 text-right text-[10px] font-black uppercase tracking-widest text-slate-500">Monthly</th>
                                    <th className="px-4 py-3 text-right text-[10px] font-black uppercase tracking-widest text-slate-500">Penalty</th>
                                    <th className="px-4 py-3 text-center text-[10px] font-black uppercase tracking-widest text-slate-500">Remaining</th>
                                    <th className="px-4 py-3 text-center text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                                    {isAdmin && <th className="px-4 py-3 text-center text-[10px] font-black uppercase tracking-widest text-slate-500">Action</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {rentals.map((r: any) => (
                                    <tr key={r.id} className="hover:bg-primary-500/5">
                                        <td className="px-4 py-3">
                                            <p className="text-xs font-bold text-slate-800">{r.assetName}</p>
                                            <p className="text-[10px] text-slate-400 font-mono">{r.serialNumber}</p>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600">{r.branchName}</td>
                                        <td className="px-4 py-3 text-[10px] text-slate-600">{fmtDate(r.rentalStartDate)} — {fmtDate(r.rentalEndDate)}</td>
                                        <td className="px-4 py-3 text-xs text-right font-mono">{fmtCurrency(r.monthlyAmount)}</td>
                                        <td className="px-4 py-3 text-xs text-right font-mono text-red-600">{r.penaltyAmount > 0 ? fmtCurrency(r.penaltyAmount) : '—'}</td>
                                        <td className="px-4 py-3 text-center">
                                            <span className={cn("text-[10px] font-bold",
                                                r.remainingDays <= 0 ? 'text-red-600' : r.remainingDays <= 15 ? 'text-orange-600' : 'text-slate-600')}>
                                                {r.remainingDays <= 0 ? 'Expired' : `${r.remainingDays}d`}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className={cn("text-[10px] font-black px-2 py-0.5 rounded-full", statusColor[r.status] || 'bg-slate-100')}>
                                                {r.status}
                                            </span>
                                        </td>
                                        {isAdmin && (
                                            <td className="px-4 py-3 text-center">
                                                {r.status === 'Active' && (
                                                    <button onClick={() => { setShowReturnModal(r.id); setReturnForm({ inspectionNotes: '', penaltyAmount: '0' }); }}
                                                        className="text-[10px] font-bold text-primary-500 hover:underline flex items-center gap-1 mx-auto">
                                                        <RotateCcw className="w-3 h-3" /> Return
                                                    </button>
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

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center" onClick={() => setShowCreateModal(false)}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6" onClick={e => e.stopPropagation()}>
                        <h3 className="text-sm font-black text-slate-900 mb-4">Create Rental Agreement</h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Asset Unit *</label>
                                <select value={form.assetUnitId} onChange={e => setForm(f => ({ ...f, assetUnitId: e.target.value }))} className="ent-input mt-1 w-full">
                                    <option value="">Select asset unit</option>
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
                                    <label className="text-[10px] font-bold text-slate-500 uppercase">Start Date *</label>
                                    <input type="date" value={form.rentalStartDate} onChange={e => setForm(f => ({ ...f, rentalStartDate: e.target.value }))} className="ent-input mt-1 w-full" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500 uppercase">End Date *</label>
                                    <input type="date" value={form.rentalEndDate} onChange={e => setForm(f => ({ ...f, rentalEndDate: e.target.value }))} className="ent-input mt-1 w-full" />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Monthly Amount *</label>
                                <input type="number" value={form.monthlyAmount} onChange={e => setForm(f => ({ ...f, monthlyAmount: e.target.value }))} className="ent-input mt-1 w-full" placeholder="0.00" />
                            </div>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button onClick={() => setShowCreateModal(false)} className="flex-1 py-2 bg-slate-100 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-200">Cancel</button>
                            <button onClick={handleCreate}
                                disabled={!form.assetUnitId || !form.branchId || !form.rentalStartDate || !form.rentalEndDate || !form.monthlyAmount}
                                className="flex-1 py-2 btn-primary text-xs font-bold disabled:opacity-50">
                                Create Agreement
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Return Modal */}
            {showReturnModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center" onClick={() => setShowReturnModal(null)}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6" onClick={e => e.stopPropagation()}>
                        <h3 className="text-sm font-black text-slate-900 mb-4">Return Rental Asset</h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Inspection Notes</label>
                                <textarea value={returnForm.inspectionNotes} onChange={e => setReturnForm(f => ({ ...f, inspectionNotes: e.target.value }))}
                                    className="ent-input mt-1 w-full" rows={3} placeholder="Describe asset condition..." />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Penalty Amount</label>
                                <input type="number" value={returnForm.penaltyAmount} onChange={e => setReturnForm(f => ({ ...f, penaltyAmount: e.target.value }))}
                                    className="ent-input mt-1 w-full" placeholder="0.00" />
                            </div>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button onClick={() => setShowReturnModal(null)} className="flex-1 py-2 bg-slate-100 rounded-lg text-xs font-bold text-slate-600">Cancel</button>
                            <button onClick={handleReturn} className="flex-1 py-2 btn-primary text-xs font-bold">Process Return</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RentalManagement;
