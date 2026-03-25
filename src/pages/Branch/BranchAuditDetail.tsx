import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ClipboardCheck, Send, Loader2, CheckCircle, XCircle, Clock } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import { useGetAuditByIdQuery, useSubmitAuditMutation } from '../../store/api/branchAuditApiSlice';

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    DRAFT: { label: 'Draft', color: 'bg-slate-100 text-slate-600 border-slate-200', icon: <Clock className="w-3.5 h-3.5" /> },
    SUBMITTED: { label: 'Submitted', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: <Send className="w-3.5 h-3.5" /> },
    APPROVED: { label: 'Approved', color: 'bg-emerald-50 text-emerald-600 border-emerald-100', icon: <CheckCircle className="w-3.5 h-3.5" /> },
    REJECTED: { label: 'Rejected', color: 'bg-red-50 text-red-600 border-red-100', icon: <XCircle className="w-3.5 h-3.5" /> },
};

const conditionColors: Record<string, string> = {
    Good: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    Damaged: 'bg-amber-50 text-amber-600 border-amber-100',
    Missing: 'bg-red-50 text-red-600 border-red-100',
};

const BranchAuditDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { addToast } = useToast();
    const auditId = parseInt(id || '0');

    const { data: audit, isLoading } = useGetAuditByIdQuery(auditId);
    const [submitAudit, { isLoading: isSubmitting }] = useSubmitAuditMutation();

    const handleSubmit = async () => {
        try {
            await submitAudit(auditId).unwrap();
            addToast('Audit submitted for review', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Submit failed', 'error');
        }
    };

    if (isLoading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-700">Loading...</div>
        </div>
    );

    if (!audit) return <div className="text-center py-16 text-slate-400">Audit not found</div>;

    const cfg = statusConfig[audit.status] || statusConfig.DRAFT;

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div>
                <button
                    onClick={() => navigate('/branch/audits')}
                    className="flex items-center gap-2 text-slate-800 hover:text-primary-500 transition-colors font-bold text-xs uppercase tracking-widest mb-4"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Audits
                </button>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                        Audit — {String(audit.month).padStart(2, '0')} / {audit.year}
                    </h1>
                    <span className={cn('flex items-center gap-1.5 text-[10px] font-black px-3 py-1 rounded-full border uppercase tracking-widest w-fit', cfg.color)}>
                        {cfg.icon} {cfg.label}
                    </span>
                </div>
                <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-primary-500" />
                    Monthly branch asset audit details
                </p>
            </div>

            {/* Notes */}
            {audit.notes && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Notes</h3>
                    <p className="text-[13px] font-bold text-slate-700">{audit.notes}</p>
                </div>
            )}

            {/* Admin Remarks */}
            {audit.reviewRemarks && (
                <div className={cn('rounded-2xl border p-6 shadow-sm', audit.status === 'REJECTED' ? 'bg-red-50/50 border-red-200' : 'bg-emerald-50/50 border-emerald-200')}>
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Admin Remarks</h3>
                    <p className="text-[13px] font-bold text-slate-700">{audit.reviewRemarks}</p>
                    {audit.reviewedByName && (
                        <p className="text-[10px] font-bold text-slate-400 mt-2">Reviewed by: {audit.reviewedByName}</p>
                    )}
                </div>
            )}

            {/* Items Table - Desktop */}
            <div className="hidden md:block ent-table-container overflow-x-auto border border-slate-200/60 shadow-2xl shadow-slate-200/50 bg-white">
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="px-4 md:px-6 py-5">Asset</th>
                            <th>System Qty</th>
                            <th>Actual Qty</th>
                            <th>Difference</th>
                            <th>Condition</th>
                            <th>Remarks</th>
                        </tr>
                    </thead>
                    <tbody>
                        {audit.items?.length === 0 ? (
                            <tr><td colSpan={6} className="text-center py-12 text-slate-500 font-bold text-sm">No items</td></tr>
                        ) : (
                            audit.items?.map((item: any) => {
                                const diff = item.actualQuantity - item.systemQuantity;
                                const mismatch = diff !== 0;
                                return (
                                    <tr key={item.id || item.assetMasterId} className={cn('transition-colors', mismatch ? 'bg-red-50/60' : 'hover:bg-slate-50/50')}>
                                        <td className="px-4 md:px-6 py-4">
                                            <p className="text-[13px] font-black text-slate-900">{item.assetName || item.assetMaster?.assetName || 'Asset'}</p>
                                            <p className="text-[11px] font-mono text-primary-600 font-bold">{item.assetNumber || item.assetMaster?.assetNumber || ''}</p>
                                        </td>
                                        <td className="text-[13px] font-bold text-slate-600">{item.systemQuantity}</td>
                                        <td className="text-[13px] font-bold text-slate-600">{item.actualQuantity}</td>
                                        <td>
                                            <span className={cn('text-[13px] font-black', mismatch ? 'text-red-600' : 'text-emerald-600')}>
                                                {diff > 0 ? `+${diff}` : diff === 0 ? '0' : diff}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={cn('text-[9px] font-black px-2.5 py-1 rounded-full border uppercase tracking-widest', conditionColors[item.condition] || conditionColors.Good)}>
                                                {item.condition}
                                            </span>
                                        </td>
                                        <td className="text-[12px] font-bold text-slate-500">{item.remarks || '—'}</td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
                {audit.items?.map((item: any) => {
                    const diff = item.actualQuantity - item.systemQuantity;
                    const mismatch = diff !== 0;
                    return (
                        <div key={item.id || item.assetMasterId} className={cn('bg-white rounded-2xl border p-5 space-y-3', mismatch ? 'border-red-200 bg-red-50/30' : 'border-slate-100')}>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-[13px] font-black text-slate-900">{item.assetName || item.assetMaster?.assetName || 'Asset'}</p>
                                    <p className="text-[11px] font-mono text-primary-600 font-bold">{item.assetNumber || item.assetMaster?.assetNumber || ''}</p>
                                </div>
                                <span className={cn('text-[9px] font-black px-2.5 py-1 rounded-full border uppercase tracking-widest', conditionColors[item.condition] || conditionColors.Good)}>
                                    {item.condition}
                                </span>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <p className="text-[9px] font-black text-slate-400 uppercase">System</p>
                                    <p className="text-[13px] font-bold text-slate-600">{item.systemQuantity}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] font-black text-slate-400 uppercase">Actual</p>
                                    <p className="text-[13px] font-bold text-slate-600">{item.actualQuantity}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] font-black text-slate-400 uppercase">Diff</p>
                                    <p className={cn('text-[13px] font-black', mismatch ? 'text-red-600' : 'text-emerald-600')}>
                                        {diff > 0 ? `+${diff}` : diff}
                                    </p>
                                </div>
                            </div>
                            {item.remarks && <p className="text-[11px] font-bold text-slate-500">{item.remarks}</p>}
                        </div>
                    );
                })}
            </div>

            {/* Submit Button */}
            {audit.status === 'DRAFT' && (
                <div className="flex justify-end">
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="flex items-center gap-2 px-8 h-12 bg-blue-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20 disabled:opacity-50"
                    >
                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        Submit Audit
                    </button>
                </div>
            )}
        </div>
    );
};

export default BranchAuditDetail;
