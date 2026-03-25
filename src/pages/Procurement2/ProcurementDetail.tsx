import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CreditCard, PackageCheck, Loader2, FileText, CheckCircle, Clock, PauseCircle, AlertCircle, CalendarDays, Plus, Eye, Download, Image, File, Trash2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import {
    useGetProcurementQuery,
    useGetPaymentHistoryQuery,
    useUpdatePaymentMutation,
    useReceiveProcurementMutation,
    useGetPaymentSchedulesQuery,
    useGeneratePaymentScheduleMutation,
    useMarkSchedulePaidMutation,
} from '../../store/api/assetProcurementApiSlice';
import { useGetDocumentsByEntityQuery, useDeleteDocumentMutation } from '../../store/api/documentApiSlice';

const paymentStatusConfig: Record<string, { cls: string; icon: any; label: string }> = {
    FullyPaid:      { cls: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: CheckCircle,  label: 'Fully Paid' },
    PartiallyPaid:  { cls: 'bg-yellow-100 text-yellow-700 border-yellow-200',   icon: Clock,         label: 'Partially Paid' },
    OnHold:         { cls: 'bg-orange-100 text-orange-700 border-orange-200',   icon: PauseCircle,   label: 'On Hold' },
    PendingPayment: { cls: 'bg-red-100 text-red-700 border-red-200',            icon: AlertCircle,   label: 'Pending Payment' },
};

