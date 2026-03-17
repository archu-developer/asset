import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    useGetAllRentalsQuery,
    useGetRentalExtensionsQuery,
    useRequestRentalExtensionMutation,
    useApproveRentalExtensionMutation,
} from '../../store/api/rentalApiSlice';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { cn } from '../../utils/cn';
import { Plus, RotateCcw, Calendar, Search, RefreshCw, CheckCircle, XCircle, X } from 'lucide-react';

const statusColor: Record<string, string> = {
    Active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Expired: 'bg-orange-100 text-orange-700 border-orange-200',
    Returned: 'bg-slate-100 text-slate-700 border-slate-200',
    Terminated: 'bg-red-100 text-red-700 border-red-200',
    PenaltyApplied: 'bg-red-100 text-red-700 border-red-200',
    PendingReturn: 'bg-amber-100 text-amber-700 border-amber-200',
};

const extStatusColor: Record<string, string> = {
    SUBMITTED: 'bg-blue-100 text-blue-700 border-blue-200',
    APPROVED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    REJECTED: 'bg-red-100 text-red-700 border-red-200',
};

const RentalManagement = () => {
    const navigate = useNavigate();
    const { user } = useSelector((state: RootState) => state.auth);
    const isAdmin = user?.scope === 'GLOBAL';
    const [statusFilter, setStatusFilter] = useState('');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'rentals' | 'extensions'>('rentals');

    // Extension request modal state (branch)
    const [extModal, setExtModal] = useState<{ open: boolean; rentalId: number; currentEndDate: string; monthlyAmount: number }>({
        open: false, rentalId: 0, currentEndDate: '', monthlyAmount: 0
    });
    const [extForm, setExtForm] = useState({ requestedNewEndDate: '', notes: '' });

    // Admin approve modal state
    const [approveModal, setApproveModal] = useState<{ open: boolean; extensionId: number; requestNumber: string }>({
        open: false, extensionId: 0, requestNumber: ''
    });
    const [approveForm, setApproveForm] = useState({ decision: 'APPROVED', reviewRemarks: '' });

    const { data: rentals, isLoading } = useGetAllRentalsQuery(statusFilter || undefined);
    const { data: extensions, isLoading: isExtLoading } = useGetRentalExtensionsQuery(undefined);
    const [requestExtension, { isLoading: isRequestingExt }] = useRequestRentalExtensionMutation();
    const [approveExtension, { isLoading: isApproving }] = useApproveRentalExtensionMutation();

    const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const fmtCurrency = (n: number) => n?.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

    const filtered = rentals?.filter((r: any) => {
        if (!search) return true;
        const s = search.toLowerCase();
        return r.assetName?.toLowerCase().includes(s) ||
            r.serialNumber?.toLowerCase().includes(s) ||
            r.vendorName?.toLowerCase().includes(s);
    }) || [];

    const pendingExtensions = extensions?.filter((e: any) => e.status === 'SUBMITTED') || [];

    const calcExtensionAmount = (monthlyAmount: number, currentEnd: string, newEnd: string) => {
        if (!currentEnd || !newEnd) return 0;
        const months = Math.ceil((new Date(newEnd).getTime() - new Date(currentEnd).getTime()) / (1000 * 60 * 60 * 24 * 30));
        return months > 0 ? months * monthlyAmount : 0;
    };

    const handleRequestExtension = async () => {
        if (!extForm.requestedNewEndDate) return;
        const extensionAmount = calcExtensionAmount(extModal.monthlyAmount, extModal.currentEndDate, extForm.requestedNewEndDate);
        try {
            await requestExtension({
                id: extModal.rentalId,
                requestedNewEndDate: extForm.requestedNewEndDate,
                extensionAmount,
                notes: extForm.notes || undefined,
            }).unwrap();
            setExtModal({ open: false, rentalId: 0, currentEndDate: '', monthlyAmount: 0 });
            setExtForm({ requestedNewEndDate: '', notes: '' });
            setActiveTab('extensions');
        } catch (err: any) {
            alert(err?.data?.message || 'Failed to submit extension request.');
        }
    };

    const handleApproveExtension = async () => {
        try {
            await approveExtension({
                id: approveModal.extensionId,
                decision: approveForm.decision,
                reviewRemarks: approveForm.reviewRemarks || undefined,
            }).unwrap();
            setApproveModal({ open: false, extensionId: 0, requestNumber: '' });
            setApproveForm({ decision: 'APPROVED', reviewRemarks: '' });
        } catch (err: any) {
            alert(err?.data?.message || 'Failed to process extension request.');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Rental Agreements</h1>
                    <p className="text-[10px] md:text-xs font-bold text-slate-500 mt-1">{filtered.length} agreement{filtered.length !== 1 ? 's' : ''}</p>
                </div>
                <div className="flex items-center gap-3">
                    {isAdmin && pendingExtensions.length > 0 && (
                        <button onClick={() => setActiveTab('extensions')}
                            className="relative flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 border border-amber-200 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-amber-100 transition-colors">
                            <RefreshCw className="w-3.5 h-3.5" /> Extension Requests
                            <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">{pendingExtensions.length}</span>
                        </button>
                    )}
                    {isAdmin && (
                        <button onClick={() => navigate('/lifecycle/rentals/create')}
                            className="btn-primary text-xs px-5">
                            <Plus className="w-4 h-4" /> New Rental
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-slate-200">
                <button
                    onClick={() => setActiveTab('rentals')}
                    className={cn("px-5 py-2.5 text-[11px] font-black uppercase tracking-widest border-b-2 transition-all",
                        activeTab === 'rentals' ? 'border-primary-500 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700')}
                >
                    Agreements
                </button>
                <button
                    onClick={() => setActiveTab('extensions')}
                    className={cn("px-5 py-2.5 text-[11px] font-black uppercase tracking-widest border-b-2 transition-all flex items-center gap-2",
                        activeTab === 'extensions' ? 'border-primary-500 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700')}
                >
                    Extension Requests
                    {pendingExtensions.length > 0 && (
                        <span className="bg-amber-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">{pendingExtensions.length}</span>
                    )}
                </button>
            </div>

            {activeTab === 'rentals' && (
                <>
                    {/* Filters */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                                className="ent-input pl-10 w-full" placeholder="Search asset, serial, vendor..." />
                        </div>
                        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                            className="ent-input w-full sm:w-44">
                            <option value="">All Statuses</option>
                            <option value="Active">Active</option>
                            <option value="PendingReturn">Pending Return</option>
                            <option value="Returned">Returned</option>
                            <option value="PenaltyApplied">Penalty Applied</option>
                        </select>
                    </div>

                    {/* Table */}
                    <div className="ent-table-container">
                        {isLoading ? (
                            <div className="flex items-center justify-center py-16">
                                <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : !filtered.length ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <Calendar className="w-10 h-10 text-slate-300 mb-3" />
                                <p className="text-sm font-bold text-slate-400">No rental agreements found</p>
                            </div>
                        ) : (
                            <>
                                {/* Desktop Table */}
                                <table className="ent-table hidden md:table">
                                    <thead>
                                        <tr>
                                            <th>Asset</th>
                                            <th>Vendor</th>
                                            <th>Period</th>
                                            <th className="text-right">Monthly</th>
                                            <th className="text-right">Penalty</th>
                                            <th className="text-center">Remaining</th>
                                            <th className="text-center">Status</th>
                                            <th className="text-center">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filtered.map((r: any) => (
                                            <tr key={r.id}>
                                                <td>
                                                    <p className="text-xs font-bold text-slate-800">{r.assetName}</p>
                                                    <p className="text-[10px] text-slate-400 font-mono">{r.serialNumber}</p>
                                                </td>
                                                <td className="text-xs text-slate-600">{r.vendorName}</td>
                                                <td className="text-[10px] text-slate-600">{fmtDate(r.rentalStartDate)} — {fmtDate(r.rentalEndDate)}</td>
                                                <td className="text-xs text-right font-mono">{fmtCurrency(r.monthlyAmount)}</td>
                                                <td className="text-xs text-right font-mono text-red-600">{r.penaltyAmount > 0 ? fmtCurrency(r.penaltyAmount) : '—'}</td>
                                                <td className="text-center">
                                                    <span className={cn("text-[10px] font-bold",
                                                        r.remainingDays <= 0 ? 'text-red-600' : r.remainingDays <= 15 ? 'text-orange-600' : 'text-slate-600')}>
                                                        {r.remainingDays <= 0 ? 'Expired' : `${r.remainingDays}d`}
                                                    </span>
                                                </td>
                                                <td className="text-center">
                                                    <span className={cn("ent-badge", statusColor[r.status] || 'bg-slate-100')}>
                                                        {r.status === 'PendingReturn' ? 'Pending Return' : r.status}
                                                    </span>
                                                </td>
                                                <td className="text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        {!isAdmin && r.status === 'Active' && (
                                                            <button onClick={() => navigate(`/lifecycle/rentals/${r.id}/request-return`)}
                                                                className="text-[10px] font-bold text-amber-600 hover:underline flex items-center gap-1">
                                                                <RotateCcw className="w-3 h-3" /> Request Return
                                                            </button>
                                                        )}
                                                        {!isAdmin && (r.status === 'Active' || r.status === 'Expired') && (
                                                            <button
                                                                onClick={() => setExtModal({ open: true, rentalId: r.id, currentEndDate: r.rentalEndDate, monthlyAmount: r.monthlyAmount })}
                                                                className="text-[10px] font-bold text-primary-600 hover:underline flex items-center gap-1">
                                                                <RefreshCw className="w-3 h-3" /> Request Extension
                                                            </button>
                                                        )}
                                                        {isAdmin && r.status === 'PendingReturn' && (
                                                            <button onClick={() => navigate(`/lifecycle/rentals/${r.id}/return`)}
                                                                className="text-[10px] font-bold text-primary-500 hover:underline flex items-center gap-1">
                                                                <RotateCcw className="w-3 h-3" /> Process Return
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {/* Mobile Cards */}
                                <div className="md:hidden divide-y divide-slate-100">
                                    {filtered.map((r: any) => (
                                        <div key={r.id} className="p-4 space-y-3">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900">{r.assetName}</p>
                                                    <p className="text-[10px] text-slate-400 font-mono">{r.serialNumber}</p>
                                                </div>
                                                <span className={cn("ent-badge", statusColor[r.status] || 'bg-slate-100')}>
                                                    {r.status === 'PendingReturn' ? 'Pending Return' : r.status}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2 text-[10px]">
                                                <div><span className="text-slate-400">Vendor:</span> <span className="font-bold">{r.vendorName}</span></div>
                                                <div><span className="text-slate-400">Monthly:</span> <span className="font-bold">{fmtCurrency(r.monthlyAmount)}</span></div>
                                                <div><span className="text-slate-400">Period:</span> <span className="font-bold">{fmtDate(r.rentalStartDate)} — {fmtDate(r.rentalEndDate)}</span></div>
                                                <div>
                                                    <span className="text-slate-400">Remaining: </span>
                                                    <span className={cn("font-bold", r.remainingDays <= 0 ? 'text-red-600' : r.remainingDays <= 15 ? 'text-orange-600' : '')}>
                                                        {r.remainingDays <= 0 ? 'Expired' : `${r.remainingDays}d`}
                                                    </span>
                                                </div>
                                            </div>
                                            {!isAdmin && r.status === 'Active' && (
                                                <button onClick={() => navigate(`/lifecycle/rentals/${r.id}/request-return`)}
                                                    className="w-full py-2 bg-amber-50 text-amber-700 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-amber-100 transition-colors">
                                                    Request Return
                                                </button>
                                            )}
                                            {!isAdmin && (r.status === 'Active' || r.status === 'Expired') && (
                                                <button
                                                    onClick={() => setExtModal({ open: true, rentalId: r.id, currentEndDate: r.rentalEndDate, monthlyAmount: r.monthlyAmount })}
                                                    className="w-full py-2 bg-primary-50 text-primary-600 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-primary-100 transition-colors">
                                                    Request Extension
                                                </button>
                                            )}
                                            {isAdmin && r.status === 'PendingReturn' && (
                                                <button onClick={() => navigate(`/lifecycle/rentals/${r.id}/return`)}
                                                    className="w-full py-2 bg-primary-50 text-primary-600 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-primary-100 transition-colors">
                                                    Process Return
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </>
            )}

            {activeTab === 'extensions' && (
                <div className="ent-table-container">
                    {isExtLoading ? (
                        <div className="flex items-center justify-center py-16">
                            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : !extensions?.length ? (
                        <div className="flex flex-col items-center justify-center py-16">
                            <RefreshCw className="w-10 h-10 text-slate-300 mb-3" />
                            <p className="text-sm font-bold text-slate-400">No extension requests</p>
                        </div>
                    ) : (
                        <table className="ent-table">
                            <thead>
                                <tr>
                                    <th>Request</th>
                                    <th>Asset</th>
                                    <th>Vendor</th>
                                    <th>Current End</th>
                                    <th>Requested End</th>
                                    <th className="text-right">Amount</th>
                                    <th className="text-center">Status</th>
                                    {isAdmin && <th className="text-center">Action</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {extensions.map((e: any) => (
                                    <tr key={e.id}>
                                        <td className="font-mono text-[11px] text-primary-600">{e.requestNumber}</td>
                                        <td>
                                            <p className="text-xs font-bold text-slate-800">{e.assetName}</p>
                                            <p className="text-[10px] text-slate-400 font-mono">{e.serialNumber}</p>
                                        </td>
                                        <td className="text-xs text-slate-600">{e.vendorName}</td>
                                        <td className="text-[10px] text-slate-600">{fmtDate(e.currentRentalEndDate)}</td>
                                        <td className="text-[10px] font-bold text-primary-700">{fmtDate(e.requestedNewEndDate)}</td>
                                        <td className="text-xs text-right font-mono font-bold">{fmtCurrency(e.extensionAmount)}</td>
                                        <td className="text-center">
                                            <span className={cn("ent-badge", extStatusColor[e.status] || 'bg-slate-100')}>
                                                {e.status}
                                            </span>
                                        </td>
                                        {isAdmin && (
                                            <td className="text-center">
                                                {e.status === 'SUBMITTED' && (
                                                    <button
                                                        onClick={() => { setApproveModal({ open: true, extensionId: e.id, requestNumber: e.requestNumber }); setApproveForm({ decision: 'APPROVED', reviewRemarks: '' }); }}
                                                        className="text-[10px] font-bold text-primary-500 hover:underline flex items-center gap-1 mx-auto">
                                                        <CheckCircle className="w-3 h-3" /> Review
                                                    </button>
                                                )}
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {/* Branch: Request Extension Modal */}
            {extModal.open && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[2rem] p-8 w-full max-w-md shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <RefreshCw className="w-5 h-5 text-primary-500" />
                                <h2 className="text-[13px] font-black text-slate-900 uppercase tracking-tight">Request Rental Extension</h2>
                            </div>
                            <button onClick={() => setExtModal({ open: false, rentalId: 0, currentEndDate: '', monthlyAmount: 0 })}
                                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
                                <X className="w-4 h-4 text-slate-600" />
                            </button>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 mb-5">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Current End Date</p>
                            <p className="text-[13px] font-black text-slate-900">{fmtDate(extModal.currentEndDate)}</p>
                            <p className="text-[10px] font-bold text-slate-500 mt-1">Monthly Rate: {fmtCurrency(extModal.monthlyAmount)}</p>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">New End Date *</label>
                                <input type="date" value={extForm.requestedNewEndDate}
                                    min={extModal.currentEndDate}
                                    onChange={e => setExtForm(f => ({ ...f, requestedNewEndDate: e.target.value }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300" />
                            </div>
                            {extForm.requestedNewEndDate && (
                                <div className="p-3 bg-primary-50 rounded-xl border border-primary-100">
                                    <p className="text-[10px] font-black text-primary-500 uppercase tracking-widest mb-0.5">Estimated Extension Cost</p>
                                    <p className="text-base font-black text-primary-700">
                                        {fmtCurrency(calcExtensionAmount(extModal.monthlyAmount, extModal.currentEndDate, extForm.requestedNewEndDate))}
                                    </p>
                                </div>
                            )}
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Notes</label>
                                <textarea rows={2} placeholder="Any additional notes..." value={extForm.notes}
                                    onChange={e => setExtForm(f => ({ ...f, notes: e.target.value }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-[12px] font-bold text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-primary-300" />
                            </div>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button onClick={handleRequestExtension} disabled={isRequestingExt || !extForm.requestedNewEndDate}
                                className="flex-1 py-3 bg-primary-500 hover:bg-primary-600 text-white text-[11px] font-black uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50">
                                {isRequestingExt ? 'Submitting...' : 'Submit Request'}
                            </button>
                            <button onClick={() => setExtModal({ open: false, rentalId: 0, currentEndDate: '', monthlyAmount: 0 })}
                                className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-black uppercase tracking-widest rounded-xl transition-colors">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Admin: Approve Extension Modal */}
            {approveModal.open && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[2rem] p-8 w-full max-w-md shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-5 h-5 text-emerald-500" />
                                <h2 className="text-[13px] font-black text-slate-900 uppercase tracking-tight">Review Extension Request</h2>
                            </div>
                            <button onClick={() => setApproveModal({ open: false, extensionId: 0, requestNumber: '' })}
                                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
                                <X className="w-4 h-4 text-slate-600" />
                            </button>
                        </div>
                        <p className="text-[11px] font-mono text-primary-600 font-black mb-5">{approveModal.requestNumber}</p>
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Decision</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => setApproveForm(f => ({ ...f, decision: 'APPROVED' }))}
                                        className={cn("py-3 rounded-xl text-[11px] font-black uppercase tracking-widest border transition-all flex items-center justify-center gap-2",
                                            approveForm.decision === 'APPROVED' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100')}>
                                        <CheckCircle className="w-4 h-4" /> Approve
                                    </button>
                                    <button
                                        onClick={() => setApproveForm(f => ({ ...f, decision: 'REJECTED' }))}
                                        className={cn("py-3 rounded-xl text-[11px] font-black uppercase tracking-widest border transition-all flex items-center justify-center gap-2",
                                            approveForm.decision === 'REJECTED' ? 'bg-red-500 text-white border-red-500' : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100')}>
                                        <XCircle className="w-4 h-4" /> Reject
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Review Remarks</label>
                                <textarea rows={2} placeholder="Payment confirmed / reason for rejection..." value={approveForm.reviewRemarks}
                                    onChange={e => setApproveForm(f => ({ ...f, reviewRemarks: e.target.value }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-[12px] font-bold text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-primary-300" />
                            </div>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button onClick={handleApproveExtension} disabled={isApproving}
                                className={cn("flex-1 py-3 text-white text-[11px] font-black uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50",
                                    approveForm.decision === 'APPROVED' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600')}>
                                {isApproving ? 'Processing...' : approveForm.decision === 'APPROVED' ? 'Approve Extension' : 'Reject Extension'}
                            </button>
                            <button onClick={() => setApproveModal({ open: false, extensionId: 0, requestNumber: '' })}
                                className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-black uppercase tracking-widest rounded-xl transition-colors">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RentalManagement;
