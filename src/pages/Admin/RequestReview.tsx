import { useState } from 'react';
import {
    ClipboardList, Search, Eye, CheckCircle, XCircle,
    Loader2, X, Package, ArrowRight, Truck
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import {
    useGetAllRequestsQuery,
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

const RequestReview = () => {
    const { data: requests, isLoading } = useGetAllRequestsQuery();
    const { data: branches } = useGetBranchesQuery();
    const [reviewRequest, { isLoading: isReviewing }] = useReviewRequestMutation();
    const [fulfillRequest, { isLoading: isFulfilling }] = useFulfillRequestMutation();
    const { addToast } = useToast();

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [detailModal, setDetailModal] = useState<any>(null);
    const [sourceBranchId, setSourceBranchId] = useState<number | null>(null);
    const [reviewData, setReviewData] = useState<Record<number, { approved: number; status: string; remarks: string }>>({});

    const filteredRequests = requests?.filter((r: any) => {
        const matchSearch = r.requestNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.branchName?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
        return matchSearch && matchStatus;
    });

    const openDetail = (request: any) => {
        setDetailModal(request);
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
        const otherBranches = branches?.filter((b: any) => b.id !== request.branchId);
        setSourceBranchId(otherBranches?.[0]?.id || null);
    };

    const handleReview = async (action: 'approve' | 'reject') => {
        if (!detailModal) return;
        try {
            const items = detailModal.items.map((item: any) => ({
                itemId: item.id,
                approvedQuantity: action === 'reject' ? 0 : (reviewData[item.id]?.approved ?? item.requestedQuantity),
                adminRemarks: reviewData[item.id]?.remarks ?? '',
            }));

            await reviewRequest({
                id: detailModal.id,
                decision: action === 'reject' ? 'REJECTED' : 'APPROVED',
                reviewRemarks: action === 'reject' ? 'Request rejected by admin' : 'Reviewed and approved',
                items,
            }).unwrap();

            addToast(`Request ${action === 'reject' ? 'rejected' : 'approved'} successfully`, 'success');
            setDetailModal(null);
        } catch (err: any) {
            addToast(err?.data?.message || 'Review failed', 'error');
        }
    };

    const handleFulfill = async () => {
        if (!detailModal || !sourceBranchId) {
            addToast('Please select a source branch', 'warning');
            return;
        }
        try {
            const items = detailModal.items
                .filter((item: any) => item.itemStatus === 'APPROVED' || item.itemStatus === 'PARTIALLY_FULFILLED')
                .map((item: any) => ({
                    itemId: item.id,
                    quantity: item.approvedQuantity - (item.fulfilledQuantity || 0),
                }));

            if (items.length === 0) {
                addToast('No items to fulfill', 'warning');
                return;
            }

            await fulfillRequest({ id: detailModal.id, sourceBranchId, items }).unwrap();
            addToast('Request fulfilled - transfers created', 'success');
            setDetailModal(null);
        } catch (err: any) {
            addToast(err?.data?.message || 'Fulfillment failed', 'error');
        }
    };

    const canReview = detailModal?.status === 'SUBMITTED' || detailModal?.status === 'UNDER_REVIEW';
    const canFulfill = detailModal?.status === 'APPROVED' || detailModal?.status === 'PARTIALLY_APPROVED' || detailModal?.status === 'PARTIALLY_FULFILLED';

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Spare Part Requests</h1>
                <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-primary-500" />
                    Review and fulfill branch requests
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {['SUBMITTED', 'APPROVED', 'FULFILLED', 'REJECTED'].map((status) => (
                    <div key={status} className="ent-card p-4 bg-white flex items-center gap-3 cursor-pointer hover:border-primary-500/30 transition-all" onClick={() => setStatusFilter(status)}>
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", statusColors[status])}>
                            {status === 'SUBMITTED' && <ClipboardList className="w-5 h-5" />}
                            {status === 'APPROVED' && <CheckCircle className="w-5 h-5" />}
                            {status === 'FULFILLED' && <Truck className="w-5 h-5" />}
                            {status === 'REJECTED' && <XCircle className="w-5 h-5" />}
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-slate-700 uppercase tracking-widest">{status}</p>
                            <p className="text-xl font-black text-slate-950">{requests?.filter((r: any) => r.status === status).length || 0}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Search + Filter */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[250px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                    <input type="text" placeholder="Search by request number or branch..." className="ent-input pl-11 h-12 bg-white border-transparent focus:border-primary-500 shadow-sm w-full" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="ent-input h-12 w-48">
                    <option value="ALL">All Statuses</option>
                    <option value="SUBMITTED">Submitted</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="APPROVED">Approved</option>
                    <option value="PARTIALLY_APPROVED">Partially Approved</option>
                    <option value="FULFILLED">Fulfilled</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="CANCELLED">Cancelled</option>
                </select>
            </div>

            {/* Requests Table */}
            <div className="ent-table-container overflow-hidden border border-slate-200/60 shadow-2xl shadow-slate-200/50 bg-white">
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="px-8 py-5">Request</th>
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
                        ) : filteredRequests?.length === 0 ? (
                            <tr><td colSpan={6} className="text-center py-12 text-slate-500 font-bold text-sm">No requests found</td></tr>
                        ) : (
                            filteredRequests?.map((req: any) => (
                                <tr key={req.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => openDetail(req)}>
                                    <td className="px-8 py-4">
                                        <p className="text-sm font-black text-slate-900">{req.requestNumber}</p>
                                        <p className="text-[10px] font-bold text-slate-500 mt-0.5">{new Date(req.createdAt).toLocaleDateString()}</p>
                                    </td>
                                    <td><span className="text-xs font-bold text-slate-700">{req.branchName}</span></td>
                                    <td>
                                        <span className={cn("text-[10px] font-black uppercase px-2 py-1 rounded-full border",
                                            req.priority === 'URGENT' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                req.priority === 'CRITICAL' ? 'bg-red-50 text-red-600 border-red-100' :
                                                    'bg-slate-50 text-slate-600 border-slate-100'
                                        )}>{req.priority}</span>
                                    </td>
                                    <td><span className="text-xs font-bold text-slate-700">{req.items?.length || 0} parts</span></td>
                                    <td>
                                        <span className={cn("text-[10px] font-black uppercase px-2.5 py-1 rounded-full border", statusColors[req.status] || 'bg-slate-50 text-slate-600')}>
                                            {req.status?.replace(/_/g, ' ')}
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
                                <h3 className="text-lg font-black text-slate-950">{detailModal.requestNumber}</h3>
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
                                <h4 className="text-xs font-black text-slate-950 uppercase tracking-widest">Requested Items</h4>
                                {detailModal.items?.map((item: any) => (
                                    <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center">
                                                    <Package className="w-4 h-4 text-primary-500" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-900">{item.partName || `Part #${item.partMasterId}`}</p>
                                                    <p className="text-[10px] font-bold text-slate-500">{item.partNumber}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs font-bold text-slate-500">Requested</p>
                                                <p className="text-lg font-black text-slate-900">{item.requestedQuantity}</p>
                                            </div>
                                        </div>

                                        {canReview && (
                                            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                                                <div>
                                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Approved Qty</label>
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        max={item.requestedQuantity}
                                                        value={reviewData[item.id]?.approved ?? item.requestedQuantity}
                                                        onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], approved: Number(e.target.value) } })}
                                                        className="ent-input h-9 w-full mt-1 text-sm"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Decision</label>
                                                    <select
                                                        value={reviewData[item.id]?.status ?? 'APPROVED'}
                                                        onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], status: e.target.value } })}
                                                        className="ent-input h-9 w-full mt-1 text-sm"
                                                    >
                                                        <option value="APPROVED">Approved</option>
                                                        <option value="REJECTED">Rejected</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Remarks</label>
                                                    <input
                                                        type="text"
                                                        value={reviewData[item.id]?.remarks ?? ''}
                                                        onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], remarks: e.target.value } })}
                                                        className="ent-input h-9 w-full mt-1 text-sm"
                                                        placeholder="Optional"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {!canReview && item.approvedQuantity != null && (
                                            <div className="flex items-center gap-4 pt-2 border-t border-slate-100 text-xs">
                                                <span className="font-bold text-slate-500">Approved: <span className="text-slate-900">{item.approvedQuantity}</span></span>
                                                <span className="font-bold text-slate-500">Fulfilled: <span className="text-slate-900">{item.fulfilledQuantity || 0}</span></span>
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
                            {canFulfill && (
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
                                {canFulfill && (
                                    <button onClick={handleFulfill} disabled={isFulfilling || !sourceBranchId} className="flex-1 h-11 bg-primary-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                                        {isFulfilling ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Truck className="w-4 h-4" /> Fulfill <ArrowRight className="w-3 h-3" /></>}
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

export default RequestReview;
