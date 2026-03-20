import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, IndianRupee, CreditCard, Loader2, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/cn';
import {
    useGetBillingSchedulesQuery,
    useGenerateBillingScheduleMutation,
    useMarkBillingPaidMutation,
} from '../../store/api/maintenanceApiSlice';
import { useGetScheduleQuery } from '../../store/api/maintenanceApiSlice';
import { useToast } from '../../context/ToastContext';

const MaintenanceBillingPage = () => {
    const { id } = useParams<{ id: string }>();
    const scheduleId = Number(id);
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [installments, setInstallments] = useState('');

    const { data: schedule, isLoading: loadingSchedule } = useGetScheduleQuery(scheduleId);
    const { data: billings, isLoading: loadingBillings } = useGetBillingSchedulesQuery(scheduleId);
    const [generateBilling, { isLoading: generating }] = useGenerateBillingScheduleMutation();
    const [markPaid, { isLoading: paying }] = useMarkBillingPaidMutation();

    const handleGenerate = async () => {
        if (!installments || Number(installments) < 1) {
            addToast('Enter a valid number of installments', 'error');
            return;
        }
        try {
            await generateBilling({ scheduleId, numberOfInstallments: Number(installments) }).unwrap();
            addToast('Billing schedule generated', 'success');
            setInstallments('');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to generate', 'error');
        }
    };

    const handleMarkPaid = async (billingId: number) => {
        try {
            await markPaid(billingId).unwrap();
            addToast('Payment marked as paid', 'success');
        } catch {
            addToast('Failed to mark paid', 'error');
        }
    };

    const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const fmtCurrency = (n: number) => n.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

    const paidTotal = billings?.filter((b: any) => b.status === 'Paid').reduce((s: number, b: any) => s + b.amount, 0) ?? 0;
    const pendingTotal = billings?.filter((b: any) => b.status !== 'Paid').reduce((s: number, b: any) => s + b.amount, 0) ?? 0;
    const paidCount = billings?.filter((b: any) => b.status === 'Paid').length ?? 0;
    const overdueCount = billings?.filter((b: any) => b.status !== 'Paid' && new Date(b.dueDate) < new Date()).length ?? 0;

    if (loadingSchedule) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!schedule) {
        return (
            <div className="ent-card flex flex-col items-center justify-center py-16">
                <p className="text-sm font-bold text-slate-400">Schedule not found</p>
                <button onClick={() => navigate('/maintenance/schedules')} className="mt-4 text-xs text-primary-500 hover:underline">
                    Back to Schedules
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center gap-3">
                <button
                    onClick={() => navigate('/maintenance/schedules')}
                    className="w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 text-slate-600" />
                </button>
                <div>
                    <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-indigo-500" />
                        Billing Schedule
                    </h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        {schedule.assetName} · <span className="font-mono">{schedule.serialNumber}</span>
                    </p>
                </div>
            </div>

            {/* Schedule Info */}
            <div className="ent-card p-5 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Frequency</p>
                    <p className="text-sm font-bold text-slate-800 mt-1">
                        {schedule.maintenanceFrequency?.replace(/([A-Z])/g, ' $1').trim()}
                    </p>
                </div>
                <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Service Cost</p>
                    <p className="text-sm font-bold text-slate-800 mt-1 flex items-center gap-1">
                        <IndianRupee className="w-3.5 h-3.5 text-slate-500" />
                        {fmtCurrency(schedule.serviceCost || 0)}
                    </p>
                </div>
                <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Next Service</p>
                    <p className="text-sm font-bold text-slate-800 mt-1">
                        {schedule.nextServiceDate ? fmtDate(schedule.nextServiceDate) : '—'}
                    </p>
                </div>
                <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Technician</p>
                    <p className="text-sm font-bold text-slate-800 mt-1">
                        {schedule.assignedTechnician || '—'}
                    </p>
                </div>
            </div>

            {/* Summary stats */}
            {billings && billings.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Installments', value: billings.length, icon: CreditCard, color: 'text-slate-600', bg: 'bg-slate-50' },
                        { label: 'Paid', value: paidCount, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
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

            {/* Generate section */}
            <div className="ent-card p-5">
                <h2 className="text-xs font-black uppercase tracking-widest text-slate-600 mb-4">Generate Payment Schedule</h2>
                <div className="flex items-center gap-3 max-w-md">
                    <input
                        type="number"
                        value={installments}
                        onChange={e => setInstallments(e.target.value)}
                        placeholder="Number of installments"
                        min="1"
                        className="ent-input flex-1"
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={generating}
                        className="px-5 h-10 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-all flex items-center gap-2 shrink-0"
                    >
                        {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Generate'}
                    </button>
                </div>
                {schedule.serviceCost > 0 && installments && Number(installments) > 0 && (
                    <p className="text-xs text-slate-500 mt-2">
                        Each installment: <strong>{fmtCurrency(Math.round(schedule.serviceCost / Number(installments)))}</strong>
                    </p>
                )}
                <p className="text-[10px] text-slate-400 mt-2">
                    Generating a new schedule will replace all existing pending installments.
                </p>
            </div>

            {/* Billing list */}
            <div className="ent-card overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-xs font-black uppercase tracking-widest text-slate-600">Payment Installments</h2>
                    {billings && billings.length > 0 && (
                        <span className="text-[10px] font-bold text-slate-400">
                            Paid: {fmtCurrency(paidTotal)} · Pending: {fmtCurrency(pendingTotal)}
                        </span>
                    )}
                </div>

                {loadingBillings ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : !billings || billings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-14 text-center">
                        <CreditCard className="w-10 h-10 text-slate-200 mb-3" />
                        <p className="text-sm font-bold text-slate-400">No billing schedule yet</p>
                        <p className="text-xs text-slate-400 mt-1">Use the form above to generate installments</p>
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
                                {billings.map((b: any) => {
                                    const isOverdue = new Date(b.dueDate) < new Date() && b.status !== 'Paid';
                                    return (
                                        <tr key={b.id} className={cn(
                                            'transition-colors',
                                            b.status === 'Paid' ? 'opacity-60 bg-emerald-50/30' : isOverdue ? 'bg-red-50/50' : 'hover:bg-slate-50'
                                        )}>
                                            <td className="px-5 py-3 font-bold text-slate-700">#{b.installmentNumber}</td>
                                            <td className="px-5 py-3 text-slate-600">{fmtDate(b.dueDate)}</td>
                                            <td className="px-5 py-3 font-black text-slate-900">{fmtCurrency(b.amount)}</td>
                                            <td className="px-5 py-3">
                                                <span className={cn('px-2 py-0.5 rounded-full text-[9px] font-black uppercase',
                                                    b.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                                                    isOverdue ? 'bg-red-100 text-red-700' :
                                                    'bg-yellow-100 text-yellow-700')}>
                                                    {isOverdue ? 'OVERDUE' : b.status.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-slate-500">
                                                {b.paidDate ? fmtDate(b.paidDate) : '—'}
                                            </td>
                                            <td className="px-5 py-3">
                                                {b.status !== 'Paid' && (
                                                    <button
                                                        onClick={() => handleMarkPaid(b.id)}
                                                        disabled={paying}
                                                        className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-[9px] font-black uppercase hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center gap-1"
                                                    >
                                                        {paying ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Mark Paid'}
                                                    </button>
                                                )}
                                                {b.status === 'Paid' && (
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

export default MaintenanceBillingPage;
