import { useState } from 'react';
import { useGetAmcPaymentHistoryQuery, useMarkAmcPaymentPaidMutation } from '../../store/api/amcApiSlice';
import { useGetVendorsQuery } from '../../store/api/vendorApiSlice';
import { useToast } from '../../context/ToastContext';
import { Wrench, Filter, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/cn';

const statusBadge = (status: string) => {
    if (status === 'Paid') return 'bg-emerald-100 text-emerald-700';
    if (status === 'Overdue') return 'bg-red-100 text-red-700';
    return 'bg-yellow-100 text-yellow-700';
};

export default function AmcPaymentHistory() {
    const { addToast } = useToast();
    const [vendorId, setVendorId] = useState('');
    const [status, setStatus] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [assetName, setAssetName] = useState('');

    const { data: vendors } = useGetVendorsQuery(undefined);
    const { data: history, isLoading } = useGetAmcPaymentHistoryQuery({
        vendorId: vendorId ? parseInt(vendorId) : undefined,
        status: status || undefined,
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
    });
    const [markPaid, { isLoading: isMarking }] = useMarkAmcPaymentPaidMutation();

    const handleMarkPaid = async (id: number) => {
        try {
            await markPaid(id).unwrap();
            addToast('AMC payment marked as paid', 'success');
        } catch {
            addToast('Failed to mark payment', 'error');
        }
    };

    const filteredHistory = assetName
        ? history?.filter((p: any) => p.assetName?.toLowerCase().includes(assetName.toLowerCase()))
        : history;

    const paidCount = filteredHistory?.filter((h: any) => h.status === 'Paid').length ?? 0;
    const pendingCount = filteredHistory?.filter((h: any) => h.status === 'Pending').length ?? 0;
    const overdueCount = filteredHistory?.filter((h: any) => h.status === 'Overdue').length ?? 0;

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            <div>
                <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-teal-500" />
                    AMC Payment History
                </h1>
                <p className="text-xs text-slate-500 mt-1">All AMC payment schedules and their statuses</p>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: 'Paid', value: paidCount, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle },
                    { label: 'Pending', value: pendingCount, color: 'text-yellow-600', bg: 'bg-yellow-50', icon: Clock },
                    { label: 'Overdue', value: overdueCount, color: 'text-red-600', bg: 'bg-red-50', icon: AlertTriangle },
                ].map(s => (
                    <div key={s.label} className={cn("ent-card p-4 flex items-center gap-3", s.bg)}>
                        <s.icon className={cn("w-5 h-5", s.color)} />
                        <div>
                            <p className="text-2xl font-black text-slate-900">{s.value}</p>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{s.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="ent-card p-4">
                <div className="flex items-center gap-2 mb-3">
                    <Filter className="w-4 h-4 text-slate-400" />
                    <span className="text-xs font-black text-slate-600 uppercase tracking-widest">Filters</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <select value={vendorId} onChange={e => setVendorId(e.target.value)}
                        className="ent-input text-xs">
                        <option value="">All Vendors</option>
                        {vendors?.map((v: any) => (
                            <option key={v.id} value={v.id}>{v.vendorName}</option>
                        ))}
                    </select>
                    <select value={status} onChange={e => setStatus(e.target.value)}
                        className="ent-input text-xs">
                        <option value="">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Paid">Paid</option>
                        <option value="Overdue">Overdue</option>
                    </select>
                    <input type="text" value={assetName} onChange={e => setAssetName(e.target.value)}
                        className="ent-input text-xs" placeholder="Asset Name" />
                    <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)}
                        className="ent-input text-xs" placeholder="From Date" />
                    <input type="date" value={toDate} onChange={e => setToDate(e.target.value)}
                        className="ent-input text-xs" placeholder="To Date" />
                </div>
            </div>

            {/* Table */}
            <div className="ent-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50">
                                {['Asset', 'Serial No.', 'Vendor', 'AMC #', 'Inst #', 'Due Date', 'Paid Date', 'Amount', 'Status', 'Action'].map(h => (
                                    <th key={h} className="px-4 py-3 text-left font-black text-slate-500 uppercase tracking-widest text-[10px]">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {isLoading ? (
                                <tr><td colSpan={10} className="py-12 text-center text-slate-400">Loading...</td></tr>
                            ) : !filteredHistory || filteredHistory.length === 0 ? (
                                <tr><td colSpan={10} className="py-12 text-center text-slate-400">No records found</td></tr>
                            ) : filteredHistory.map((p: any) => (
                                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-4 py-3 font-bold text-slate-800">{p.assetName}</td>
                                    <td className="px-4 py-3 text-slate-500 font-mono">{p.serialNumber}</td>
                                    <td className="px-4 py-3 text-slate-600">{p.vendorName}</td>
                                    <td className="px-4 py-3 text-slate-500 font-mono">{p.amcNumber}</td>
                                    <td className="px-4 py-3 text-slate-500">#{p.installmentNumber}</td>
                                    <td className="px-4 py-3 text-slate-600">
                                        {new Date(p.dueDate).toLocaleDateString('en-IN')}
                                    </td>
                                    <td className="px-4 py-3 text-slate-500">
                                        {p.paidDate ? new Date(p.paidDate).toLocaleDateString('en-IN') : '—'}
                                    </td>
                                    <td className="px-4 py-3 font-black text-slate-900">
                                        {p.amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={cn("px-2 py-0.5 rounded-full text-[9px] font-black uppercase", statusBadge(p.status))}>
                                            {p.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        {p.status !== 'Paid' && (
                                            <button
                                                onClick={() => handleMarkPaid(p.id)}
                                                disabled={isMarking}
                                                className="px-3 py-1 bg-emerald-600 text-white rounded text-[9px] font-black uppercase hover:bg-emerald-700 disabled:opacity-50">
                                                Mark Paid
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
