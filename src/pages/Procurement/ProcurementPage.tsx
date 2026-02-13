import { useState, useMemo } from 'react';
import {
    ShoppingCart,
    Plus,
    Clock,
    CheckCircle2,
    FileCheck,
    ChevronRight,
    Building2,
    IndianRupee,
    Loader2
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { useNavigate } from 'react-router-dom';
import {
    useGetProcurementRequestsQuery,
    useApproveProcurementRequestMutation,
    useDeclineProcurementRequestMutation,
    useReceiveProcurementAssetsMutation
} from '../../store/api/procurementApiSlice';
import ReceiveAssetsModal from '../../components/Procurement/ReceiveAssetsModal';

const ProcurementPage = () => {
    const navigate = useNavigate();
    const { data: requests, isLoading } = useGetProcurementRequestsQuery();
    const [approveRequest, { isLoading: isApproving }] = useApproveProcurementRequestMutation();
    const [declineRequest, { isLoading: isDeclining }] = useDeclineProcurementRequestMutation();
    const [receiveAssets, { isLoading: isReceiving }] = useReceiveProcurementAssetsMutation();

    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);

    const currentRequest = useMemo(() => {
        return requests?.find((r: any) => r.id === selectedId);
    }, [requests, selectedId]);

    const sortedRequests = useMemo(() => {
        if (!requests) return [];
        return [...requests].sort((a, b) => {
            const aStatus = a.status?.toUpperCase() || '';
            const bStatus = b.status?.toUpperCase() || '';

            // Status priority weights
            const getWeight = (status: string) => {
                if (status.startsWith('PENDING')) return 0;
                if (status === 'APPROVED') return 1;
                if (status === 'RECEIVED') return 2;
                if (status === 'REJECTED') return 3;
                return 4;
            };

            const aWeight = getWeight(aStatus);
            const bWeight = getWeight(bStatus);

            if (aWeight !== bWeight) return aWeight - bWeight;

            // Secondary sort: Newest first (by ID)
            return b.id - a.id;
        });
    }, [requests]);



    const handleApprove = async (id: number) => {
        try {
            await approveRequest({ id, comments: "System Authorized" }).unwrap();
        } catch (err) {
            console.error('Failed to authorize procurement:', err);
        }
    };

    const handleMarkDelivered = (id: number) => {
        // Instead of direct API call, open Modal
        setSelectedId(id); // Ensure selected
        setIsReceiveModalOpen(true);
    };

    const handleReceiveSubmit = async (assets: any[]) => {
        if (!currentRequest) return;
        try {
            await receiveAssets({ id: currentRequest.id, assets }).unwrap();
            setIsReceiveModalOpen(false);
        } catch (err) {
            console.error('Failed to receive assets:', err);
            throw err; // Modal handles error display
        }
    };

    const handleDecline = async (id: number) => {
        try {
            await declineRequest({ id, reason: "Declined from Ledger" }).unwrap();
        } catch (err) {
            console.error('Failed to decline request:', err);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in relative pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Supply Chain & Sourcing</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <ShoppingCart className="w-3.5 h-3.5 text-blue-600" />
                        Global Procurement / Inventory Inflow
                    </p>
                </div>
                <button
                    onClick={() => navigate('/procurement/new')}
                    className="btn-primary h-11 px-6 shadow-blue-500/20 group"
                >
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                    New Requisition
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Metrics */}
                <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Awaiting Approval', value: requests?.filter((r: any) => r.status?.toUpperCase().startsWith('PENDING')).length || 0, icon: Clock, color: 'text-orange-500' },
                        { label: 'Approved (MTD)', value: requests?.filter((r: any) => r.status?.toUpperCase() === 'APPROVED').length || 0, icon: CheckCircle2, color: 'text-emerald-500' },
                        { label: 'Active Spend', value: '₹' + (requests?.reduce((acc: number, r: any) => acc + (r.status?.toUpperCase() !== 'REJECTED' ? r.estimatedCost : 0), 0) || 0).toLocaleString(), icon: IndianRupee, color: 'text-blue-500' },
                        { label: 'Vendor Density', value: 'High', icon: Building2, color: 'text-indigo-500' },
                    ].map((stat, i) => (
                        <div key={i} className="ent-card p-6 flex items-center justify-between bg-white border-slate-200/60 shadow-sm">
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{stat.label}</p>
                                <h3 className="text-2xl font-black text-slate-900 leading-none">{stat.value}</h3>
                            </div>
                            <div className={cn("p-3 rounded-xl bg-slate-50", stat.color)}>
                                <stat.icon className="w-5 h-5" />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Ledger */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="ent-card overflow-hidden bg-white border-slate-200/60 shadow-sm">
                        <table className="ent-table">
                            <thead>
                                <tr>
                                    <th>Ref Protocol</th>
                                    <th>Provision Details</th>
                                    <th>Valuation</th>
                                    <th>Lifecycle</th>
                                    <th className="text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    <tr><td colSpan={5} className="text-center py-12 text-[10px] font-black uppercase tracking-widest">Retrieving Logistics Data...</td></tr>
                                ) : sortedRequests?.map((req: any) => (
                                    <tr key={req.id} className={cn("hover:bg-slate-50 cursor-pointer", selectedId === req.id && "bg-blue-50/50")} onClick={() => setSelectedId(req.id)}>
                                        <td className="font-mono text-[11px] font-black text-blue-600 uppercase tabular-nums">{req.requestNumber}</td>
                                        <td>
                                            <p className="text-[13px] font-black text-slate-800 uppercase leading-tight">{req.itemDescription}</p>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight mt-1">Units: {req.quantity} • Internal Requisition</p>
                                        </td>
                                        <td className="font-mono font-black text-slate-700 font-mono text-[11px] tabular-nums">₹{req.estimatedCost?.toLocaleString()}</td>
                                        <td>
                                            <span className={cn(
                                                "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border",
                                                req.status?.trim().toUpperCase() === 'RECEIVED' ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                                                    req.status?.trim().toUpperCase() === 'APPROVED' ? "bg-amber-50 text-amber-700 border-amber-100" :
                                                        req.status?.trim().toUpperCase().startsWith('PENDING') ? "bg-amber-50 text-amber-700 border-amber-100" :
                                                            req.status?.trim().toUpperCase() === 'REJECTED' ? "bg-red-50 text-red-700 border-red-100" : "bg-slate-50 text-slate-700 border-slate-100"
                                            )}>
                                                {req.status}
                                            </span>
                                        </td>
                                        <td className="text-right px-6">
                                            {req.status?.trim().toUpperCase() === 'APPROVED' ? (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleMarkDelivered(req.id);
                                                    }}
                                                    disabled={isReceiving && selectedId === req.id}
                                                    className="px-4 py-1.5 bg-amber-600 text-white rounded-lg text-[9px] font-black uppercase tracking-wider hover:bg-amber-700 transition-all shadow-md shadow-amber-500/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                                >
                                                    {isReceiving && selectedId === req.id ? <Loader2 className="w-3 h-3 animate-spin" /> : "Mark Delivered"}
                                                </button>
                                            ) : req.status?.trim().toUpperCase() === 'RECEIVED' ? (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-[9px] font-black uppercase shadow-md shadow-emerald-500/10">
                                                    <CheckCircle2 className="w-3 h-3" />
                                                    Delivered
                                                </span>
                                            ) : req.status?.trim().toUpperCase() === 'REJECTED' ? (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white rounded-lg text-[9px] font-black uppercase shadow-md shadow-red-500/10">
                                                    Rejected
                                                </span>
                                            ) : (
                                                <ChevronRight className="w-4 h-4 text-slate-300 inline" />
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Contextual Action Center */}
                <div className="lg:col-span-4 space-y-6">
                    {currentRequest ? (
                        <div className="ent-card p-0 overflow-hidden bg-white border-blue-100 shadow-xl shadow-blue-500/5 transition-all">
                            <div className="bg-[#0f172a] p-6 text-white">
                                <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-3 block">Requisition Focus</span>
                                <h3 className="text-xl font-black uppercase tracking-tight mb-2">{currentRequest.itemDescription}</h3>
                                <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">
                                    <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> REQ #{currentRequest.id}</span>
                                    <span className="flex items-center gap-1.5"><IndianRupee className="w-3.5 h-3.5" /> TOTAL: ₹{currentRequest.estimatedCost}</span>
                                </div>
                            </div>
                            <div className="p-6 space-y-6">
                                {currentRequest.status?.trim().toUpperCase().startsWith('PENDING') && (
                                    <button
                                        onClick={() => handleApprove(currentRequest.id)}
                                        disabled={isApproving}
                                        className="w-full h-12 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                    >
                                        {isApproving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Authorize Purchase"}
                                    </button>
                                )}
                                {currentRequest.status?.trim().toUpperCase() === 'APPROVED' && (
                                    <button
                                        onClick={() => handleMarkDelivered(currentRequest.id)}
                                        disabled={isReceiving}
                                        className="w-full h-12 bg-amber-600 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-amber-500/20 hover:bg-amber-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                    >
                                        {isReceiving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Mark Delivered"}
                                    </button>
                                )}
                                {currentRequest.status?.trim().toUpperCase().startsWith('PENDING') && (
                                    <button
                                        onClick={() => handleDecline(currentRequest.id)}
                                        disabled={isDeclining}
                                        className="w-full h-12 bg-slate-50 text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-red-50 hover:text-red-500 hover:shadow-lg hover:shadow-red-500/10 transition-all disabled:opacity-50 flex items-center justify-center"
                                    >
                                        {isDeclining ? <Loader2 className="w-4 h-4 animate-spin text-red-500" /> : "Decline Proposal"}
                                    </button>
                                )}
                                {currentRequest.status?.trim().toUpperCase() === 'RECEIVED' && (
                                    <div className="p-4 bg-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-500/20 flex items-center gap-3">
                                        <CheckCircle2 className="w-5 h-5" />
                                        <div>
                                            <p className="text-[11px] font-black uppercase leading-none">Delivered</p>
                                            <p className="text-[9px] font-bold text-emerald-100 mt-1">Stock has been added to inventory.</p>
                                        </div>
                                    </div>
                                )}
                                {currentRequest.status?.trim().toUpperCase() === 'REJECTED' && (
                                    <div className="p-4 bg-red-600 text-white rounded-xl shadow-lg shadow-red-500/20 flex items-center gap-3">
                                        <div className="w-5 h-5 border-2 border-white rounded-full flex items-center justify-center font-black text-[10px]">X</div>
                                        <div>
                                            <p className="text-[11px] font-black uppercase leading-none">Proposal Rejected</p>
                                            <p className="text-[9px] font-bold text-red-100 mt-1">This requisition has been declined.</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="ent-card h-[300px] flex flex-col items-center justify-center text-center p-8 bg-slate-50 border-dashed border-2 border-slate-200">
                            <FileCheck className="w-12 h-12 text-slate-300 mb-6" />
                            <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Logistics Grid Empty</h4>
                            <p className="text-[10px] font-bold text-slate-400 mt-2 max-w-[180px]">Select a requisition from the ledger to manage its lifecycle.</p>
                        </div>
                    )}
                </div>
            </div>

            <ReceiveAssetsModal
                isOpen={isReceiveModalOpen}
                onClose={() => setIsReceiveModalOpen(false)}
                procurementRequest={currentRequest}
                onSubmit={handleReceiveSubmit}
            />
        </div>
    );
};

export default ProcurementPage;
