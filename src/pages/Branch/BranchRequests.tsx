import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ClipboardList, Plus, Search, Eye, Loader2, X,
    Package, Send, Ban
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import {
    useGetMyRequestsQuery,
    useSubmitRequestMutation,
    useCancelRequestMutation,
} from '../../store/api/sparePartRequestApiSlice';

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

const BranchRequests = () => {
    const navigate = useNavigate();
    const { data: requests, isLoading } = useGetMyRequestsQuery();
    const [submitRequest, { isLoading: isSubmitting }] = useSubmitRequestMutation();
    const [cancelRequest, { isLoading: isCancelling }] = useCancelRequestMutation();
    const { addToast } = useToast();

    const [searchTerm, setSearchTerm] = useState('');
    const [detailModal, setDetailModal] = useState<any>(null);

    const filteredRequests = requests?.filter((r: any) =>
        r.requestNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.status?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSubmit = async (id: number, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await submitRequest(id).unwrap();
            addToast('Request submitted for review', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Submit failed', 'error');
        }
    };

    const handleCancel = async (id: number, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await cancelRequest(id).unwrap();
            addToast('Request cancelled', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Cancel failed', 'error');
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">My Requests</h1>
                    <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-primary-500" />
                        Spare part requests from your branch
                    </p>
                </div>
                <button onClick={() => navigate('/branch/requests/create')} className="flex items-center gap-2 px-6 h-11 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-xl shadow-slate-900/10">
                    <Plus className="w-4 h-4" /> New Request
                </button>
            </div>

            {/* Search */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60">
                <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                    <input type="text" placeholder="Search requests..." className="ent-input pl-11 h-12 bg-white border-transparent focus:border-primary-500 shadow-sm w-full" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
            </div>

            {/* Requests Table */}
            <div className="ent-table-container overflow-hidden border border-slate-200/60 shadow-2xl shadow-slate-200/50 bg-white">
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="px-8 py-5">Request #</th>
                            <th>Priority</th>
                            <th>Items</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th className="text-right px-8">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan={6} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" /></td></tr>
                        ) : filteredRequests?.length === 0 ? (
                            <tr><td colSpan={6} className="text-center py-12 text-slate-500 font-bold text-sm">No requests yet. Create your first request.</td></tr>
                        ) : (
                            filteredRequests?.map((req: any) => (
                                <tr key={req.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => setDetailModal(req)}>
                                    <td className="px-8 py-4">
                                        <p className="text-sm font-black text-slate-900">{req.requestNumber}</p>
                                    </td>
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
                                    <td><span className="text-[10px] font-bold text-slate-500">{new Date(req.createdAt).toLocaleDateString()}</span></td>
                                    <td className="text-right px-8">
                                        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                                            {req.status === 'DRAFT' && (
                                                <>
                                                    <button onClick={(e) => handleSubmit(req.id, e)} disabled={isSubmitting} className="flex items-center gap-1 px-3 h-8 bg-primary-500 text-white text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-primary-600 transition-colors">
                                                        <Send className="w-3 h-3" /> Submit
                                                    </button>
                                                    <button onClick={(e) => handleCancel(req.id, e)} disabled={isCancelling} className="flex items-center gap-1 px-3 h-8 bg-red-50 text-red-600 text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-red-100 transition-colors">
                                                        <Ban className="w-3 h-3" /> Cancel
                                                    </button>
                                                </>
                                            )}
                                            <button onClick={() => setDetailModal(req)} className="p-2 hover:bg-primary-50 text-slate-700 hover:text-primary-600 rounded-lg transition-colors">
                                                <Eye className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Detail Modal */}
            {detailModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setDetailModal(null)} />
                    <div className="relative bg-white w-full max-w-xl max-h-[80vh] rounded-2xl shadow-2xl overflow-hidden animate-scale-in flex flex-col">
                        <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100 shrink-0">
                            <div>
                                <h3 className="text-lg font-black text-slate-950">{detailModal.requestNumber}</h3>
                                <p className="text-xs text-slate-500 font-bold">{detailModal.priority} &middot; {new Date(detailModal.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={cn("text-[10px] font-black uppercase px-3 py-1.5 rounded-full border", statusColors[detailModal.status])}>
                                    {detailModal.status?.replace(/_/g, ' ')}
                                </span>
                                <button onClick={() => setDetailModal(null)} className="p-2 hover:bg-slate-100 rounded-xl"><X className="w-5 h-5" /></button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 space-y-4">
                            {detailModal.notes && (
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm text-slate-800">
                                    {detailModal.notes}
                                </div>
                            )}
                            {detailModal.reviewRemarks && (
                                <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                                    <p className="text-[9px] font-black text-amber-600 uppercase tracking-widest mb-1">Admin Remarks</p>
                                    <p className="text-sm text-amber-800">{detailModal.reviewRemarks}</p>
                                </div>
                            )}

                            {detailModal.items?.map((item: any) => (
                                <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center"><Package className="w-4 h-4 text-primary-500" /></div>
                                        <div>
                                            <p className="text-sm font-black text-slate-900">{item.partName || `Part #${item.partMasterId}`}</p>
                                            <p className="text-[10px] font-bold text-slate-500">{item.partNumber}</p>
                                        </div>
                                    </div>
                                    <div className="text-right space-y-1">
                                        <p className="text-xs font-bold text-slate-500">Req: <span className="text-slate-900 font-black">{item.requestedQuantity}</span></p>
                                        {item.approvedQuantity != null && (
                                            <p className="text-xs font-bold text-slate-500">Appr: <span className="text-emerald-600 font-black">{item.approvedQuantity}</span></p>
                                        )}
                                        {item.fulfilledQuantity > 0 && (
                                            <p className="text-xs font-bold text-slate-500">Sent: <span className="text-primary-600 font-black">{item.fulfilledQuantity}</span></p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="px-8 py-5 border-t border-slate-100 shrink-0">
                            <button onClick={() => setDetailModal(null)} className="w-full h-11 border-2 border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest text-slate-950 hover:bg-slate-50 transition-colors">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BranchRequests;
