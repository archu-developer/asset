import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ClipboardList, Search, Eye, CheckCircle, XCircle,
    Loader2, Truck
} from 'lucide-react';
import { cn } from '../../utils/cn';
import {
    useGetAllRequestsQuery,
} from '../../store/api/sparePartRequestApiSlice';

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
    const navigate = useNavigate();
    const { data: requests, isLoading } = useGetAllRequestsQuery();

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');

    const filteredRequests = requests?.filter((r: any) => {
        const matchSearch = r.requestNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.branchName?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
        return matchSearch && matchStatus;
    });

    const openDetail = (request: any) => {
        navigate(`/admin/requests/${request.id}`);
    };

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

            {/* Detail / Review Modal removed - now using separate page */}
        </div>
    );
};

export default RequestReview;