const fmtCurrency = (n: number) =>
    (n || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

const fmtDate = (d: string | null) =>
    d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const fmtDateTime = (d: string | null) =>
    d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

const ProcurementDetail = () => {
    const { id } = useParams<{ id: string }>();
    const procId = Number(id);
    const navigate = useNavigate();
    const { addToast } = useToast();

    const { data: proc, isLoading } = useGetProcurementQuery(procId);
    const { data: history } = useGetPaymentHistoryQuery(procId);
    const { data: schedules } = useGetPaymentSchedulesQuery(procId);
    const [updatePayment, { isLoading: isUpdating }] = useUpdatePaymentMutation();
    const [receiveProcurement, { isLoading: isReceiving }] = useReceiveProcurementMutation();
    const [generateSchedule, { isLoading: isGenerating }] = useGeneratePaymentScheduleMutation();
    const [markPaid, { isLoading: isMarkingPaid }] = useMarkSchedulePaidMutation();
    const { data: procDocuments = [] } = useGetDocumentsByEntityQuery({ entityType: 'Procurement', entityId: procId });
    const [deleteDocument] = useDeleteDocumentMutation();

    const [showPayModal, setShowPayModal] = useState(false);
    const [showReceiveConfirm, setShowReceiveConfirm] = useState(false);
    const [payForm, setPayForm] = useState({ amountNow: '', notes: '' });
    const [showScheduleForm, setShowScheduleForm] = useState(false);
    const [scheduleForm, setScheduleForm] = useState({ numberOfInstallments: '3', firstDueDate: '', notes: '' });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!proc) {
        return (
            <div className="flex flex-col items-center justify-center py-24">
                <p className="text-sm font-bold text-slate-400">Procurement not found</p>
                <button onClick={() => navigate('/procurement/asset')} className="mt-4 text-xs text-primary-600 underline">Back to list</button>
            </div>
        );
    }

    const paidPct = proc.totalAmount > 0 ? Math.min(100, (proc.paidAmount / proc.totalAmount) * 100) : 0;
    const cfg = paymentStatusConfig[proc.paymentStatus] || paymentStatusConfig.PendingPayment;
    const StatusIcon = cfg.icon;

    // Auto-suggest status based on amount entered
    const amountNow = Number(payForm.amountNow || 0);
    const projectedPaid = proc.paidAmount + amountNow;
    const autoStatus =
        projectedPaid <= 0 ? 'PendingPayment' :
        projectedPaid >= proc.totalAmount ? 'FullyPaid' :
        'PartiallyPaid';

    const handlePaySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (amountNow <= 0) { addToast('Enter amount to pay', 'error'); return; }
        try {
            await updatePayment({
                id: procId,
                additionalPayment: amountNow,
                paymentStatus: autoStatus,
                notes: payForm.notes || undefined,
            }).unwrap();
            addToast('Payment recorded successfully', 'success');
            setShowPayModal(false);
            setPayForm({ amountNow: '', notes: '' });
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to update payment', 'error');
        }
    };

    const handleGenerateSchedule = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!scheduleForm.firstDueDate) { addToast('Select first due date', 'error'); return; }
        try {
            await generateSchedule({
                id: procId,
                numberOfInstallments: Number(scheduleForm.numberOfInstallments),
                firstDueDate: scheduleForm.firstDueDate,
                notes: scheduleForm.notes || undefined,
            }).unwrap();
            addToast('Payment schedule generated', 'success');
            setShowScheduleForm(false);
            setScheduleForm({ numberOfInstallments: '3', firstDueDate: '', notes: '' });
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to generate schedule', 'error');
        }
    };

    const handleMarkPaid = async (scheduleId: number) => {
        try {
            await markPaid(scheduleId).unwrap();
            addToast('Installment marked as paid', 'success');
        } catch {
            addToast('Failed to mark as paid', 'error');
        }
    };

    const handleReceive = () => setShowReceiveConfirm(true);

    const confirmReceive = async () => {
        setShowReceiveConfirm(false);
        try {
            await receiveProcurement(procId).unwrap();
            addToast('Assets received and added to stock', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to receive assets', 'error');
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/procurement/asset')}
                    className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight font-mono">{proc.procurementNumber}</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">
                        {proc.vendorName} · {fmtDate(proc.purchaseDate)}
                    </p>
                </div>
                <div className="ml-auto flex gap-2">
                    <button
                        onClick={() => navigate(`/procurement/asset/${procId}/invoice`)}
                        className="flex items-center gap-2 px-4 h-10 border border-slate-200 text-slate-700 text-xs font-black uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all"
                    >
                        <FileText className="w-3.5 h-3.5" /> Invoice
                    </button>
                    {proc.deliveryStatus !== 'Received' && (
                        <button
                            onClick={handleReceive}
                            disabled={isReceiving}
                            className="flex items-center gap-2 px-4 h-10 border border-emerald-200 text-emerald-700 text-xs font-black uppercase tracking-widest rounded-xl hover:bg-emerald-50 transition-all disabled:opacity-50"
                        >
                            {isReceiving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <PackageCheck className="w-3.5 h-3.5" />}
                            Receive
                        </button>
                    )}
                    {proc.paymentStatus !== 'FullyPaid' && (
                        <button
                            onClick={() => setShowPayModal(true)}
                            className="flex items-center gap-2 px-5 h-10 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-lg shadow-slate-900/10"
                        >
                            <CreditCard className="w-4 h-4" /> Pay Now
                        </button>
                    )}
                </div>
            </div>

            {/* Procurement Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="ent-card bg-white p-5 space-y-3">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Asset Details</p>
                    <p className="text-sm font-black text-slate-900">{proc.assetName}</p>
                    <div className="text-xs text-slate-600 space-y-1">
                        <p><span className="text-slate-400">Vendor: </span>{proc.vendorName}</p>
                        <p><span className="text-slate-400">Quantity: </span><span className="font-bold">{proc.quantity}</span></p>
                        <p><span className="text-slate-400">Unit Price: </span>{fmtCurrency(proc.unitPrice)}</p>
                        {proc.invoiceNumber && <p><span className="text-slate-400">Invoice: </span><span className="font-mono">{proc.invoiceNumber}</span></p>}
                    </div>
                </div>

                {/* Payment Summary */}
                <div className="ent-card bg-white p-5 space-y-3 md:col-span-2">
                    <div className="flex items-center justify-between">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Payment Summary</p>
                        <span className={cn('ent-badge flex items-center gap-1', cfg.cls)}>
                            <StatusIcon className="w-3 h-3" /> {cfg.label}
                        </span>
                    </div>

                    {/* Amount breakdown */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="bg-slate-50 rounded-xl p-3 text-center">
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Total</p>
                            <p className="text-base font-black text-slate-900">{fmtCurrency(proc.totalAmount)}</p>
                        </div>
                        <div className="bg-emerald-50 rounded-xl p-3 text-center">
                            <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest mb-1">Paid</p>
                            <p className="text-base font-black text-emerald-700">{fmtCurrency(proc.paidAmount)}</p>
                        </div>
                        <div className={cn('rounded-xl p-3 text-center', proc.remainingAmount > 0 ? 'bg-red-50' : 'bg-slate-50')}>
                            <p className={cn('text-[10px] font-bold uppercase tracking-widest mb-1', proc.remainingAmount > 0 ? 'text-red-500' : 'text-slate-500')}>
                                Remaining
                            </p>
                            <p className={cn('text-base font-black', proc.remainingAmount > 0 ? 'text-red-700' : 'text-slate-400')}>
                                {fmtCurrency(proc.remainingAmount)}
                            </p>
                        </div>
                    </div>

                    {/* Progress bar */}
                    <div>
                        <div className="flex justify-between text-[10px] text-slate-500 font-bold mb-1">
                            <span>Payment Progress</span>
                            <span>{paidPct.toFixed(0)}%</span>
                        </div>
                        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                                className={cn('h-full rounded-full transition-all', paidPct >= 100 ? 'bg-emerald-500' : paidPct > 0 ? 'bg-yellow-400' : 'bg-red-300')}
                                style={{ width: `${paidPct}%` }}
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5">
                            <span className="text-slate-400">Delivery:</span>
                            <span className={cn('ent-badge', proc.deliveryStatus === 'Received' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200')}>
                                {proc.deliveryStatus === 'Received' ? 'Assets Received' : 'Pending Delivery'}
                            </span>
                        </div>
                        <span className="text-slate-400">By: {proc.procuredByName}</span>
                    </div>
                </div>
            </div>

            {/* Payment History */}
            <div className="ent-card bg-white p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <p className="text-sm font-black text-slate-900 uppercase tracking-wide">Payment History</p>
                    <p className="text-xs text-slate-400">{history?.length || 0} transaction{history?.length !== 1 ? 's' : ''}</p>
                </div>

                {!history?.length ? (
                    <div className="flex flex-col items-center justify-center py-8">
                        <CreditCard className="w-8 h-8 text-slate-200 mb-2" />
                        <p className="text-xs font-bold text-slate-400">No payments recorded yet</p>
                        {proc.paymentStatus !== 'FullyPaid' && (
                            <button onClick={() => setShowPayModal(true)} className="mt-3 text-xs text-primary-600 underline font-bold">
                                Record first payment
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="space-y-0 divide-y divide-slate-100">
                        {history.map((h: any, idx: number) => {
                            const hCfg = paymentStatusConfig[h.paymentStatus] || paymentStatusConfig.PendingPayment;
                            const HIcon = hCfg.icon;
                            return (
                                <div key={h.id} className="flex items-start gap-4 py-3">
                                    <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                                        <span className="text-[10px] font-black text-slate-500">#{idx + 1}</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2 flex-wrap">
                                            <p className="text-sm font-black text-emerald-700">+{fmtCurrency(h.amountPaid)}</p>
                                            <span className={cn('ent-badge flex items-center gap-1 text-[10px]', hCfg.cls)}>
                                                <HIcon className="w-3 h-3" /> {hCfg.label}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500">
                                            <span>Total paid: <span className="font-bold text-slate-700">{fmtCurrency(h.totalPaidAfter)}</span></span>
                                            <span>·</span>
                                            <span>Remaining: <span className={cn('font-bold', h.remainingAfter > 0 ? 'text-red-600' : 'text-emerald-600')}>{fmtCurrency(h.remainingAfter)}</span></span>
                                        </div>
                                        {h.notes && <p className="text-[11px] text-slate-500 mt-1 italic">"{h.notes}"</p>}
                                        <p className="text-[10px] text-slate-400 mt-0.5">{fmtDateTime(h.createdAt)} · {h.recordedByName}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Payment Schedule Section */}
            {proc.paymentStatus !== 'FullyPaid' && (
                <div className="ent-card bg-white p-5 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                            <CalendarDays className="w-4 h-4 text-primary-500" />
                            <p className="text-sm font-black text-slate-900 uppercase tracking-wide">Payment Schedule</p>
                        </div>
                        <button
                            onClick={() => setShowScheduleForm(!showScheduleForm)}
                            className="flex items-center gap-1.5 px-3 h-8 bg-slate-100 text-slate-700 text-xs font-black uppercase tracking-widest rounded-lg hover:bg-slate-200 transition-colors"
                        >
                            <Plus className="w-3.5 h-3.5" /> {schedules?.length ? 'Regenerate' : 'Create Schedule'}
                        </button>
                    </div>

                    {showScheduleForm && (
                        <form onSubmit={handleGenerateSchedule} className="bg-slate-50 rounded-xl p-4 space-y-4">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                Remaining: {fmtCurrency(proc.remainingAmount)} → Split into installments
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Installments *</label>
                                    <input
                                        type="number"
                                        value={scheduleForm.numberOfInstallments}
                                        onChange={e => setScheduleForm({ ...scheduleForm, numberOfInstallments: e.target.value })}
                                        className="ent-input w-full"
                                        min="1" max="60"
                                    />
                                    {Number(scheduleForm.numberOfInstallments) > 0 && proc.remainingAmount > 0 && (
                                        <p className="text-[10px] text-primary-600 font-bold">
                                            ≈ {fmtCurrency(proc.remainingAmount / Number(scheduleForm.numberOfInstallments))} / month
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">First Due Date *</label>
                                    <input
                                        type="date"
                                        value={scheduleForm.firstDueDate}
                                        onChange={e => setScheduleForm({ ...scheduleForm, firstDueDate: e.target.value })}
                                        className="ent-input w-full"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Notes</label>
                                    <input
                                        type="text"
                                        value={scheduleForm.notes}
                                        onChange={e => setScheduleForm({ ...scheduleForm, notes: e.target.value })}
                                        className="ent-input w-full"
                                        placeholder="Optional"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button type="submit" disabled={isGenerating}
                                    className="px-4 h-9 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-all flex items-center gap-2 disabled:opacity-50">
                                    {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Generate'}
                                </button>
                                <button type="button" onClick={() => setShowScheduleForm(false)}
                                    className="px-4 h-9 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}

                    {schedules && schedules.length > 0 ? (
                        <div className="space-y-2">
                            {schedules.map((s: any) => {
                                const daysUntil = s.daysUntilDue;
                                const urgency = s.status === 'Paid' ? 'paid'
                                    : s.status === 'Overdue' ? 'overdue'
                                    : daysUntil <= 7 ? 'critical'
                                    : daysUntil <= 15 ? 'high'
                                    : daysUntil <= 30 ? 'medium'
                                    : 'normal';
                                const rowStyle = {
                                    paid: 'border-emerald-100 bg-emerald-50/30',
                                    overdue: 'border-red-200 bg-red-50/40',
                                    critical: 'border-red-200 bg-red-50/20',
                                    high: 'border-red-100 bg-red-50/10',
                                    medium: 'border-yellow-100 bg-yellow-50/20',
                                    normal: 'border-slate-100 bg-white',
                                }[urgency];
                                const badgeStyle = {
                                    paid: 'bg-emerald-100 text-emerald-700',
                                    overdue: 'bg-red-600 text-white animate-pulse',
                                    critical: 'bg-red-700 text-white',
                                    high: 'bg-red-500 text-white',
                                    medium: 'bg-yellow-400 text-yellow-900',
                                    normal: 'bg-slate-100 text-slate-600',
                                }[urgency];

                                return (
                                    <div key={s.id} className={cn('flex items-center justify-between p-3 rounded-xl border', rowStyle)}>
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-black text-slate-400">#{s.installmentNumber}</span>
                                            <div>
                                                <p className="text-xs font-black text-slate-900">{fmtCurrency(s.amount)}</p>
                                                <p className="text-[10px] text-slate-500">Due: {fmtDate(s.dueDate)}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={cn('ent-badge text-[10px]', badgeStyle)}>
                                                {s.status === 'Paid' ? 'PAID' : s.status === 'Overdue' ? 'OVERDUE' : `${daysUntil}d left`}
                                            </span>
                                            {s.status !== 'Paid' && (
                                                <button
                                                    onClick={() => handleMarkPaid(s.id)}
                                                    disabled={isMarkingPaid}
                                                    className="px-2.5 h-7 bg-emerald-600 text-white rounded-lg text-[10px] font-black hover:bg-emerald-700 transition-all disabled:opacity-50"
                                                >
                                                    Mark Paid
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-6">
                            <CalendarDays className="w-8 h-8 text-slate-200 mb-2" />
                            <p className="text-xs font-bold text-slate-400">No payment schedule created</p>
                            <button onClick={() => setShowScheduleForm(true)} className="mt-2 text-xs text-primary-600 underline font-bold">
                                Create installment plan
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Procurement Documents */}
            <div className="ent-card bg-white p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-500" />
                        <p className="text-sm font-black text-slate-900 uppercase tracking-wide">Documents</p>
                    </div>
                    <p className="text-xs text-slate-400">{procDocuments.length} file{procDocuments.length !== 1 ? 's' : ''}</p>
                </div>

                {procDocuments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-6">
                        <FileText className="w-8 h-8 text-slate-200 mb-2" />
                        <p className="text-xs font-bold text-slate-400">No documents attached</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {procDocuments.map((doc: any) => (
                            <div key={doc.id} className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
                                <div className="w-9 h-9 rounded-lg bg-white border border-slate-100 flex items-center justify-center flex-shrink-0">
                                    {['JPG', 'JPEG', 'PNG'].includes(doc.fileType?.toUpperCase()) ? <Image className="w-4 h-4 text-blue-500" /> : <File className="w-4 h-4 text-red-500" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-slate-700 truncate">{doc.originalFileName}</p>
                                    <p className="text-[10px] text-slate-400">{doc.fileType} · {(doc.fileSize / 1024).toFixed(0)} KB · {new Date(doc.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="flex items-center gap-1 flex-shrink-0">
                                    <a href={`${(import.meta.env.VITE_API_BASE_URL || '').replace('/api', '')}${doc.fileUrl}`} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500" title="View">
                                        <Eye className="w-3.5 h-3.5" />
                                    </a>
                                    <a href={`${(import.meta.env.VITE_API_BASE_URL || '').replace('/api', '')}${doc.fileUrl}`} download className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-500" title="Download">
                                        <Download className="w-3.5 h-3.5" />
                                    </a>
                                    <button onClick={async () => { try { await deleteDocument(doc.id).unwrap(); addToast('Document deleted', 'success'); } catch { addToast('Failed to delete', 'error'); } }} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400" title="Delete">
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Receive Confirmation Modal */}
            {showReceiveConfirm && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-md" onClick={() => setShowReceiveConfirm(false)} />
                    <div className="relative bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 space-y-5 animate-fade-in">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center shrink-0">
                                <PackageCheck className="w-6 h-6 text-emerald-600" />
                            </div>
                            <div>
                                <h3 className="text-base font-black text-slate-900">Receive Assets</h3>
                                <p className="text-[11px] font-mono text-slate-400 mt-0.5">{proc.procurementNumber}</p>
                            </div>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Mark assets from <span className="font-bold text-slate-900">{proc.procurementNumber}</span> as received?
                            This will add them to <span className="font-bold text-emerald-700">RK GROUPS stock inventory</span> and create individual asset unit records.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={confirmReceive}
                                disabled={isReceiving}
                                className="flex-1 h-10 bg-emerald-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {isReceiving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Yes, Receive'}
                            </button>
                            <button
                                onClick={() => setShowReceiveConfirm(false)}
                                className="flex-1 h-10 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Pay Now Modal */}
            {showPayModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-md" onClick={() => setShowPayModal(false)} />
                    <div className="relative bg-white w-full max-w-[calc(100%-2rem)] sm:max-w-md rounded-2xl shadow-2xl p-4 sm:p-6 space-y-5 animate-scale-in">
                        <h3 className="text-lg font-black text-slate-900">Record Payment</h3>

                        {/* Amount summary */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-50 rounded-xl p-3">
                            <div className="text-center">
                                <p className="text-[10px] text-slate-400 font-bold uppercase">Total</p>
                                <p className="text-sm font-black text-slate-900">{fmtCurrency(proc.totalAmount)}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-[10px] text-emerald-500 font-bold uppercase">Paid</p>
                                <p className="text-sm font-black text-emerald-700">{fmtCurrency(proc.paidAmount)}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-[10px] text-red-400 font-bold uppercase">Remaining</p>
                                <p className="text-sm font-black text-red-700">{fmtCurrency(proc.remainingAmount)}</p>
                            </div>
                        </div>

                        <form onSubmit={handlePaySubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Amount Paying Now (₹) *</label>
                                <input
                                    type="number"
                                    value={payForm.amountNow}
                                    onChange={e => setPayForm({ ...payForm, amountNow: e.target.value })}
                                    className="ent-input w-full text-lg font-black"
                                    placeholder="0"
                                    min="0"
                                    max={proc.remainingAmount}
                                    autoFocus
                                />
                                {amountNow > 0 && (
                                    <div className="flex items-center gap-2 text-xs">
                                        <span className="text-slate-400">After payment:</span>
                                        <span className={cn('font-bold', autoStatus === 'FullyPaid' ? 'text-emerald-600' : autoStatus === 'PartiallyPaid' ? 'text-yellow-600' : 'text-red-600')}>
                                            {paymentStatusConfig[autoStatus].label}
                                        </span>
                                        <span className="text-slate-400">· Remaining: <span className="font-bold">{fmtCurrency(proc.remainingAmount - amountNow)}</span></span>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Notes (optional)</label>
                                <input
                                    type="text"
                                    value={payForm.notes}
                                    onChange={e => setPayForm({ ...payForm, notes: e.target.value })}
                                    className="ent-input w-full"
                                    placeholder="e.g. Paid via bank transfer, Cheque #1234..."
                                />
                            </div>

                            {/* Quick fill buttons */}
                            <div className="flex gap-2">
                                <button type="button" onClick={() => setPayForm({ ...payForm, amountNow: String(proc.remainingAmount) })}
                                    className="flex-1 py-1.5 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-700 hover:bg-emerald-50">
                                    Pay Full ({fmtCurrency(proc.remainingAmount)})
                                </button>
                                <button type="button" onClick={() => setPayForm({ ...payForm, amountNow: String(Math.floor(proc.remainingAmount / 2)) })}
                                    className="flex-1 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50">
                                    Pay Half
                                </button>
                            </div>

                            <div className="flex gap-3 pt-1">
                                <button type="submit" disabled={isUpdating || amountNow <= 0}
                                    className="flex-1 h-11 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                                    {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CreditCard className="w-4 h-4" /> Record Payment</>}
                                </button>
                                <button type="button" onClick={() => { setShowPayModal(false); setPayForm({ amountNow: '', notes: '' }); }}
                                    className="flex-1 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProcurementDetail;
