import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, FileText, CheckCircle, XCircle, Clock, Edit, Trash2, RefreshCw, Eye } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useGetVendorContractsQuery, useDeleteVendorContractMutation, useGenerateContractPaymentScheduleMutation } from '../../store/api/vendorContractApiSlice';
import { useToast } from '../../context/ToastContext';
import ConfirmationModal from '../../components/ConfirmationModal';

const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
    Approved: { color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <CheckCircle className="w-3 h-3" /> },
    Rejected: { color: 'bg-red-100 text-red-700 border-red-200', icon: <XCircle className="w-3 h-3" /> },
    Pending: { color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: <Clock className="w-3 h-3" /> },
    Submitted: { color: 'bg-blue-100 text-blue-700 border-blue-200', icon: <Clock className="w-3 h-3" /> },
    Active: { color: 'bg-blue-100 text-blue-700 border-blue-200', icon: <CheckCircle className="w-3 h-3" /> },
    Expired: { color: 'bg-slate-100 text-slate-600 border-slate-200', icon: <XCircle className="w-3 h-3" /> },
};

const VendorContracts = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [search, setSearch] = useState('');
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const { data: contracts, isLoading } = useGetVendorContractsQuery(undefined);
    const [deleteContract, { isLoading: isDeleting }] = useDeleteVendorContractMutation();
    const [generateSchedule, { isLoading: isGenerating }] = useGenerateContractPaymentScheduleMutation();
    const [generatingId, setGeneratingId] = useState<number | null>(null);

    const handleGeneratePayments = async (contractId: number) => {
        setGeneratingId(contractId);
        try {
            const result: any = await generateSchedule(contractId).unwrap();
            addToast(`${result?.length ?? 0} payment schedule(s) generated successfully`, 'success');
        } catch {
            addToast('Failed to generate payment schedule', 'error');
        } finally {
            setGeneratingId(null);
        }
    };

    const filtered = contracts?.filter((c: any) =>
        c.contractName?.toLowerCase().includes(search.toLowerCase()) ||
        c.contractNumber?.toLowerCase().includes(search.toLowerCase()) ||
        c.vendorName?.toLowerCase().includes(search.toLowerCase())
    ) || [];

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
    const fmtCurrency = (amount: number) => amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }) || '—';

    const handleDelete = async () => {
        if (!deleteId) return;
        try {
            await deleteContract(deleteId).unwrap();
            addToast('Contract deleted successfully', 'success');
            setDeleteId(null);
        } catch {
            addToast('Failed to delete contract', 'error');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            <ConfirmationModal
                isOpen={!!deleteId}
                title="Delete Contract"
                message="Are you sure you want to delete this vendor contract? This action cannot be undone."
                confirmText={isDeleting ? 'Deleting...' : 'Delete'}
                type="danger"
                onConfirm={handleDelete}
                onClose={() => setDeleteId(null)}
            />

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Vendor Contracts</h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-primary-500" />
                        {filtered.length} contract{filtered.length !== 1 ? 's' : ''} on record
                    </p>
                </div>
                <button
                    onClick={() => navigate('/vendors/contracts/create')}
                    className="flex items-center gap-2 px-5 h-10 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-lg shadow-slate-900/10"
                >
                    <Plus className="w-4 h-4" /> New Contract
                </button>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search by contract name, number or vendor..."
                    className="ent-input pl-10 w-full"
                />
            </div>

            {/* Content */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <FileText className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">No contracts found</p>
                </div>
            ) : (
                <div className="ent-table-container hidden md:block">
                    <table className="ent-table">
                        <thead>
                            <tr>
                                <th>Contract</th>
                                <th>Vendor</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Amount</th>
                                <th>Billing Cycle</th>
                                <th className="text-center">Status</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((c: any) => {
                                const cfg = statusConfig[c.status] || statusConfig['Pending'];
                                return (
                                    <tr key={c.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => navigate(`/vendors/contracts/${c.id}`)}>
                                        <td>
                                            <p className="text-xs font-bold text-slate-900">{c.contractName}</p>
                                            <p className="text-[10px] text-slate-400 font-mono">{c.contractNumber}</p>
                                        </td>
                                        <td className="text-xs text-slate-600">{c.vendorName || '—'}</td>
                                        <td className="text-xs text-slate-600">{fmtDate(c.contractStartDate)}</td>
                                        <td className="text-xs text-slate-600">{fmtDate(c.contractEndDate)}</td>
                                        <td className="text-xs font-bold text-slate-800">{fmtCurrency(c.contractAmount)}</td>
                                        <td className="text-xs text-slate-600">{c.billingCycle || '—'}</td>
                                        <td className="text-center">
                                            <span className={cn('ent-badge flex items-center gap-1 w-fit mx-auto', cfg.color)}>
                                                {cfg.icon}
                                                {c.status}
                                            </span>
                                        </td>
                                        <td onClick={e => e.stopPropagation()}>
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => navigate(`/vendors/contracts/${c.id}`)}
                                                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 transition-all"
                                                    title="View contract"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => handleGeneratePayments(c.id)}
                                                    disabled={generatingId === c.id || isGenerating}
                                                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-emerald-600 hover:border-emerald-300 hover:bg-emerald-50 transition-all disabled:opacity-40"
                                                    title="Generate payment schedule"
                                                >
                                                    <RefreshCw className={cn("w-3.5 h-3.5", generatingId === c.id && "animate-spin")} />
                                                </button>
                                                <button
                                                    onClick={() => navigate(`/vendors/contracts/edit/${c.id}`)}
                                                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-primary-600 hover:border-primary-300 hover:bg-primary-50 transition-all"
                                                    title="Edit contract"
                                                >
                                                    <Edit className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteId(c.id)}
                                                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-300 hover:bg-red-50 transition-all"
                                                    title="Delete contract"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Mobile Cards */}
            {!isLoading && filtered.length > 0 && (
                <div className="md:hidden space-y-3">
                    {filtered.map((c: any) => {
                        const cfg = statusConfig[c.status] || statusConfig['Pending'];
                        return (
                            <div key={c.id} className="ent-card p-4 cursor-pointer" onClick={() => navigate(`/vendors/contracts/${c.id}`)}>
                                <div className="flex items-start justify-between gap-3 mb-2">
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">{c.contractName}</p>
                                        <p className="text-[10px] text-slate-400 font-mono">{c.contractNumber}</p>
                                    </div>
                                    <span className={cn('ent-badge flex items-center gap-1', cfg.color)}>
                                        {cfg.icon} {c.status}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-600 mb-3">
                                    <p><span className="text-slate-400">Vendor: </span>{c.vendorName}</p>
                                    <p><span className="text-slate-400">Amount: </span>{fmtCurrency(c.contractAmount)}</p>
                                    <p><span className="text-slate-400">Start: </span>{fmtDate(c.contractStartDate)}</p>
                                    <p><span className="text-slate-400">End: </span>{fmtDate(c.contractEndDate)}</p>
                                </div>
                                <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                                    <button
                                        onClick={() => handleGeneratePayments(c.id)}
                                        disabled={generatingId === c.id || isGenerating}
                                        className="flex-1 h-8 flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-all disabled:opacity-40"
                                    >
                                        <RefreshCw className={cn("w-3 h-3", generatingId === c.id && "animate-spin")} /> Payments
                                    </button>
                                    <button
                                        onClick={() => navigate(`/vendors/contracts/edit/${c.id}`)}
                                        className="flex-1 h-8 flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 transition-all"
                                    >
                                        <Edit className="w-3 h-3" /> Edit
                                    </button>
                                    <button
                                        onClick={() => setDeleteId(c.id)}
                                        className="flex-1 h-8 flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all"
                                    >
                                        <Trash2 className="w-3 h-3" /> Delete
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default VendorContracts;
