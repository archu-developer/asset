import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, CheckCircle, XCircle, Clock, Edit, RefreshCw, CreditCard, AlertTriangle, IndianRupee, ThumbsUp, ThumbsDown } from 'lucide-react';
import { cn } from '../../utils/cn';
import {
    useGetVendorContractQuery,
    useGetContractPaymentSchedulesQuery,
    useGenerateContractPaymentScheduleMutation,
    useMarkContractPaymentPaidMutation,
    useApproveVendorContractMutation,
    useRejectVendorContractMutation,
} from '../../store/api/vendorContractApiSlice';
import { useToast } from '../../context/ToastContext';

const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
    Approved: { color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <CheckCircle className="w-3 h-3" /> },
    Rejected: { color: 'bg-red-100 text-red-700 border-red-200', icon: <XCircle className="w-3 h-3" /> },
    Pending: { color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: <Clock className="w-3 h-3" /> },
    Submitted: { color: 'bg-blue-100 text-blue-700 border-blue-200', icon: <Clock className="w-3 h-3" /> },
    Active: { color: 'bg-blue-100 text-blue-700 border-blue-200', icon: <CheckCircle className="w-3 h-3" /> },
    Expired: { color: 'bg-slate-100 text-slate-600 border-slate-200', icon: <XCircle className="w-3 h-3" /> },
};

