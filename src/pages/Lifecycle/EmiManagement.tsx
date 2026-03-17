import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetAllEmiSchedulesQuery, useRecordEmiPaymentMutation } from '../../store/api/emiApiSlice';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../utils/cn';
import { Plus, CreditCard, ChevronDown, ChevronUp, AlertTriangle, Search } from 'lucide-react';

const EmiManagement = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { user } = useSelector((state: RootState) => state.auth);
    const isAdmin = user?.scope === 'GLOBAL';
    const [statusFilter, setStatusFilter] = useState('');
    const [search, setSearch] = useState('');
    const [expandedSchedule, setExpandedSchedule] = useState<number | null>(null);

    const { data: schedules, isLoading } = useGetAllEmiSchedulesQuery(statusFilter || undefined);
    const [recordPayment] = useRecordEmiPaymentMutation();

    const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const fmtCurrency = (n: number) => n?.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

    const handlePay = async (scheduleId: number, paymentId: number) => {
        try {
            await recordPayment({ scheduleId, paymentId }).unwrap();
            addToast('Payment recorded', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to record payment', 'error');
        }
    };

    const filtered = schedules?.filter((emi: any) => {
        if (!search) return true;
        const s = search.toLowerCase();
        return emi.assetName?.toLowerCase().includes(s) ||
            emi.serialNumber?.toLowerCase().includes(s) ||
            emi.vendorName?.toLowerCase().includes(s);
    }) || [];

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">EMI Schedules</h1>
                    <p className="text-[10px] md:text-xs font-bold text-slate-500 mt-1">{filtered.length} schedule{filtered.length !== 1 ? 's' : ''}</p>
                </div>
                {isAdmin && (
                    <button onClick={() => navigate('/lifecycle/emi/create')}
                        className="btn-primary text-xs px-5">
                        <Plus className="w-4 h-4" /> New EMI
                    </button>
                )}
            </div>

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
                    <option value="Completed">Completed</option>
                    <option value="Defaulted">Defaulted</option>
                </select>
            </div>

            {/* Schedule List */}
            <div className="space-y-4">
                {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : !filtered.length ? (
                    <div className="ent-card flex flex-col items-center justify-center py-16">
                        <CreditCard className="w-10 h-10 text-slate-300 mb-3" />
                        <p className="text-sm font-bold text-slate-400">No EMI schedules found</p>
                    </div>
                ) : (
                    filtered.map((emi: any) => (
                        <div key={emi.id} className="ent-card overflow-hidden">
                            <button onClick={() => setExpandedSchedule(expandedSchedule === emi.id ? null : emi.id)}
                                className="w-full px-4 md:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 transition text-left">
                                <div className="flex items-center gap-4 min-w-0">
                                    <div className="min-w-0">
                                        <p className="text-xs md:text-sm font-bold text-slate-900 truncate">{emi.assetName}</p>
                                        <p className="text-[10px] text-slate-400 font-mono truncate">{emi.serialNumber} · {emi.vendorName}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <div className="text-right">
                                        <p className="text-xs font-bold">{fmtCurrency(emi.monthlyAmount)}/mo</p>
                                        <p className="text-[10px] text-slate-400">{emi.paidCount}/{emi.totalInstallments} paid</p>
                                    </div>
                                    {emi.overdueCount > 0 && (
                                        <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full border border-red-100">
                                            <AlertTriangle className="w-3 h-3" /> {emi.overdueCount} overdue
                                        </span>
                                    )}
                                    <span className={cn("ent-badge",
                                        emi.status === 'Active' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                                        emi.status === 'Completed' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                                        'bg-red-100 text-red-700 border-red-200')}>
                                        {emi.status}
                                    </span>
                                    {expandedSchedule === emi.id ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                                </div>
                            </button>

                            {expandedSchedule === emi.id && (
                                <div className="border-t border-slate-100">
                                    {/* Summary strip */}
                                    <div className="px-4 md:px-6 py-3 bg-slate-50/50 grid grid-cols-2 md:grid-cols-4 gap-3 text-[10px]">
                                        <div><span className="text-slate-400">Total:</span> <span className="font-bold">{fmtCurrency(emi.totalAmount)}</span></div>
                                        <div><span className="text-slate-400">Paid:</span> <span className="font-bold text-emerald-600">{fmtCurrency(emi.totalPaid)}</span></div>
                                        <div><span className="text-slate-400">Pending:</span> <span className="font-bold text-orange-600">{fmtCurrency(emi.totalPending)}</span></div>
                                        <div><span className="text-slate-400">Progress:</span> <span className="font-bold">{Math.round((emi.paidCount / emi.totalInstallments) * 100)}%</span></div>
                                    </div>

                                    {/* Desktop payments table */}
                                    <div className="hidden md:block overflow-x-auto">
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
                                                                            <button onClick={() => navigate(`/lifecycle/emi/penalty/${p.id}?installment=${p.installmentNumber}&due=${p.dueDate}&amount=${p.amount}`)}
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

                                    {/* Mobile payments list */}
                                    <div className="md:hidden divide-y divide-slate-100">
                                        {emi.payments?.map((p: any) => (
                                            <div key={p.id} className={cn("p-4 space-y-2",
                                                p.status === 'Overdue' ? 'bg-red-50' : p.status === 'Paid' ? 'bg-emerald-50/30' : '')}>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold">#{p.installmentNumber}</span>
                                                    <span className={cn("text-[9px] font-black px-2 py-0.5 rounded-full",
                                                        p.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                                                        p.status === 'Overdue' ? 'bg-red-100 text-red-700' :
                                                        'bg-yellow-100 text-yellow-700')}>
                                                        {p.status}
                                                    </span>
                                                </div>
                                                <div className="grid grid-cols-2 gap-2 text-[10px]">
                                                    <div><span className="text-slate-400">Due:</span> <span className="font-bold">{fmtDate(p.dueDate)}</span></div>
                                                    <div><span className="text-slate-400">Amount:</span> <span className="font-bold font-mono">{fmtCurrency(p.amount)}</span></div>
                                                    {p.penaltyAmount > 0 && (
                                                        <div className="col-span-2"><span className="text-red-500">Penalty:</span> <span className="font-bold text-red-600">{fmtCurrency(p.penaltyAmount)}</span></div>
                                                    )}
                                                </div>
                                                {isAdmin && p.status !== 'Paid' && (
                                                    <div className="flex gap-2 pt-1">
                                                        <button onClick={() => handlePay(emi.id, p.id)}
                                                            className="flex-1 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-emerald-100 transition-colors border border-emerald-200">
                                                            Pay
                                                        </button>
                                                        {p.status === 'Overdue' && (
                                                            <button onClick={() => navigate(`/lifecycle/emi/penalty/${p.id}?installment=${p.installmentNumber}&due=${p.dueDate}&amount=${p.amount}`)}
                                                                className="flex-1 py-1.5 bg-red-50 text-red-600 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-red-100 transition-colors border border-red-200">
                                                                Penalty
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default EmiManagement;
