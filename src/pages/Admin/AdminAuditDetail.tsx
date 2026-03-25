import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ClipboardCheck, CheckCircle, XCircle, Clock, Send, Loader2, BarChart2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import { useGetAuditByIdQuery, useReviewAuditMutation } from '../../store/api/branchAuditApiSlice';

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    DRAFT: { label: 'Draft', color: 'bg-slate-100 text-slate-600 border-slate-200', icon: <Clock className="w-4 h-4" /> },
    SUBMITTED: { label: 'Submitted', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: <Send className="w-4 h-4" /> },
    APPROVED: { label: 'Approved', color: 'bg-emerald-50 text-emerald-600 border-emerald-100', icon: <CheckCircle className="w-4 h-4" /> },
    REJECTED: { label: 'Rejected', color: 'bg-red-50 text-red-600 border-red-100', icon: <XCircle className="w-4 h-4" /> },
};

const conditionColors: Record<string, string> = {
    Good: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    Damaged: 'bg-amber-50 text-amber-600 border-amber-100',
    Missing: 'bg-red-50 text-red-600 border-red-100',
};

const AdminAuditDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { addToast } = useToast();
    const auditId = parseInt(id || '0');

    const { data: audit, isLoading } = useGetAuditByIdQuery(auditId);
    const [reviewAudit, { isLoading: isReviewing }] = useReviewAuditMutation();

    const [remarks, setRemarks] = useState('');

    const handleReview = async (decision: 'APPROVED' | 'REJECTED') => {
        if (!remarks.trim() && decision === 'REJECTED') {
            addToast('Please provide remarks when rejecting', 'warning');
            return;
        }
        try {
            await reviewAudit({
                id: auditId,
                decision,
                reviewRemarks: remarks,
            }).unwrap();
            addToast(`Audit ${decision.toLowerCase()}`, 'success');
            navigate('/admin/branch-audits');
        } catch (err: any) {
            addToast(err?.data?.message || 'Review failed', 'error');
        }
    };

    if (isLoading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-700">Loading...</div>
        </div>
    );

    if (!audit) return <div className="text-center py-16 text-slate-400">Audit not found</div>;

    const cfg = statusConfig[audit.status] || statusConfig.DRAFT;
    const isPending = audit.status === 'SUBMITTED';

    // Calculate summaries
    const totalSystemQty = audit.items?.reduce((sum: number, i: any) => sum + (i.systemQuantity || 0), 0) || 0;
    const totalActualQty = audit.items?.reduce((sum: number, i: any) => sum + (i.actualQuantity || 0), 0) || 0;
    const discrepancyCount = audit.items?.filter((i: any) => i.systemQuantity !== i.actualQuantity)?.length || 0;

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div>
                <button
                    onClick={() => navigate('/admin/branch-audits')}
                    className="flex items-center gap-2 text-slate-800 hover:text-primary-500 transition-colors font-bold text-xs uppercase tracking-widest mb-4"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Branch Audits
                </button>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                        {audit.branchName || 'Branch'} — {String(audit.month).padStart(2, '0')} / {audit.year}
                    </h1>
                    <span className={cn('flex items-center gap-1.5 text-[10px] font-black px-3 py-1 rounded-full border uppercase tracking-widest w-fit', cfg.color)}>
                        {cfg.icon} {cfg.label}
                    </span>
                </div>
                <p className="text-[11px] text-slate-600 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-primary-500" />
                    Branch audit review
                </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
                        <BarChart2 className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total System Qty</p>
                        <p className="text-2xl font-black text-slate-950">{totalSystemQty}</p>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center">
                        <BarChart2 className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Actual Qty</p>
                        <p className="text-2xl font-black text-slate-950">{totalActualQty}</p>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
                    <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center', discrepancyCount > 0 ? 'bg-red-50' : 'bg-emerald-50')}>
                        <BarChart2 className={cn('w-6 h-6', discrepancyCount > 0 ? 'text-red-600' : 'text-emerald-600')} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Discrepancies</p>
                        <p className={cn('text-2xl font-black', discrepancyCount > 0 ? 'text-red-600' : 'text-slate-950')}>{discrepancyCount}</p>
                    </div>
                </div>
            </div>

            {/* Notes */}
            {audit.notes && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Branch Notes</h3>
                    <p className="text-[13px] font-bold text-slate-700">{audit.notes}</p>
                </div>
            )}

            {/* Previous Remarks */}
            {audit.reviewRemarks && (
                <div className={cn('rounded-2xl border p-6 shadow-sm', audit.status === 'REJECTED' ? 'bg-red-50/50 border-red-200' : 'bg-emerald-50/50 border-emerald-200')}>
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Review Remarks</h3>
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

            {/* Review Section */}
            {isPending && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Review</h3>
                    <div>
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Remarks</label>
                        <textarea
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            rows={3}
                            placeholder="Add review remarks..."
                            className="ent-input w-full resize-none"
                        />
                    </div>
                    <div className="flex items-center gap-3 justify-end">
                        <button
                            onClick={() => handleReview('REJECTED')}
                            disabled={isReviewing}
                            className="flex items-center gap-2 px-6 h-11 bg-red-50 text-red-600 border border-red-200 text-xs font-black uppercase tracking-widest rounded-xl hover:bg-red-100 transition-all disabled:opacity-50"
                        >
                            {isReviewing ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                            Reject
                        </button>
                        <button
                            onClick={() => handleReview('APPROVED')}
                            disabled={isReviewing}
                            className="flex items-center gap-2 px-6 h-11 bg-emerald-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/20 disabled:opacity-50"
                        >
                            {isReviewing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                            Approve
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminAuditDetail;
