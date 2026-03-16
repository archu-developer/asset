import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, FileText, CreditCard, Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import { useGetProcurementsQuery, useUpdatePaymentMutation } from '../../store/api/assetProcurementApiSlice';

const paymentStatusConfig: Record<string, string> = {
    FullyPaid: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    PartiallyPaid: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    OnHold: 'bg-orange-100 text-orange-700 border-orange-200',
    PendingPayment: 'bg-red-100 text-red-700 border-red-200',
};

const AssetProcurementList = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [paymentModal, setPaymentModal] = useState<{ open: boolean; id: number | null; currentStatus: string }>({ open: false, id: null, currentStatus: '' });
    const [paymentForm, setPaymentForm] = useState({ paymentStatus: '', paidAmount: '' });

    const { data: procurements, isLoading } = useGetProcurementsQuery(
        statusFilter ? { paymentStatus: statusFilter } : undefined
    );
    const [updatePayment, { isLoading: isUpdating }] = useUpdatePaymentMutation();

    const filtered = procurements?.filter((p: any) =>
        p.procurementNumber?.toLowerCase().includes(search.toLowerCase()) ||
        p.vendorName?.toLowerCase().includes(search.toLowerCase()) ||
        p.assetName?.toLowerCase().includes(search.toLowerCase()) ||
        p.invoiceNumber?.toLowerCase().includes(search.toLowerCase())
    ) || [];

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
    const fmtCurrency = (amount: number) => amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }) || '—';

    const handleUpdatePayment = async () => {
        if (!paymentModal.id) return;
        try {
            await updatePayment({
                id: paymentModal.id,
                paymentStatus: paymentForm.paymentStatus,
                paidAmount: paymentForm.paidAmount ? Number(paymentForm.paidAmount) : undefined,
            }).unwrap();
            addToast('Payment updated successfully', 'success');
            setPaymentModal({ open: false, id: null, currentStatus: '' });
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to update payment', 'error');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Asset Procurement</h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-primary-500" />
                        {filtered.length} procurement record{filtered.length !== 1 ? 's' : ''}
                    </p>
                </div>
                <button
                    onClick={() => navigate('/procurement/asset/create')}
                    className="flex items-center gap-2 px-5 h-10 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-lg shadow-slate-900/10"
                >
                    <Plus className="w-4 h-4" /> New Procurement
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
                        placeholder="Search by number, vendor, asset, invoice..."
                        className="ent-input pl-10 w-full"
                    />
                </div>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="ent-input w-full sm:w-48">
                    <option value="">All Statuses</option>
                    <option value="FullyPaid">Fully Paid</option>
                    <option value="PartiallyPaid">Partially Paid</option>
                    <option value="OnHold">On Hold</option>
                    <option value="PendingPayment">Pending Payment</option>
                </select>
            </div>

            {/* Table */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <CreditCard className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">No procurement records found</p>
                </div>
            ) : (
                <>
                    <div className="ent-table-container hidden md:block">
                        <table className="ent-table">
                            <thead>
                                <tr>
                                    <th>Procurement #</th>
                                    <th>Vendor</th>
                                    <th>Asset</th>
                                    <th className="text-right">Qty</th>
                                    <th className="text-right">Unit Price</th>
                                    <th className="text-right">Total</th>
                                    <th className="text-center">Payment</th>
                                    <th>Purchase Date</th>
                                    <th>Invoice #</th>
                                    <th className="text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((p: any) => (
                                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="font-mono text-xs font-bold text-slate-900">{p.procurementNumber}</td>
                                        <td className="text-xs text-slate-600">{p.vendorName || '—'}</td>
                                        <td className="text-xs font-bold text-slate-800">{p.assetName || '—'}</td>
                                        <td className="text-xs text-right text-slate-600">{p.quantity}</td>
                                        <td className="text-xs text-right text-slate-600">{fmtCurrency(p.unitPrice)}</td>
                                        <td className="text-xs text-right font-bold text-slate-800">{fmtCurrency(p.totalAmount)}</td>
                                        <td className="text-center">
                                            <span className={cn('ent-badge', paymentStatusConfig[p.paymentStatus] || 'bg-slate-100 text-slate-600')}>
                                                {p.paymentStatus?.replace(/([A-Z])/g, ' $1').trim()}
                                            </span>
                                        </td>
                                        <td className="text-xs text-slate-600">{fmtDate(p.purchaseDate)}</td>
                                        <td className="text-xs font-mono text-slate-500">{p.invoiceNumber || '—'}</td>
                                        <td className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => navigate(`/procurement/asset/${p.id}/invoice`)}
                                                    className="p-2 hover:bg-blue-50 text-slate-500 hover:text-blue-600 rounded-lg transition-colors"
                                                    title="View Invoice"
                                                >
                                                    <FileText className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setPaymentModal({ open: true, id: p.id, currentStatus: p.paymentStatus });
                                                        setPaymentForm({ paymentStatus: p.paymentStatus || '', paidAmount: p.paidAmount?.toString() || '' });
                                                    }}
                                                    className="p-2 hover:bg-amber-50 text-slate-500 hover:text-amber-600 rounded-lg transition-colors"
                                                    title="Update Payment"
                                                >
                                                    <CreditCard className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden space-y-3">
                        {filtered.map((p: any) => (
                            <div key={p.id} className="ent-card p-4">
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">{p.assetName}</p>
                                        <p className="text-[10px] font-mono text-slate-400">{p.procurementNumber}</p>
                                    </div>
                                    <span className={cn('ent-badge', paymentStatusConfig[p.paymentStatus] || 'bg-slate-100')}>
                                        {p.paymentStatus?.replace(/([A-Z])/g, ' $1').trim()}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-1 text-xs text-slate-600">
                                    <p><span className="text-slate-400">Vendor: </span>{p.vendorName}</p>
                                    <p><span className="text-slate-400">Total: </span>{fmtCurrency(p.totalAmount)}</p>
                                    <p><span className="text-slate-400">Date: </span>{fmtDate(p.purchaseDate)}</p>
                                    <p><span className="text-slate-400">Invoice: </span>{p.invoiceNumber || '—'}</p>
                                </div>
                                <div className="flex gap-2 mt-3">
                                    <button onClick={() => navigate(`/procurement/asset/${p.id}/invoice`)} className="flex-1 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50">Invoice</button>
                                    <button onClick={() => { setPaymentModal({ open: true, id: p.id, currentStatus: p.paymentStatus }); setPaymentForm({ paymentStatus: p.paymentStatus || '', paidAmount: p.paidAmount?.toString() || '' }); }} className="flex-1 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50">Update Payment</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Update Payment Modal */}
            {paymentModal.open && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setPaymentModal({ open: false, id: null, currentStatus: '' })} />
                    <div className="relative bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 animate-scale-in">
                        <h3 className="text-lg font-black text-slate-900 mb-4">Update Payment</h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Payment Status</label>
                                <select value={paymentForm.paymentStatus} onChange={e => setPaymentForm({ ...paymentForm, paymentStatus: e.target.value })} className="ent-input w-full mt-1">
                                    <option value="PendingPayment">Pending Payment</option>
                                    <option value="PartiallyPaid">Partially Paid</option>
                                    <option value="FullyPaid">Fully Paid</option>
                                    <option value="OnHold">On Hold</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Paid Amount (₹)</label>
                                <input type="number" value={paymentForm.paidAmount} onChange={e => setPaymentForm({ ...paymentForm, paidAmount: e.target.value })} className="ent-input w-full mt-1" placeholder="0" min="0" />
                            </div>
                        </div>
                        <div className="flex gap-3 mt-5">
                            <button onClick={handleUpdatePayment} disabled={isUpdating} className="flex-1 h-10 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-all flex items-center justify-center gap-2">
                                {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update'}
                            </button>
                            <button onClick={() => setPaymentModal({ open: false, id: null, currentStatus: '' })} className="flex-1 h-10 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50">Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AssetProcurementList;
