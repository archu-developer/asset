import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetAllRentalsQuery } from '../../store/api/rentalApiSlice';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { cn } from '../../utils/cn';
import { Plus, RotateCcw, Calendar, Search } from 'lucide-react';

const statusColor: Record<string, string> = {
    Active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Expired: 'bg-orange-100 text-orange-700 border-orange-200',
    Returned: 'bg-slate-100 text-slate-700 border-slate-200',
    Terminated: 'bg-red-100 text-red-700 border-red-200',
    PenaltyApplied: 'bg-red-100 text-red-700 border-red-200',
    PendingReturn: 'bg-amber-100 text-amber-700 border-amber-200',
};

const RentalManagement = () => {
    const navigate = useNavigate();
    const { user } = useSelector((state: RootState) => state.auth);
    const isAdmin = user?.scope === 'GLOBAL';
    const [statusFilter, setStatusFilter] = useState('');
    const [search, setSearch] = useState('');

    const { data: rentals, isLoading } = useGetAllRentalsQuery(statusFilter || undefined);

    const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const fmtCurrency = (n: number) => n?.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

    const filtered = rentals?.filter((r: any) => {
        if (!search) return true;
        const s = search.toLowerCase();
        return r.assetName?.toLowerCase().includes(s) ||
            r.serialNumber?.toLowerCase().includes(s) ||
            r.branchName?.toLowerCase().includes(s);
    }) || [];

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Rental Agreements</h1>
                    <p className="text-[10px] md:text-xs font-bold text-slate-500 mt-1">{filtered.length} agreement{filtered.length !== 1 ? 's' : ''}</p>
                </div>
                {isAdmin && (
                    <button onClick={() => navigate('/lifecycle/rentals/create')}
                        className="btn-primary text-xs px-5">
                        <Plus className="w-4 h-4" /> New Rental
                    </button>
                )}
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                        className="ent-input pl-10 w-full" placeholder="Search asset, serial, branch..." />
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
                                    <th>Branch</th>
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
                                        <td className="text-xs text-slate-600">{r.branchName}</td>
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
                                            {!isAdmin && r.status === 'Active' && (
                                                <button onClick={() => navigate(`/lifecycle/rentals/${r.id}/request-return`)}
                                                    className="text-[10px] font-bold text-amber-600 hover:underline flex items-center gap-1 mx-auto">
                                                    <RotateCcw className="w-3 h-3" /> Request Return
                                                </button>
                                            )}
                                            {isAdmin && r.status === 'PendingReturn' && (
                                                <button onClick={() => navigate(`/lifecycle/rentals/${r.id}/return`)}
                                                    className="text-[10px] font-bold text-primary-500 hover:underline flex items-center gap-1 mx-auto">
                                                    <RotateCcw className="w-3 h-3" /> Process Return
                                                </button>
                                            )}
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
                                        <div><span className="text-slate-400">Branch:</span> <span className="font-bold">{r.branchName}</span></div>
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
        </div>
    );
};

export default RentalManagement;
