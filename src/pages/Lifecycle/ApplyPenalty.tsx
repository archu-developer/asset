import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, IndianRupee, Loader2 } from 'lucide-react';
import { useApplyEmiPenaltyMutation } from '../../store/api/emiApiSlice';
import { useToast } from '../../context/ToastContext';

const ApplyPenalty = () => {
    const { paymentId } = useParams<{ paymentId: string }>();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [applyPenalty, { isLoading }] = useApplyEmiPenaltyMutation();

    const installmentNumber = searchParams.get('installment') || '?';
    const dueDate = searchParams.get('due') || '';
    const amount = searchParams.get('amount') || '0';

    const [penaltyAmount, setPenaltyAmount] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!paymentId || !penaltyAmount) return;
        try {
            await applyPenalty({ paymentId: Number(paymentId), penaltyAmount: Number(penaltyAmount) }).unwrap();
            addToast('Penalty applied successfully', 'success');
            navigate('/lifecycle/emi');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to apply penalty', 'error');
        }
    };

    const fmtCurrency = (n: number) => n.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
    const fmtDate = (d: string) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

    return (
        <div className="space-y-6 animate-fade-in pb-12 max-w-2xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/lifecycle/emi')}
                    className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 shadow-sm">
                    <ArrowLeft className="w-4 h-4 text-slate-600" />
                </button>
                <div>
                    <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Apply EMI Penalty</h1>
                    <p className="text-[10px] md:text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">
                        Charge penalty for overdue payment
                    </p>
                </div>
            </div>

            {/* Payment Info */}
            <div className="ent-card p-5 md:p-8 border-l-4 border-l-red-500">
                <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 flex-1">
                        <div>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Installment</p>
                            <p className="text-lg font-black text-slate-900 mt-1">#{installmentNumber}</p>
                        </div>
                        <div>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Due Date</p>
                            <p className="text-sm font-bold text-red-600 mt-1">{fmtDate(dueDate)}</p>
                        </div>
                        <div>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Amount</p>
                            <p className="text-sm font-black text-slate-900 mt-1">{fmtCurrency(Number(amount))}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Penalty Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="ent-card p-5 md:p-8 space-y-5">
                    <h2 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] border-b border-slate-100 pb-3">
                        Penalty Details
                    </h2>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Penalty Amount (INR) *</label>
                        <div className="relative">
                            <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-red-400" />
                            <input type="number" value={penaltyAmount}
                                onChange={e => setPenaltyAmount(e.target.value)}
                                className="ent-input w-full h-12 pl-10 border-red-200 focus:border-red-400 focus:ring-red-200"
                                placeholder="Enter penalty amount" min="1" step="0.01" autoFocus />
                        </div>
                    </div>

                    {Number(penaltyAmount) > 0 && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                            <div className="flex items-center gap-3">
                                <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                                <div>
                                    <p className="text-xs font-bold text-red-800">
                                        Total due: {fmtCurrency(Number(amount) + Number(penaltyAmount))}
                                    </p>
                                    <p className="text-[10px] text-red-600 mt-0.5">
                                        Original {fmtCurrency(Number(amount))} + Penalty {fmtCurrency(Number(penaltyAmount))}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button type="button" onClick={() => navigate('/lifecycle/emi')}
                        className="btn-secondary flex-1 sm:flex-none">
                        Cancel
                    </button>
                    <button type="submit" disabled={!penaltyAmount || Number(penaltyAmount) <= 0 || isLoading}
                        className="flex-1 sm:flex-none sm:min-w-[200px] bg-red-600 text-white font-bold h-11 px-6 rounded-lg shadow-lg shadow-red-600/20 hover:bg-red-700 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 uppercase tracking-wider text-xs">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply Penalty'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ApplyPenalty;
