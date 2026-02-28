import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ClipboardList, ArrowLeft, Package, CheckCircle, XCircle,
    Loader2, Truck, ArrowRight
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import {
    useGetRequestByIdQuery,
    useReviewRequestMutation,
    useFulfillRequestMutation,
} from '../../store/api/sparePartRequestApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';

const statusColors: Record<string, string> = {
    DRAFT: 'bg-slate-100 text-slate-600',
    SUBMITTED: 'bg-blue-50 text-blue-600 border-blue-100',
    UNDER_REVIEW: 'bg-amber-50 text-amber-600 border-amber-100',
    APPROVED: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    PARTIALLY_APPROVED: 'bg-teal-50 text-teal-600 border-teal-100',
    REJECTED: 'bg-red-50 text-red-600 border-red-100',
    FULFILLED: 'bg-green-50 text-green-700 border-green-100',
    PARTIALLY_FULFILLED: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    CANCELLED: 'bg-gray-50 text-gray-500 border-gray-100',
};

const RequestReviewDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const requestId = parseInt(id || '0');
    const { addToast } = useToast();

    const { data: request, isLoading: isRequestLoading, error } = useGetRequestByIdQuery(requestId);
    const { data: branches } = useGetBranchesQuery();
    const [reviewRequest, { isLoading: isReviewing }] = useReviewRequestMutation();
    const [fulfillRequest, { isLoading: isFulfilling }] = useFulfillRequestMutation();

    const [sourceBranchId, setSourceBranchId] = useState<number | null>(null);
    const [reviewData, setReviewData] = useState<Record<number, { approved: number; status: string; remarks: string }>>({});

    useEffect(() => {
        if (request) {
            const initial: Record<number, { approved: number; status: string; remarks: string }> = {};
            request.items?.forEach((item: any) => {
                initial[item.id] = {
                    approved: item.requestedQuantity,
                    status: 'APPROVED',
                    remarks: '',
                };
            });
            setReviewData(initial);

            // Auto-select the first branch that isn't the requesting branch
            if (branches) {
                const otherBranches = branches.filter((b: any) => b.id !== request.branchId);
                setSourceBranchId(otherBranches?.[0]?.id || null);
            }
        }
    }, [request, branches]);

    const handleReview = async (action: 'approve' | 'reject') => {
        if (!request) return;
        try {
            const items = request.items.map((item: any) => ({
                itemId: item.id,
                approvedQuantity: action === 'reject' ? 0 : (reviewData[item.id]?.approved ?? item.requestedQuantity),
                adminRemarks: reviewData[item.id]?.remarks ?? '',
            }));

            await reviewRequest({
                id: request.id,
                decision: action === 'reject' ? 'REJECTED' : 'APPROVED',
                reviewRemarks: action === 'reject' ? 'Request rejected by admin' : 'Reviewed and approved',
                items,
            }).unwrap();

            addToast(`Request ${action === 'reject' ? 'rejected' : 'approved'} successfully`, 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Review failed', 'error');
        }
    };

    const handleFulfill = async () => {
        if (!request || !sourceBranchId) {
            addToast('Please select a source branch', 'warning');
            return;
        }
        try {
            const items = request.items
                .filter((item: any) => item.itemStatus === 'APPROVED' || item.itemStatus === 'PARTIALLY_FULFILLED')
                .map((item: any) => ({
                    itemId: item.id,
                    quantity: item.approvedQuantity - (item.fulfilledQuantity || 0),
                }));

            if (items.length === 0) {
                addToast('No items to fulfill', 'warning');
                return;
            }

            await fulfillRequest({ id: request.id, sourceBranchId, items }).unwrap();
            addToast('Request fulfilled - transfers created', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Fulfillment failed', 'error');
        }
    };

    if (isRequestLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
            </div>
        );
    }

    if (error || !request) {
        return (
            <div className="text-center py-20">
                <p className="text-slate-500 font-bold">Request not found or failed to load.</p>
                <button onClick={() => navigate('/admin/requests')} className="mt-4 text-primary-500 font-black uppercase text-xs tracking-widest">Back to List</button>
            </div>
        );
    }

    const canReview = request.status === 'SUBMITTED' || request.status === 'UNDER_REVIEW';
    const canFulfill = request.status === 'APPROVED' || request.status === 'PARTIALLY_APPROVED' || request.status === 'PARTIALLY_FULFILLED';

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header / Nav */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <button
                        onClick={() => navigate('/admin/requests')}
                        className="flex items-center gap-2 text-slate-800 hover:text-primary-500 transition-colors font-bold text-xs uppercase tracking-widest mb-4"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Queue
                    </button>
                    <div className="flex items-center gap-4">
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">{request.requestNumber}</h1>
                        <span className={cn("text-[10px] font-black uppercase px-3 py-1.5 rounded-full border", statusColors[request.status])}>
                            {request.status?.replace(/_/g, ' ')}
                        </span>
                    </div>
                    <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-primary-500" />
                        {request.branchName} &middot; {request.priority} Priority
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Notes Section */}
                    {request.notes && (
                        <section className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm">
                            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em] mb-4">Branch Notes</h3>
                            <p className="text-slate-700 leading-relaxed font-medium">{request.notes}</p>
                        </section>
                    )}

                    {/* Items Section */}
                    <section className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm">
                        <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em] mb-8">Requested Items ({request.items?.length || 0})</h3>
                        <div className="space-y-6">
                            {request.items?.map((item: any) => (
                                <div key={item.id} className="bg-slate-50/50 border border-slate-100 rounded-3xl p-6 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center">
                                                <Package className="w-6 h-6 text-primary-500" />
                                            </div>
                                            <div>
                                                <p className="text-base font-black text-slate-950">{item.partName || `Part #${item.partMasterId}`}</p>
                                                <p className="text-xs font-bold text-slate-500 font-mono tracking-tight">{item.partNumber}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Requested</p>
                                            <p className="text-2xl font-black text-slate-950">{item.requestedQuantity}</p>
                                        </div>
                                    </div>

                                    {canReview && (
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-200/50">
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Approved Qty</label>
                                                <input
                                                    type="number"
                                                    min={0}
                                                    max={item.requestedQuantity}
                                                    value={reviewData[item.id]?.approved ?? item.requestedQuantity}
                                                    onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], approved: Number(e.target.value) } })}
                                                    className="ent-input h-11 w-full text-sm font-bold"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Decision</label>
                                                <select
                                                    value={reviewData[item.id]?.status ?? 'APPROVED'}
                                                    onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], status: e.target.value } })}
                                                    className="ent-input h-11 w-full text-sm font-bold"
                                                >
                                                    <option value="APPROVED">Approve</option>
                                                    <option value="REJECTED">Reject</option>
                                                </select>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Remarks</label>
                                                <input
                                                    type="text"
                                                    value={reviewData[item.id]?.remarks ?? ''}
                                                    onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], remarks: e.target.value } })}
                                                    className="ent-input h-11 w-full text-sm font-bold"
                                                    placeholder="Review comments..."
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {!canReview && item.approvedQuantity != null && (
                                        <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-slate-200/50">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Approved</p>
                                                <p className="text-sm font-black text-slate-900">{item.approvedQuantity}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Fulfilled</p>
                                                <p className="text-sm font-black text-slate-900">{item.fulfilledQuantity || 0}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Status</p>
                                                <span className={cn("inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded border", statusColors[item.itemStatus])}>
                                                    {item.itemStatus?.replace(/_/g, ' ')}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Actions Sidebar */}
                <div className="space-y-6">
                    <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm sticky top-8">
                        <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em] mb-6">Review Actions</h3>

                        <div className="space-y-4">
                            {canReview && (
                                <>
                                    <button
                                        onClick={() => handleReview('approve')}
                                        disabled={isReviewing}
                                        className="w-full h-14 bg-emerald-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-3"
                                    >
                                        {isReviewing ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle className="w-5 h-5" /> Approve Request</>}
                                    </button>
                                    <button
                                        onClick={() => handleReview('reject')}
                                        disabled={isReviewing}
                                        className="w-full h-14 bg-red-50 text-red-600 border border-red-100 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] hover:bg-red-100 transition-all flex items-center justify-center gap-3"
                                    >
                                        <XCircle className="w-5 h-5" /> Reject Request
                                    </button>
                                </>
                            )}

                            {canFulfill && (
                                <div className="space-y-4 pt-4 border-t border-slate-100">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Source Warehouse</label>
                                        <select
                                            value={sourceBranchId ?? ''}
                                            onChange={(e) => setSourceBranchId(Number(e.target.value))}
                                            className="ent-input h-12 w-full text-sm font-bold bg-slate-50"
                                        >
                                            <option value="">Select source branch...</option>
                                            {branches?.filter((b: any) => b.id !== request.branchId).map((b: any) => (
                                                <option key={b.id} value={b.id}>{b.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <button
                                        onClick={handleFulfill}
                                        disabled={isFulfilling || !sourceBranchId}
                                        className="w-full h-14 bg-primary-500 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] hover:bg-primary-600 transition-all shadow-xl shadow-primary-500/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:shadow-none"
                                    >
                                        {isFulfilling ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Truck className="w-5 h-5" /> Process Fulfillment <ArrowRight className="w-4 h-4" /></>}
                                    </button>
                                </div>
                            )}

                            {!canReview && !canFulfill && (
                                <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200 text-center">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] leading-relaxed">
                                        This request is in <span className="text-slate-900 font-black">{request.status?.replace(/_/g, ' ')}</span> status. No further admin actions required.
                                    </p>
                                </div>
                            )}

                            <div className="pt-6">
                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">
                                    Request UID: {request.id} &bull; Created {new Date(request.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default RequestReviewDetail;
