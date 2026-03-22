import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, ShieldAlert, Pencil, IndianRupee, Calendar, Package, Building2, CreditCard, CheckCircle2, Clock, Plus, Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useGetAMCContractQuery, useGetAmcPaymentSchedulesQuery, useGenerateAmcPaymentScheduleMutation, useMarkAmcPaymentPaidMutation } from '../../store/api/amcApiSlice';
import { useToast } from '../../context/ToastContext';

const AMCDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { addToast } = useToast();

    const { data: amc, isLoading } = useGetAMCContractQuery(Number(id));
    const { data: payments, isLoading: isPaymentsLoading } = useGetAmcPaymentSchedulesQuery(Number(id), { skip: !id });
    const [generateSchedule, { isLoading: isGenerating }] = useGenerateAmcPaymentScheduleMutation();
    const [markPaid, { isLoading: isMarkingPaid }] = useMarkAmcPaymentPaidMutation();

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
    const fmtCurrency = (amount: number) => amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }) || '—';

    const handleGenerateSchedule = async () => {
        try {
            await generateSchedule(Number(id)).unwrap();
            addToast('Payment schedule generated', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to generate schedule', 'error');
        }
    };

    const handleMarkPaid = async (scheduleId: number) => {
        try {
            await markPaid(scheduleId).unwrap();
            addToast('Payment marked as paid', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to mark payment', 'error');
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!amc) {
        return (
            <div className="max-w-3xl mx-auto">
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <ShieldCheck className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">AMC contract not found</p>
                </div>
            </div>
        );
    }

    const isExpired = amc.daysUntilExpiry < 0;
    const isExpiringSoon = !isExpired && amc.daysUntilExpiry <= 30;

    const paidCount = payments?.filter((p: any) => p.status === 'Paid').length || 0;
    const pendingCount = payments?.filter((p: any) => p.status !== 'Paid').length || 0;
    const totalPaid = payments?.filter((p: any) => p.status === 'Paid').reduce((s: number, p: any) => s + p.amount, 0) || 0;

    return (
        <div className="max-w-3xl mx-auto space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/maintenance/amc')} className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all">
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex-1 min-w-0">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">AMC Contract</h1>
                    <p className="text-[11px] font-mono text-slate-500 mt-0.5">{amc.amcNumber}</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className={cn('ent-badge border', amc.status === 'Active' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200')}>
                        {amc.status}
                    </span>
                    {isExpired && <span className="ent-badge bg-red-100 text-red-700 border border-red-200">Expired</span>}
                    {isExpiringSoon && <span className="ent-badge bg-yellow-100 text-yellow-700 border border-yellow-200">{amc.daysUntilExpiry}d left</span>}
                    <button onClick={() => navigate(`/maintenance/amc/edit/${id}`)} className="flex items-center gap-2 px-4 h-9 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">
                        <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                    { label: 'AMC Amount', value: fmtCurrency(amc.amcAmount), icon: IndianRupee, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Start Date', value: fmtDate(amc.amcStartDate), icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'End Date', value: fmtDate(amc.amcEndDate), icon: Calendar, color: isExpired ? 'text-red-600' : isExpiringSoon ? 'text-yellow-600' : 'text-slate-600', bg: isExpired ? 'bg-red-50' : isExpiringSoon ? 'bg-yellow-50' : 'bg-slate-50' },
                    { label: 'Days Until Expiry', value: isExpired ? 'Expired' : `${amc.daysUntilExpiry} days`, icon: isExpired ? ShieldAlert : ShieldCheck, color: isExpired ? 'text-red-600' : isExpiringSoon ? 'text-yellow-600' : 'text-emerald-600', bg: isExpired ? 'bg-red-50' : isExpiringSoon ? 'bg-yellow-50' : 'bg-emerald-50' },
                ].map(stat => (
                    <div key={stat.label} className="ent-card p-4">
                        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center mb-3', stat.bg)}>
                            <stat.icon className={cn('w-4 h-4', stat.color)} />
                        </div>
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</p>
                        <p className="text-base font-black text-slate-900 mt-1">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Details */}
            <div className="ent-card p-6 space-y-5">
                <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-3">Contract Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                            <Package className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset</p>
                            <p className="text-sm font-bold text-slate-800 mt-0.5">{amc.assetName}</p>
                            {amc.serialNumber && <p className="text-[10px] font-mono text-slate-400">{amc.serialNumber}</p>}
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center shrink-0">
                            <Building2 className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vendor</p>
                            <p className="text-sm font-bold text-slate-800 mt-0.5">{amc.vendorName}</p>
                        </div>
                    </div>
                </div>

                {amc.notes && (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Notes</p>
                        <p className="text-sm text-slate-700">{amc.notes}</p>
                    </div>
                )}

                <div className="pt-2 border-t border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Created</p>
                    <p className="text-xs font-bold text-slate-600 mt-0.5">{fmtDate(amc.createdAt)}</p>
                </div>
            </div>

            {/* Payment Schedules */}
            <div className="ent-card overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-slate-400" />
                        <h2 className="text-xs font-black text-slate-700 uppercase tracking-widest">Payment Schedule</h2>
                    </div>
                    {payments && payments.length > 0 ? (
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-bold text-slate-500">
                                <span className="text-emerald-600 font-black">{paidCount}</span> paid ·{' '}
                                <span className="text-orange-500 font-black">{pendingCount}</span> pending
                            </span>
                        </div>
                    ) : (
                        <button
                            onClick={handleGenerateSchedule}
                            disabled={isGenerating}
                            className="flex items-center gap-1.5 px-3 h-8 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-primary-500 transition-colors disabled:opacity-50"
                        >
                            {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                            Generate Schedule
                        </button>
                    )}
                </div>

                {isPaymentsLoading ? (
                    <div className="flex items-center justify-center py-10">
                        <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : !payments || payments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <CreditCard className="w-8 h-8 text-slate-200 mb-2" />
                        <p className="text-xs font-bold text-slate-400">No payment schedule generated yet</p>
                        <p className="text-[10px] text-slate-300 mt-1">Click "Generate Schedule" to create installments</p>
                    </div>
                ) : (
                    <>
                        {/* Payment summary bar */}
                        {totalPaid > 0 && (
                            <div className="px-5 py-3 bg-emerald-50/50 border-b border-slate-100 flex items-center justify-between">
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total Paid</p>
                                <p className="text-sm font-black text-emerald-700">{fmtCurrency(totalPaid)}</p>
                            </div>
                        )}

                        <div className="divide-y divide-slate-50">
                            {payments.map((p: any) => {
                                const isPaid = p.status === 'Paid';
                                const dueDate = new Date(p.dueDate);
                                const isOverdue = !isPaid && dueDate < new Date();
                                return (
                                    <div key={p.id} className={cn(
                                        'px-5 py-4 flex items-center justify-between gap-4',
                                        isPaid ? 'bg-emerald-50/30' : isOverdue ? 'bg-red-50/30' : ''
                                    )}>
                                        <div className="flex items-center gap-3">
                                            <div className={cn(
                                                'w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[11px] font-black',
                                                isPaid ? 'bg-emerald-100 text-emerald-700' : isOverdue ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'
                                            )}>
                                                {p.installmentNumber}
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-slate-800">Installment #{p.installmentNumber}</p>
                                                <div className="flex items-center gap-1.5 mt-0.5">
                                                    <Clock className="w-3 h-3 text-slate-400" />
                                                    <p className={cn('text-[10px] font-bold', isOverdue ? 'text-red-500' : 'text-slate-400')}>
                                                        Due: {fmtDate(p.dueDate)}
                                                        {isOverdue && ' · Overdue'}
                                                    </p>
                                                </div>
                                                {isPaid && p.paidDate && (
                                                    <p className="text-[10px] font-bold text-emerald-600 mt-0.5">
                                                        Paid on {fmtDate(p.paidDate)}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 shrink-0">
                                            <p className="text-sm font-black text-slate-900">{fmtCurrency(p.amount)}</p>
                                            {isPaid ? (
                                                <span className="flex items-center gap-1 text-[10px] font-black text-emerald-600">
                                                    <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                                                </span>
                                            ) : (
                                                <button
                                                    onClick={() => handleMarkPaid(p.id)}
                                                    disabled={isMarkingPaid}
                                                    className="px-3 h-7 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-primary-500 transition-colors disabled:opacity-50 flex items-center gap-1"
                                                >
                                                    {isMarkingPaid ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                                                    Mark Paid
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default AMCDetail;
