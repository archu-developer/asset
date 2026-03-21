import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, FileText, CreditCard, Loader2, PackageCheck, Eye, Trash2, AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import {
    useGetProcurementsQuery,
    useReceiveProcurementMutation,
    useDeleteProcurementMutation,
} from '../../store/api/assetProcurementApiSlice';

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
    const [confirmModal, setConfirmModal] = useState<{ type: 'receive' | 'delete'; id: number; procurementNumber: string } | null>(null);

    const { data: procurements, isLoading } = useGetProcurementsQuery(
        statusFilter ? { paymentStatus: statusFilter } : undefined
    );
    const [receiveProcurement, { isLoading: isReceiving }] = useReceiveProcurementMutation();
    const [deleteProcurement, { isLoading: isDeleting }] = useDeleteProcurementMutation();

    const filtered = procurements?.filter((p: any) =>
        p.procurementNumber?.toLowerCase().includes(search.toLowerCase()) ||
        p.vendorName?.toLowerCase().includes(search.toLowerCase()) ||
        p.assetName?.toLowerCase().includes(search.toLowerCase()) ||
        p.invoiceNumber?.toLowerCase().includes(search.toLowerCase())
    ) || [];

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
    const fmtCurrency = (amount: number) => amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }) || '—';

    const handleReceive = (id: number, procurementNumber: string) => {
        setConfirmModal({ type: 'receive', id, procurementNumber });
    };

    const handleDelete = (id: number, procurementNumber: string) => {
        setConfirmModal({ type: 'delete', id, procurementNumber });
    };

    const handleConfirm = async () => {
        if (!confirmModal) return;
        const { type, id, procurementNumber } = confirmModal;
        setConfirmModal(null);
        try {
            if (type === 'receive') {
                await receiveProcurement(id).unwrap();
                addToast('Assets received and added to stock inventory', 'success');
            } else {
                await deleteProcurement(id).unwrap();
                addToast(`Procurement ${procurementNumber} deleted`, 'success');
            }
        } catch (err: any) {
            addToast(err?.data?.message || `Failed to ${type === 'receive' ? 'receive assets' : 'delete procurement'}`, 'error');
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

            {/* Info banner */}
            <div className="flex items-start gap-3 px-4 py-3 bg-blue-50 border border-blue-100 rounded-xl">
                <PackageCheck className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                <p className="text-xs text-blue-700 font-medium">
                    After purchasing from a vendor, click <strong>Receive Assets</strong> to add them to RK BAJAJ stock inventory.
                    Sub-branches can then request assets from the available stock.
                </p>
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
                                    <th className="text-right">Total</th>
                                    <th className="text-center">Payment</th>
                                    <th className="text-center">Delivery</th>
                                    <th>Purchase Date</th>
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
                                        <td className="text-xs text-right font-bold text-slate-800">{fmtCurrency(p.totalAmount)}</td>
                                        <td className="text-center">
                                            <span className={cn('ent-badge', paymentStatusConfig[p.paymentStatus] || 'bg-slate-100 text-slate-600')}>
                                                {p.paymentStatus?.replace(/([A-Z])/g, ' $1').trim()}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <span className={cn('ent-badge', p.deliveryStatus === 'Received'
                                                ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                                                : 'bg-slate-100 text-slate-500 border-slate-200')}>
                                                {p.deliveryStatus === 'Received' ? 'Received' : 'Pending'}
                                            </span>
                                        </td>
                                        <td className="text-xs text-slate-600">{fmtDate(p.purchaseDate)}</td>
                                        <td className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => navigate(`/procurement/asset/${p.id}/view`)}
                                                    className="p-2 hover:bg-violet-50 text-slate-500 hover:text-violet-600 rounded-lg transition-colors"
                                                    title="View Details & Payments"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => navigate(`/procurement/asset/${p.id}/invoice`)}
                                                    className="p-2 hover:bg-blue-50 text-slate-500 hover:text-blue-600 rounded-lg transition-colors"
                                                    title="View Invoice"
                                                >
                                                    <FileText className="w-3.5 h-3.5" />
                                                </button>
                                                {p.deliveryStatus !== 'Received' && (
                                                    <button
                                                        onClick={() => handleReceive(p.id, p.procurementNumber)}
                                                        disabled={isReceiving}
                                                        className="p-2 hover:bg-emerald-50 text-slate-500 hover:text-emerald-600 rounded-lg transition-colors disabled:opacity-50"
                                                        title="Receive Assets into Stock"
                                                    >
                                                        {isReceiving
                                                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                            : <PackageCheck className="w-3.5 h-3.5" />}
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(p.id, p.procurementNumber)}
                                                    disabled={isDeleting}
                                                    className="p-2 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-lg transition-colors disabled:opacity-50"
                                                    title="Delete Procurement"
                                                >
                                                    {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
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
                                    <div className="flex flex-col gap-1 items-end">
                                        <span className={cn('ent-badge', paymentStatusConfig[p.paymentStatus] || 'bg-slate-100')}>
                                            {p.paymentStatus?.replace(/([A-Z])/g, ' $1').trim()}
                                        </span>
                                        <span className={cn('ent-badge', p.deliveryStatus === 'Received'
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-slate-100 text-slate-500')}>
                                            {p.deliveryStatus === 'Received' ? 'Received' : 'Pending Delivery'}
                                        </span>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-1 text-xs text-slate-600">
                                    <p><span className="text-slate-400">Vendor: </span>{p.vendorName}</p>
                                    <p><span className="text-slate-400">Total: </span>{fmtCurrency(p.totalAmount)}</p>
                                    <p><span className="text-slate-400">Qty: </span>{p.quantity}</p>
                                    <p><span className="text-slate-400">Date: </span>{fmtDate(p.purchaseDate)}</p>
                                </div>
                                <div className="flex gap-2 mt-3">
                                    <button onClick={() => navigate(`/procurement/asset/${p.id}/view`)} className="flex-1 py-1.5 border border-violet-200 rounded-lg text-xs font-bold text-violet-700 hover:bg-violet-50">View</button>
                                    <button onClick={() => navigate(`/procurement/asset/${p.id}/invoice`)} className="flex-1 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50">Invoice</button>
                                    {p.deliveryStatus !== 'Received' && (
                                        <button
                                            onClick={() => handleReceive(p.id, p.procurementNumber)}
                                            disabled={isReceiving}
                                            className="flex-1 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                                        >
                                            Receive
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(p.id, p.procurementNumber)}
                                        disabled={isDeleting}
                                        className="flex-1 py-1.5 border border-red-200 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

        {/* Confirmation Modal */}
        {confirmModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setConfirmModal(null)} />
                <div className="relative bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 space-y-5 animate-fade-in">
                    <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${confirmModal.type === 'receive' ? 'bg-emerald-50' : 'bg-red-50'}`}>
                            {confirmModal.type === 'receive'
                                ? <PackageCheck className="w-6 h-6 text-emerald-600" />
                                : <AlertTriangle className="w-6 h-6 text-red-500" />}
                        </div>
                        <div>
                            <h3 className="text-base font-black text-slate-900">
                                {confirmModal.type === 'receive' ? 'Receive Assets' : 'Delete Procurement'}
                            </h3>
                            <p className="text-[11px] font-mono text-slate-400 mt-0.5">{confirmModal.procurementNumber}</p>
                        </div>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed">
                        {confirmModal.type === 'receive'
                            ? <>Mark assets from <span className="font-bold text-slate-900">{confirmModal.procurementNumber}</span> as received? This will add them to <span className="font-bold text-emerald-700">RK BAJAJ stock inventory</span> and create individual asset unit records.</>
                            : <>Permanently delete <span className="font-bold text-slate-900">{confirmModal.procurementNumber}</span>? This action <span className="font-bold text-red-600">cannot be undone</span>.</>}
                    </p>

                    <div className="flex gap-3">
                        <button
                            onClick={handleConfirm}
                            className={`flex-1 h-10 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${confirmModal.type === 'receive' ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-red-600 text-white hover:bg-red-700'}`}
                        >
                            {confirmModal.type === 'receive' ? 'Yes, Receive' : 'Yes, Delete'}
                        </button>
                        <button
                            onClick={() => setConfirmModal(null)}
                            className="flex-1 h-10 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
    );
};

export default AssetProcurementList;