const VendorContractDetail = () => {
    const { id } = useParams<{ id: string }>();
    const contractId = Number(id);
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [generating, setGenerating] = useState(false);
    const [payingId, setPayingId] = useState<number | null>(null);
    const [approving, setApproving] = useState(false);
    const [rejecting, setRejecting] = useState(false);

    const { data: contract, isLoading } = useGetVendorContractQuery(contractId);
    const { data: schedules, isLoading: loadingSchedules } = useGetContractPaymentSchedulesQuery(contractId);
    const [generateSchedule] = useGenerateContractPaymentScheduleMutation();
    const [markPaid] = useMarkContractPaymentPaidMutation();
    const [approveContract] = useApproveVendorContractMutation();
    const [rejectContract] = useRejectVendorContractMutation();

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
    const fmtCurrency = (n: number) => n?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }) || '—';

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            const result: any = await generateSchedule(contractId).unwrap();
            addToast(`${result?.length ?? 0} payment schedule(s) generated`, 'success');
        } catch {
            addToast('Failed to generate payment schedule', 'error');
        } finally {
            setGenerating(false);
        }
    };

    const handleMarkPaid = async (scheduleId: number) => {
        setPayingId(scheduleId);
        try {
            await markPaid(scheduleId).unwrap();
            addToast('Payment marked as paid', 'success');
        } catch {
            addToast('Failed to mark payment as paid', 'error');
        } finally {
            setPayingId(null);
        }
    };

    const handleApprove = async () => {
        setApproving(true);
        try {
            await approveContract(contractId).unwrap();
            addToast('Contract approved successfully', 'success');
        } catch {
            addToast('Failed to approve contract', 'error');
        } finally {
            setApproving(false);
        }
    };

    const handleReject = async () => {
        setRejecting(true);
        try {
            await rejectContract({ id: contractId }).unwrap();
            addToast('Contract rejected', 'success');
        } catch {
            addToast('Failed to reject contract', 'error');
        } finally {
            setRejecting(false);
        }
    };

    const today = new Date();
    const paidTotal = schedules?.filter((s: any) => s.status === 'Paid').reduce((sum: number, s: any) => sum + s.amount, 0) ?? 0;
    const pendingTotal = schedules?.filter((s: any) => s.status !== 'Paid').reduce((sum: number, s: any) => sum + s.amount, 0) ?? 0;
    const overdueCount = schedules?.filter((s: any) => s.status !== 'Paid' && new Date(s.dueDate) < today).length ?? 0;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!contract) {
        return (
            <div className="ent-card flex flex-col items-center justify-center py-16">
                <p className="text-sm font-bold text-slate-400">Contract not found</p>
                <button onClick={() => navigate('/vendors/contracts')} className="mt-4 text-xs text-primary-500 hover:underline">
                    Back to Contracts
                </button>
            </div>
        );
    }

    const cfg = statusConfig[contract.status] || statusConfig['Pending'];

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate('/vendors/contracts')}
                        className="w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 text-slate-600" />
                    </button>
                    <div>
                        <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                            <FileText className="w-5 h-5 text-indigo-500" />
                            {contract.contractName}
                        </h1>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">{contract.contractNumber}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {(contract.status === 'Submitted' || contract.status === 'Pending') && (
                        <>
                            <button
                                onClick={handleApprove}
                                disabled={approving || rejecting}
                                className="flex items-center gap-2 px-4 h-9 bg-emerald-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-emerald-700 transition-all disabled:opacity-50"
                            >
                                <ThumbsUp className="w-3.5 h-3.5" />
                                {approving ? 'Approving...' : 'Approve'}
                            </button>
                            <button
                                onClick={handleReject}
                                disabled={approving || rejecting}
                                className="flex items-center gap-2 px-4 h-9 bg-red-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-red-700 transition-all disabled:opacity-50"
                            >
                                <ThumbsDown className="w-3.5 h-3.5" />
                                {rejecting ? 'Rejecting...' : 'Reject'}
                            </button>
                        </>
                    )}
                    <button
                        onClick={() => navigate(`/vendors/contracts/edit/${contract.id}`)}
                        className="flex items-center gap-2 px-4 h-9 border border-slate-200 text-slate-600 text-xs font-black uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all"
                    >
                        <Edit className="w-3.5 h-3.5" /> Edit
                    </button>
                </div>
            </div>

            {/* Contract Info Card */}
            <div className="ent-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">Contract Details</h2>
                    <span className={cn('ent-badge flex items-center gap-1', cfg.color)}>
                        {cfg.icon} {contract.status}
                    </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Vendor</p>
                        <p className="text-sm font-bold text-slate-800 mt-1">{contract.vendorName || '—'}</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Contract Amount</p>
                        <p className="text-sm font-black text-slate-900 mt-1 flex items-center gap-1">
                            <IndianRupee className="w-3.5 h-3.5 text-slate-500" />
                            {fmtCurrency(contract.contractAmount)}
                        </p>
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Billing Cycle</p>
                        <p className="text-sm font-bold text-slate-800 mt-1">{contract.billingCycle || '—'}</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Duration</p>
                        <p className="text-sm font-bold text-slate-800 mt-1">
                            {fmtDate(contract.contractStartDate)} → {fmtDate(contract.contractEndDate)}
                        </p>
                    </div>
                </div>
                {contract.notes && (
                    <div className="pt-3 border-t border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Notes</p>
                        <p className="text-xs text-slate-600">{contract.notes}</p>
                    </div>
                )}
            </div>

            {/* Payment Summary */}
            {schedules && schedules.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Installments', value: schedules.length, icon: CreditCard, color: 'text-slate-600', bg: 'bg-slate-50' },
                        { label: 'Paid', value: schedules.filter((s: any) => s.status === 'Paid').length, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                        { label: 'Overdue', value: overdueCount, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
                        { label: 'Pending Amount', value: fmtCurrency(pendingTotal), icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
                    ].map(s => (
                        <div key={s.label} className={cn('ent-card p-4 flex items-center gap-3', s.bg)}>
                            <s.icon className={cn('w-5 h-5', s.color)} />
                            <div>
                                <p className="text-lg font-black text-slate-900">{s.value}</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{s.label}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Payment Schedule */}
            <div className="ent-card overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-xs font-black uppercase tracking-widest text-slate-600">Payment Schedule</h2>
                    <div className="flex items-center gap-3">
                        {schedules && schedules.length > 0 && (
                            <span className="text-[10px] font-bold text-slate-400">
                                Paid: {fmtCurrency(paidTotal)} · Pending: {fmtCurrency(pendingTotal)}
                            </span>
                        )}
                        <button
                            onClick={handleGenerate}
                            disabled={generating}
                            className="flex items-center gap-1.5 px-3 h-8 border border-slate-200 text-slate-600 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-all disabled:opacity-40"
                        >
                            <RefreshCw className={cn('w-3 h-3', generating && 'animate-spin')} />
                            {generating ? 'Generating...' : 'Regenerate'}
                        </button>
                    </div>
                </div>

                {loadingSchedules ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : !schedules || schedules.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-14 text-center px-8">
                        <CreditCard className="w-10 h-10 text-slate-200 mb-3" />
                        <p className="text-sm font-bold text-slate-400">No payment schedule yet</p>
                        <p className="text-xs text-slate-400 mt-1">Click Regenerate to auto-generate installments</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50">
                                    {['#', 'Due Date', 'Amount', 'Status', 'Paid Date', 'Action'].map(h => (
                                        <th key={h} className="px-5 py-3 text-left font-black text-slate-500 uppercase tracking-widest text-[10px]">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {schedules.map((s: any) => {
                                    const isOverdue = new Date(s.dueDate) < today && s.status !== 'Paid';
                                    return (
                                        <tr key={s.id} className={cn(
                                            'transition-colors',
                                            s.status === 'Paid' ? 'opacity-60 bg-emerald-50/30' : isOverdue ? 'bg-red-50/50' : 'hover:bg-slate-50'
                                        )}>
                                            <td className="px-5 py-3 font-bold text-slate-700">#{s.installmentNumber}</td>
                                            <td className="px-5 py-3 text-slate-600">{fmtDate(s.dueDate)}</td>
                                            <td className="px-5 py-3 font-black text-slate-900">{fmtCurrency(s.amount)}</td>
                                            <td className="px-5 py-3">
                                                <span className={cn('px-2 py-0.5 rounded-full text-[9px] font-black uppercase',
                                                    s.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                                                    isOverdue ? 'bg-red-100 text-red-700' :
                                                    'bg-yellow-100 text-yellow-700')}>
                                                    {isOverdue ? 'OVERDUE' : s.status.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-slate-500">{s.paidDate ? fmtDate(s.paidDate) : '—'}</td>
                                            <td className="px-5 py-3">
                                                {s.status !== 'Paid' && (
                                                    <button
                                                        onClick={() => handleMarkPaid(s.id)}
                                                        disabled={payingId === s.id}
                                                        className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-[9px] font-black uppercase hover:bg-emerald-700 transition-colors disabled:opacity-50"
                                                    >
                                                        {payingId === s.id ? '...' : 'Mark Paid'}
                                                    </button>
                                                )}
                                                {s.status === 'Paid' && (
                                                    <span className="flex items-center gap-1 text-emerald-600 text-[10px] font-bold">
                                                        <CheckCircle className="w-3 h-3" /> Paid
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VendorContractDetail;
