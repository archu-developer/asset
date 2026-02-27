import { useState } from 'react';
import {
    Wrench, Search, Eye, CheckCircle, XCircle,
    Loader2, X, Package, ArrowRight, RefreshCw
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import {
    useGetAllIntakesQuery,
    useReviewIntakeMutation,
    useReplaceIntakeMutation,
} from '../../store/api/serviceIntakeApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';

const statusColors: Record<string, string> = {
    DRAFT: 'bg-slate-100 text-slate-600',
    SUBMITTED: 'bg-blue-50 text-blue-600 border-blue-100',
    UNDER_REVIEW: 'bg-amber-50 text-amber-600 border-amber-100',
    APPROVED: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    PARTIALLY_APPROVED: 'bg-teal-50 text-teal-600 border-teal-100',
    REJECTED: 'bg-red-50 text-red-600 border-red-100',
    REPLACED: 'bg-green-50 text-green-700 border-green-100',
    PARTIALLY_REPLACED: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    CANCELLED: 'bg-gray-50 text-gray-500 border-gray-100',
};

const ServiceIntakeReview = () => {
    const { data: intakes, isLoading } = useGetAllIntakesQuery();
    const { data: branches } = useGetBranchesQuery();
    const [reviewIntake, { isLoading: isReviewing }] = useReviewIntakeMutation();
    const [replaceIntake, { isLoading: isReplacing }] = useReplaceIntakeMutation();
    const { addToast } = useToast();

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [detailModal, setDetailModal] = useState<any>(null);
    const [sourceBranchId, setSourceBranchId] = useState<number | null>(null);
    const [reviewData, setReviewData] = useState<Record<number, {
        approved: number;
        inspectionNotes: string;
        warrantyCovered: boolean;
        insuranceCovered: boolean;
        adminRemarks: string;
    }>>({});

    const filteredIntakes = intakes?.filter((r: any) => {
        const matchSearch = r.intakeNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.branchName?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
        return matchSearch && matchStatus;
    });

    const openDetail = (intake: any) => {
        setDetailModal(intake);
        const initial: Record<number, any> = {};
        intake.items?.forEach((item: any) => {
            initial[item.id] = {
                approved: item.damagedQuantity,
                inspectionNotes: '',
                warrantyCovered: false,
                insuranceCovered: false,
                adminRemarks: '',
            };
        });
        setReviewData(initial);
        const otherBranches = branches?.filter((b: any) => b.id !== intake.branchId);
        setSourceBranchId(otherBranches?.[0]?.id || null);
    };

    const handleReview = async (action: 'approve' | 'reject') => {
        if (!detailModal) return;
        try {
            const items = detailModal.items.map((item: any) => ({
                itemId: item.id,
                approvedQuantity: action === 'reject' ? 0 : (reviewData[item.id]?.approved ?? item.damagedQuantity),
                inspectionNotes: reviewData[item.id]?.inspectionNotes ?? '',
                warrantyCovered: reviewData[item.id]?.warrantyCovered ?? false,
                insuranceCovered: reviewData[item.id]?.insuranceCovered ?? false,
                adminRemarks: reviewData[item.id]?.adminRemarks ?? '',
            }));

            await reviewIntake({
                id: detailModal.id,
                decision: action === 'reject' ? 'REJECTED' : 'APPROVED',
                reviewRemarks: action === 'reject' ? 'Intake rejected by admin' : 'Inspected and approved for replacement',
                items,
            }).unwrap();

            addToast(`Intake ${action === 'reject' ? 'rejected' : 'approved'} successfully`, 'success');
            setDetailModal(null);
        } catch (err: any) {
            addToast(err?.data?.message || 'Review failed', 'error');
        }
    };

    const handleReplace = async () => {
        if (!detailModal || !sourceBranchId) {
            addToast('Please select a source branch', 'warning');
            return;
        }
        try {
            const items = detailModal.items
                .filter((item: any) => item.itemStatus === 'REPLACE' || item.itemStatus === 'PARTIALLY_REPLACED')
                .map((item: any) => ({
                    itemId: item.id,
                    quantity: item.approvedQuantity - (item.replacedQuantity || 0),
                }))
                .filter((i: any) => i.quantity > 0);

            if (items.length === 0) {
                addToast('No items to replace', 'warning');
                return;
            }

            await replaceIntake({ id: detailModal.id, sourceBranchId, items }).unwrap();
            addToast('Parts replaced — stock transferred', 'success');
            setDetailModal(null);
        } catch (err: any) {
            addToast(err?.data?.message || 'Replacement failed', 'error');
        }
    };

    const canReview = detailModal?.status === 'SUBMITTED' || detailModal?.status === 'UNDER_REVIEW';
    const canReplace = detailModal?.status === 'APPROVED' || detailModal?.status === 'PARTIALLY_APPROVED' || detailModal?.status === 'PARTIALLY_REPLACED';

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Service Intakes</h1>
                <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-primary-500" />
                    Review damage reports and replace parts
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {['SUBMITTED', 'APPROVED', 'REPLACED', 'REJECTED'].map((status) => (
                    <div key={status} className="ent-card p-4 bg-white flex items-center gap-3 cursor-pointer hover:border-primary-500/30 transition-all" onClick={() => setStatusFilter(status)}>
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", statusColors[status])}>
                            {status === 'SUBMITTED' && <Wrench className="w-5 h-5" />}
                            {status === 'APPROVED' && <CheckCircle className="w-5 h-5" />}
                            {status === 'REPLACED' && <RefreshCw className="w-5 h-5" />}
                            {status === 'REJECTED' && <XCircle className="w-5 h-5" />}
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-slate-700 uppercase tracking-widest">{status}</p>
                            <p className="text-xl font-black text-slate-950">{intakes?.filter((r: any) => r.status === status).length || 0}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Search + Filter */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[250px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                    <input type="text" placeholder="Search by intake number or branch..." className="ent-input pl-11 h-12 bg-white border-transparent focus:border-primary-500 shadow-sm w-full" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="ent-input h-12 w-48">
                    <option value="ALL">All Statuses</option>
                    <option value="SUBMITTED">Submitted</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="APPROVED">Approved</option>
                    <option value="PARTIALLY_APPROVED">Partially Approved</option>
                    <option value="REPLACED">Replaced</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="CANCELLED">Cancelled</option>
                </select>
            </div>

            {/* Intakes Table */}
            <div className="ent-table-container overflow-hidden border border-slate-200/60 shadow-2xl shadow-slate-200/50 bg-white">
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="px-8 py-5">Intake</th>
                            <th>Branch</th>
                            <th>Priority</th>
                            <th>Items</th>
                            <th>Status</th>
                            <th className="text-right px-8">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan={6} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" /></td></tr>
                        ) : filteredIntakes?.length === 0 ? (
                            <tr><td colSpan={6} className="text-center py-12 text-slate-500 font-bold text-sm">No intakes found</td></tr>
                        ) : (
                            filteredIntakes?.map((intake: any) => (
                                <tr key={intake.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => openDetail(intake)}>
                                    <td className="px-8 py-4">
                                        <p className="text-sm font-black text-slate-900">{intake.intakeNumber}</p>
                                        <p className="text-[10px] font-bold text-slate-500 mt-0.5">{new Date(intake.createdAt).toLocaleDateString()}</p>
                                    </td>
                                    <td><span className="text-xs font-bold text-slate-700">{intake.branchName}</span></td>
                                    <td>
                                        <span className={cn("text-[10px] font-black uppercase px-2 py-1 rounded-full border",
                                            intake.priority === 'URGENT' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                intake.priority === 'CRITICAL' ? 'bg-red-50 text-red-600 border-red-100' :
                                                    'bg-slate-50 text-slate-600 border-slate-100'
                                        )}>{intake.priority}</span>
                                    </td>
                                    <td><span className="text-xs font-bold text-slate-700">{intake.items?.length || 0} parts</span></td>
                                    <td>
                                        <span className={cn("text-[10px] font-black uppercase px-2.5 py-1 rounded-full border", statusColors[intake.status] || 'bg-slate-50 text-slate-600')}>
                                            {intake.status?.replace(/_/g, ' ')}
                                        </span>
                                    </td>
                                    <td className="text-right px-8">
                                        <button className="p-2 hover:bg-primary-50 text-slate-700 hover:text-primary-600 rounded-lg transition-colors">
                                            <Eye className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Detail / Review Modal */}
            {detailModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setDetailModal(null)} />
                    <div className="relative bg-white w-full max-w-2xl max-h-[85vh] rounded-2xl shadow-2xl overflow-hidden animate-scale-in flex flex-col">
                        <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100 shrink-0">
                            <div>
                                <h3 className="text-lg font-black text-slate-950">{detailModal.intakeNumber}</h3>
                                <p className="text-xs text-slate-500 font-bold">{detailModal.branchName} &middot; {detailModal.priority}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={cn("text-[10px] font-black uppercase px-3 py-1.5 rounded-full border", statusColors[detailModal.status])}>
                                    {detailModal.status?.replace(/_/g, ' ')}
                                </span>
                                <button onClick={() => setDetailModal(null)} className="p-2 hover:bg-slate-100 rounded-xl"><X className="w-5 h-5" /></button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 space-y-6">
                            {detailModal.notes && (
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest mb-1">Notes</p>
                                    <p className="text-sm text-slate-800">{detailModal.notes}</p>
                                </div>
                            )}

                            <div className="space-y-3">
                                <h4 className="text-xs font-black text-slate-950 uppercase tracking-widest">Damaged Items</h4>
                                {detailModal.items?.map((item: any) => (
                                    <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center">
                                                    <Package className="w-4 h-4 text-primary-500" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-900">{item.partName || `Part #${item.partMasterId}`}</p>
                                                    <p className="text-[10px] font-bold text-slate-500">{item.partNumber} &middot; {item.failureCategory}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs font-bold text-slate-500">Damaged</p>
                                                <p className="text-lg font-black text-red-600">{item.damagedQuantity}</p>
                                            </div>
                                        </div>

                                        {item.damageDescription && (
                                            <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded-lg">{item.damageDescription}</p>
                                        )}

                                        {canReview && (
                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                                                <div>
                                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Approved Qty</label>
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        max={item.damagedQuantity}
                                                        value={reviewData[item.id]?.approved ?? item.damagedQuantity}
                                                        onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], approved: Number(e.target.value) } })}
                                                        className="ent-input h-9 w-full mt-1 text-sm"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Inspection Notes</label>
                                                    <input
                                                        type="text"
                                                        value={reviewData[item.id]?.inspectionNotes ?? ''}
                                                        onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], inspectionNotes: e.target.value } })}
                                                        className="ent-input h-9 w-full mt-1 text-sm"
                                                        placeholder="Optional"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Admin Remarks</label>
                                                    <input
                                                        type="text"
                                                        value={reviewData[item.id]?.adminRemarks ?? ''}
                                                        onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], adminRemarks: e.target.value } })}
                                                        className="ent-input h-9 w-full mt-1 text-sm"
                                                        placeholder="Optional"
                                                    />
                                                </div>
                                                <div className="flex items-center gap-4 col-span-2 md:col-span-3">
                                                    <label className="flex items-center gap-2 cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={reviewData[item.id]?.warrantyCovered ?? false}
                                                            onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], warrantyCovered: e.target.checked } })}
                                                            className="w-4 h-4 rounded border-slate-300 text-primary-500 focus:ring-primary-500"
                                                        />
                                                        <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Warranty Covered</span>
                                                    </label>
                                                    <label className="flex items-center gap-2 cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={reviewData[item.id]?.insuranceCovered ?? false}
                                                            onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], insuranceCovered: e.target.checked } })}
                                                            className="w-4 h-4 rounded border-slate-300 text-primary-500 focus:ring-primary-500"
                                                        />
                                                        <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Insurance Covered</span>
                                                    </label>
                                                </div>
                                            </div>
                                        )}

                                        {!canReview && item.approvedQuantity != null && (
                                            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
                                                <span className="font-bold text-slate-500">Approved: <span className="text-slate-900">{item.approvedQuantity}</span></span>
                                                <span className="font-bold text-slate-500">Replaced: <span className="text-slate-900">{item.replacedQuantity || 0}</span></span>
                                                {item.warrantyCovered && <span className="bg-green-50 text-green-600 px-2 py-0.5 rounded text-[9px] font-black border border-green-100">Warranty</span>}
                                                {item.insuranceCovered && <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-[9px] font-black border border-blue-100">Insurance</span>}
                                                <span className={cn("font-black uppercase px-2 py-0.5 rounded text-[9px]", statusColors[item.itemStatus] || 'bg-slate-50 text-slate-600')}>
                                                    {item.itemStatus?.replace(/_/g, ' ')}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="px-8 py-5 border-t border-slate-100 space-y-3 shrink-0">
                            {canReplace && (
                                <div className="flex items-center gap-3">
                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest whitespace-nowrap">Source Branch</label>
                                    <select
                                        value={sourceBranchId ?? ''}
                                        onChange={(e) => setSourceBranchId(Number(e.target.value))}
                                        className="ent-input h-9 flex-1 text-sm"
                                    >
                                        <option value="">Select source branch...</option>
                                        {branches?.filter((b: any) => b.id !== detailModal?.branchId).map((b: any) => (
                                            <option key={b.id} value={b.id}>{b.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <div className="flex gap-3">
                                {canReview && (
                                    <>
                                        <button onClick={() => handleReview('approve')} disabled={isReviewing} className="flex-1 h-11 bg-emerald-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2">
                                            {isReviewing ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle className="w-4 h-4" /> Approve</>}
                                        </button>
                                        <button onClick={() => handleReview('reject')} disabled={isReviewing} className="flex-1 h-11 bg-red-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-700 transition-colors flex items-center justify-center gap-2">
                                            <XCircle className="w-4 h-4" /> Reject
                                        </button>
                                    </>
                                )}
                                {canReplace && (
                                    <button onClick={handleReplace} disabled={isReplacing || !sourceBranchId} className="flex-1 h-11 bg-primary-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                                        {isReplacing ? <Loader2 className="w-4 h-4 animate-spin" /> : <><RefreshCw className="w-4 h-4" /> Replace <ArrowRight className="w-3 h-3" /></>}
                                    </button>
                                )}
                                <button onClick={() => setDetailModal(null)} className="px-6 h-11 border-2 border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest text-slate-950 hover:bg-slate-50 transition-colors">
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ServiceIntakeReview;
