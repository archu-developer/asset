import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft, ClipboardList, Package, Send, Ban, Loader2, Camera
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { getImageUrl } from '../../utils/imageUrl';
import { useToast } from '../../context/ToastContext';
import {
    useGetMyRequestsQuery,
    useSubmitRequestMutation,
    useCancelRequestMutation,
} from '../../store/api/assetRequestApiSlice';

const statusColors: Record<string, string> = {
    DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
    SUBMITTED: 'bg-blue-50 text-blue-600 border-blue-100',
    UNDER_REVIEW: 'bg-amber-50 text-amber-600 border-amber-100',
    APPROVED: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    PARTIALLY_APPROVED: 'bg-teal-50 text-teal-600 border-teal-100',
    REJECTED: 'bg-red-50 text-red-600 border-red-100',
    FULFILLED: 'bg-green-50 text-green-700 border-green-100',
    PARTIALLY_FULFILLED: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    CANCELLED: 'bg-gray-50 text-gray-500 border-gray-100',
};

const RequestDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToast } = useToast();

    const { data: requests, isLoading } = useGetMyRequestsQuery();
    const [submitRequest, { isLoading: isSubmitting }] = useSubmitRequestMutation();
    const [cancelRequest, { isLoading: isCancelling }] = useCancelRequestMutation();

    const request = requests?.find((r: any) => r.id === Number(id));

    const handleSubmit = async () => {
        if (!request) return;
        try {
            await submitRequest(request.id).unwrap();
            addToast('Request submitted for review', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Submit failed', 'error');
        }
    };

    const handleCancel = async () => {
        if (!request) return;
        try {
            await cancelRequest(request.id).unwrap();
            addToast('Request cancelled', 'success');
            navigate('/branch/requests');
        } catch (err: any) {
            addToast(err?.data?.message || 'Cancel failed', 'error');
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
            </div>
        );
    }

    if (!request) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <ClipboardList className="w-12 h-12 text-slate-300" />
                <p className="text-slate-500 font-bold">Request not found</p>
                <button
                    onClick={() => navigate('/branch/requests')}
                    className="px-6 h-10 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-colors"
                >
                    Back to Requests
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in pb-12 max-w-3xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/branch/requests')}
                    className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-950"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="flex-1">
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">{request.requestNumber}</h1>
                    <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-primary-500" />
                        Request Detail
                    </p>
                </div>
                <span className={cn(
                    "text-[10px] font-black uppercase px-3 py-1.5 rounded-full border",
                    statusColors[request.status] || 'bg-slate-50 text-slate-600 border-slate-100'
                )}>
                    {request.status?.replace(/_/g, ' ')}
                </span>
            </div>

            {/* Meta Info Card */}
            <div className="ent-card p-6 bg-white">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Priority</p>
                        <span className={cn(
                            "text-[10px] font-black uppercase px-2 py-1 rounded-full border",
                            request.priority === 'URGENT' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                request.priority === 'CRITICAL' ? 'bg-red-50 text-red-600 border-red-100' :
                                    'bg-slate-50 text-slate-600 border-slate-100'
                        )}>
                            {request.priority}
                        </span>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Items</p>
                        <p className="text-sm font-black text-slate-900">{request.items?.length || 0} assets</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Created</p>
                        <p className="text-sm font-black text-slate-900">{new Date(request.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Status</p>
                        <p className="text-sm font-black text-slate-900">{request.status?.replace(/_/g, ' ')}</p>
                    </div>
                </div>
            </div>

            {/* Notes */}
            {request.notes && (
                <div className="ent-card p-6 bg-slate-50 border-slate-200/60">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Notes</p>
                    <p className="text-sm text-slate-800 font-medium">{request.notes}</p>
                </div>
            )}

            {/* Admin Remarks */}
            {request.reviewRemarks && (
                <div className="ent-card p-6 bg-amber-50 border-amber-100">
                    <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-2">Admin Remarks</p>
                    <p className="text-sm text-amber-800 font-medium">{request.reviewRemarks}</p>
                </div>
            )}

            {/* Items List */}
            <div className="ent-card bg-white overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                    <Package className="w-4 h-4 text-primary-500" />
                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">Requested Assets</h2>
                </div>
                <div className="divide-y divide-slate-100">
                    {request.items?.length === 0 ? (
                        <div className="p-8 text-center text-slate-400 font-bold text-sm">No items in this request</div>
                    ) : (
                        request.items?.map((item: any) => (
                            <div key={item.id} className="hover:bg-slate-50/60 transition-colors">
                                <div className="p-5 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
                                            <Package className="w-5 h-5 text-primary-500" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-900">{item.assetName || `Asset #${item.assetMasterId}`}</p>
                                            {item.assetNumber && (
                                                <p className="text-[10px] font-bold text-slate-500 mt-0.5">{item.assetNumber}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="text-right space-y-1">
                                        <p className="text-xs font-bold text-slate-500">
                                            Requested: <span className="text-slate-900 font-black">{item.requestedQuantity}</span>
                                        </p>
                                        {item.approvedQuantity != null && (
                                            <p className="text-xs font-bold text-slate-500">
                                                Approved: <span className="text-emerald-600 font-black">{item.approvedQuantity}</span>
                                            </p>
                                        )}
                                        {item.fulfilledQuantity > 0 && (
                                            <p className="text-xs font-bold text-slate-500">
                                                Fulfilled: <span className="text-primary-600 font-black">{item.fulfilledQuantity}</span>
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Display Post-Transfer Images for Branch Users */}
                                {(item.transferImages?.length || 0) > 0 && (
                                    <div className="px-5 pb-5">
                                        <div className="pt-4 border-t border-slate-100">
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-2">
                                                    <Camera className="w-4 h-4 text-slate-400" />
                                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Arrival Condition / Transfer Photos</h4>
                                                </div>
                                                <span className="text-[9px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{item.transferImages.length} Photos</span>
                                            </div>
                                            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                                                {item.transferImages.map((img: any) => (
                                                    <a key={img.id} href={getImageUrl(img.imageUrl)} target="_blank" rel="noreferrer" className="block relative shrink-0 w-28 h-28 rounded-xl overflow-hidden border border-slate-200 shadow-sm group">
                                                        <img src={getImageUrl(img.imageUrl)} alt="Transfer Condition" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                                                            <span className="text-[9px] font-bold text-white uppercase truncate">{new Date(img.uploadedAt).toLocaleDateString()}</span>
                                                        </div>
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
                <button
                    onClick={() => navigate('/branch/requests')}
                    className="flex-1 h-12 border-2 border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest text-slate-950 hover:bg-slate-50 transition-colors"
                >
                    Back to List
                </button>
                {request.status === 'DRAFT' && (
                    <>
                        <button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="flex-1 h-12 bg-primary-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> Submit Request</>}
                        </button>
                        <button
                            onClick={handleCancel}
                            disabled={isCancelling}
                            className="flex-1 h-12 bg-red-50 text-red-600 border-2 border-red-100 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-100 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {isCancelling ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Ban className="w-4 h-4" /> Cancel Request</>}
                        </button>
                    </>
                )}
            </div>
        </div >
    );
};

export default RequestDetail;
