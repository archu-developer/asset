import React, { useState } from 'react';
import {
    ShoppingCart,
    Plus,
    X,
    Clock,
    CheckCircle2,
    Briefcase,
    TrendingUp,
    FileCheck,
    AlertCircle,
    ChevronRight,
    Building2,
    DollarSign,
    MoreHorizontal
} from 'lucide-react';
import { cn } from '../../utils/cn';
import {
    useGetProcurementRequestsQuery,
    useCreateProcurementRequestMutation,
    useApproveProcurementRequestMutation,
    useRecordGRNMutation
} from '../../store/api/procurementApiSlice';

const ProcurementPage = () => {
    const { data: requests, isLoading } = useGetProcurementRequestsQuery();
    const [createRequest] = useCreateProcurementRequestMutation();
    const [approveRequest] = useApproveProcurementRequestMutation();
    const [recordGRN] = useRecordGRNMutation();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newItem, setNewItem] = useState({ itemDescription: '', quantity: 1, estimatedCost: 0, departmentId: 1 });
    const [selectedRequest, setSelectedRequest] = useState<any>(null);

    const [isGRNModalOpen, setIsGRNModalOpen] = useState(false);
    const [grnData, setGRNData] = useState({ grnNumber: '', serialNumbers: '' });

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createRequest(newItem).unwrap();
            setIsModalOpen(false);
            setNewItem({ itemDescription: '', quantity: 1, estimatedCost: 0, departmentId: 1 });
        } catch (err) {
            console.error('Failed to create request:', err);
        }
    };

    const handleApprove = async (id: number) => {
        try {
            await approveRequest({ id, comments: 'Executive Approval via Command Center' }).unwrap();
            if (selectedRequest && selectedRequest.id === id) {
                setSelectedRequest(null);
            }
        } catch (err) {
            console.error('Failed to approve request:', err);
        }
    };

    const handleGRN = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedRequest) return;
        try {
            await recordGRN({
                id: selectedRequest.id,
                grnNumber: grnData.grnNumber,
                serialNumbers: grnData.serialNumbers.split(',').map(s => s.trim())
            }).unwrap();
            setIsGRNModalOpen(false);
            setGRNData({ grnNumber: '', serialNumbers: '' });
            setSelectedRequest(null);
        } catch (err) {
            console.error('Failed to record GRN:', err);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in relative pb-12">
            {/* Action Hub */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Procurement Command</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <ShoppingCart className="w-3.5 h-3.5 text-blue-600" />
                        Asset Acquisition / Multi-Stage Approval Node
                    </p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="btn-primary h-11 px-6 shadow-blue-500/20 group"
                >
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                    Initialize Requisition
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Metrics Stream */}
                <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { label: 'Pending Requisitions', value: requests?.filter((r: any) => r.status.includes('PENDING')).length || 0, icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10' },
                        { label: 'Approved (MTD)', value: requests?.filter((r: any) => r.status === 'APPROVED').length || 0, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                        { label: 'Total Spend Pipeline', value: '$' + (requests?.reduce((acc: number, r: any) => acc + (r.status !== 'REJECTED' ? r.estimatedCost : 0), 0) || 0).toLocaleString(), icon: DollarSign, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                        { label: 'Departmental Velocity', value: 'High', icon: TrendingUp, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
                    ].map((stat, i) => (
                        <div key={i} className="ent-card p-6 flex items-center gap-4 bg-white hover:border-blue-500/30 transition-all group cursor-default">
                            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", stat.bg)}>
                                <stat.icon className={cn("w-6 h-6", stat.color)} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                                <p className="text-2xl font-black text-slate-900 mt-0.5">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Ledger */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="ent-table-container">
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Briefcase className="w-4 h-4 text-blue-600" />
                                Active Requisition Ledger
                            </h3>
                            <div className="flex bg-white p-1 rounded-lg border border-slate-200">
                                <button className="px-3 py-1 bg-slate-100 rounded text-[10px] font-black uppercase text-slate-700">All</button>
                                <button className="px-3 py-1 text-[10px] font-black uppercase text-slate-400 hover:text-blue-600">Pending</button>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="ent-table">
                                <thead>
                                    <tr>
                                        <th>Req ID</th>
                                        <th>Asset Description</th>
                                        <th>Cost Basis</th>
                                        <th className="text-center">Lifecycle</th>
                                        <th className="text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {isLoading ? (
                                        [1, 2, 3].map(i => <tr key={i} className="animate-pulse h-16 bg-slate-50/50" />)
                                    ) : requests?.map((req: any) => (
                                        <tr key={req.id} className={cn("group cursor-pointer hover:bg-blue-50/50 transition-colors", selectedRequest?.id === req.id && "bg-blue-50")} onClick={() => setSelectedRequest(req)}>
                                            <td className="font-mono text-[11px] font-black text-blue-600 uppercase tracking-tighter">{req.requestNumber}</td>
                                            <td>
                                                <p className="text-[13px] font-black text-slate-900 uppercase">{req.itemDescription}</p>
                                                <p className="text-[10px] font-bold text-slate-400">Qty: {req.quantity} • {req.departmentName || 'Central Ops'}</p>
                                            </td>
                                            <td className="text-[12px] font-black text-slate-700 font-mono">${req.estimatedCost?.toLocaleString()}</td>
                                            <td className="text-center">
                                                <span className={cn(
                                                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border shadow-sm",
                                                    req.status === 'APPROVED' ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                                                        req.status.includes('REJECTED') ? "bg-red-50 text-red-700 border-red-100" :
                                                            "bg-amber-50 text-amber-700 border-amber-100"
                                                )}>
                                                    {req.status === 'APPROVED' ? <CheckCircle2 className="w-2.5 h-2.5" /> : req.status.includes('REJECTED') ? <AlertCircle className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
                                                    {req.status.replace(/_/g, ' ').replace('PENDING', 'WAITING')}
                                                </span>
                                            </td>
                                            <td className="text-right">
                                                <button className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-400 hover:text-blue-600 transition-all">
                                                    <ChevronRight className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Intelligent Detail Panel */}
                <div className="lg:col-span-4 space-y-6">
                    {selectedRequest ? (
                        <div className="ent-card p-0 overflow-hidden bg-white hover:shadow-xl transition-shadow border-blue-200 shadow-lg shadow-blue-500/5">
                            <div className="bg-[#020617] p-6 text-white relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/20 blur-3xl rounded-full" />
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="font-mono text-[10px] font-black text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20 uppercase tracking-widest">{selectedRequest.requestNumber}</span>
                                        <div className="flex gap-2">
                                            <button className="p-1.5 hover:bg-white/10 rounded transition-colors"><MoreHorizontal className="w-4 h-4" /></button>
                                            <button onClick={() => setSelectedRequest(null)} className="p-1.5 hover:bg-white/10 rounded transition-colors"><X className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                    <h2 className="text-xl font-black uppercase tracking-tight leading-snug">{selectedRequest.itemDescription}</h2>
                                    <div className="mt-4 flex items-center gap-4 text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                                        <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> {selectedRequest.departmentName || 'Central Ops'}</span>
                                        <span className="flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5" /> {selectedRequest.estimatedCost?.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 bg-slate-50/50">
                                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-6">Approval Pipeline</h3>
                                <div className="space-y-6 relative before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
                                    {(selectedRequest.approvalStages || [
                                        { stageName: 'Departmental Review', decision: selectedRequest.status.includes('MANAGER') || selectedRequest.status === 'APPROVED' ? 'APPROVED' : 'PENDING' },
                                        { stageName: 'Finance Control', decision: selectedRequest.status.includes('FINANCE') || selectedRequest.status === 'APPROVED' ? 'APPROVED' : (selectedRequest.status.includes('MANAGER') ? 'PENDING' : 'WAITING') },
                                        { stageName: 'IT Procurement', decision: selectedRequest.status === 'APPROVED' ? 'APPROVED' : (selectedRequest.status.includes('FINANCE') ? 'PENDING' : 'WAITING') }
                                    ]).map((stage: any, idx: number) => (
                                        <div key={idx} className="relative flex items-start gap-4">
                                            <div className={cn(
                                                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 z-10 transition-colors bg-white",
                                                stage.decision === 'APPROVED' ? "border-emerald-500 text-emerald-600" :
                                                    stage.decision === 'PENDING' ? "border-blue-500 text-blue-600 animate-pulse" :
                                                        "border-slate-200 text-slate-300"
                                            )}>
                                                {stage.decision === 'APPROVED' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <div className="w-2 h-2 rounded-full bg-current" />}
                                            </div>
                                            <div className="pt-1.5">
                                                <p className={cn("text-[12px] font-black uppercase", stage.decision === 'WAITING' ? "text-slate-400" : "text-slate-900")}>{stage.stageName}</p>
                                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">{stage.decision}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="p-6 border-t border-slate-100 flex gap-3">
                                {selectedRequest.status.includes('PENDING') && (
                                    <button
                                        onClick={() => handleApprove(selectedRequest.id)}
                                        className="flex-1 btn-primary h-12 text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-blue-500/20"
                                    >
                                        Authorize Stage
                                    </button>
                                )}
                                {selectedRequest.status === 'APPROVED' && (
                                    <button
                                        onClick={() => setIsGRNModalOpen(true)}
                                        className="flex-1 btn-primary h-12 text-[10px] font-black uppercase tracking-[0.2em] bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20"
                                    >
                                        Record Receipt
                                    </button>
                                )}
                                <button className="flex-1 btn-secondary h-12 text-[10px] font-black uppercase tracking-[0.2em]">Reject</button>
                            </div>
                        </div>
                    ) : (
                        <div className="ent-card h-64 flex flex-col items-center justify-center text-center p-6 border-dashed border-2 border-slate-200 bg-slate-50/50">
                            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
                                <FileCheck className="w-8 h-8" />
                            </div>
                            <h3 className="text-[13px] font-black text-slate-900 uppercase tracking-wide">Select Requisition</h3>
                            <p className="text-[11px] text-slate-500 font-bold mt-2 max-w-[200px]">View detailed approval chain and authorization controls.</p>
                        </div>
                    )}

                    {/* Budget Widget */}
                    <div className="ent-card p-6 bg-indigo-900 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/20 blur-3xl rounded-full translate-x-12 -translate-y-12" />
                        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60 mb-6 relative z-10">Budget Utilization</h3>
                        <div className="relative z-10">
                            <div className="flex items-end justify-between mb-2">
                                <span className="text-3xl font-black tracking-tighter">$142,500</span>
                                <span className="text-[11px] font-bold opacity-80 mb-1">of $500k Cap</span>
                            </div>
                            <div className="w-full bg-black/20 h-2 rounded-full overflow-hidden">
                                <div className="bg-gradient-to-r from-purple-400 to-indigo-400 h-full w-[28%]" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Initializer Modal */}
            {isModalOpen && (
                <>
                    <div className="fixed inset-0 z-[100] bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsModalOpen(false)} />
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 pointer-events-none">
                        <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 pointer-events-auto">
                            <div className="px-8 py-6 bg-[#020617] text-white flex items-center justify-between border-b border-white/5">
                                <div>
                                    <h2 className="text-sm font-black uppercase tracking-[0.3em]">Requisition Protocol</h2>
                                    <p className="text-[10px] text-blue-400 font-bold uppercase mt-1">Initiate Asset Acquisition</p>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handleCreate} className="p-8 space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Specifications</label>
                                    <input
                                        required
                                        className="ent-input h-14 font-black bg-slate-50 border-transparent focus:border-blue-500 shadow-sm px-4"
                                        placeholder="e.g. Workstation Cluster Type-A"
                                        value={newItem.itemDescription}
                                        onChange={e => setNewItem({ ...newItem, itemDescription: e.target.value })}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Units</label>
                                        <input
                                            type="number" required min="1"
                                            className="ent-input h-14 font-black bg-slate-50 border-transparent focus:border-blue-500 shadow-sm px-4"
                                            value={newItem.quantity}
                                            onChange={e => setNewItem({ ...newItem, quantity: parseInt(e.target.value) })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Est. Cost ($)</label>
                                        <input
                                            type="number" required min="0" step="0.01"
                                            className="ent-input h-14 font-black bg-slate-50 border-transparent focus:border-blue-500 shadow-sm px-4"
                                            value={newItem.estimatedCost}
                                            onChange={e => setNewItem({ ...newItem, estimatedCost: parseFloat(e.target.value) })}
                                        />
                                    </div>
                                </div>
                                <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                                        <TrendingUp className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-black text-slate-900 uppercase">Budget Projection</p>
                                        <p className="text-[10px] font-bold text-slate-500">Total Impact: ${(newItem.estimatedCost * newItem.quantity).toLocaleString()}</p>
                                    </div>
                                </div>
                                <div className="pt-2 flex gap-4">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 btn-secondary h-14 font-black uppercase text-[11px] tracking-widest rounded-2xl">Abort</button>
                                    <button type="submit" className="flex-2 btn-primary h-14 font-black uppercase text-[11px] tracking-widest rounded-2xl shadow-blue-500/20 px-8">Dispatch</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </>
            )}

            {/* GRN Receipt Modal */}
            {isGRNModalOpen && (
                <>
                    <div className="fixed inset-0 z-[100] bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsGRNModalOpen(false)} />
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 pointer-events-none">
                        <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 pointer-events-auto">
                            <div className="px-8 py-6 bg-emerald-950 text-white flex items-center justify-between">
                                <div>
                                    <h2 className="text-sm font-black uppercase tracking-[0.3em]">Goods Receipt Protocol</h2>
                                    <p className="text-[10px] text-emerald-400 font-bold uppercase mt-1">Generate Assets & Confirm Fulfillment</p>
                                </div>
                                <button onClick={() => setIsGRNModalOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handleGRN} className="p-8 space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">GRN / Ref Number</label>
                                    <input
                                        required
                                        className="ent-input h-14 bg-slate-50"
                                        placeholder="e.g. GRN-2026-001"
                                        value={grnData.grnNumber}
                                        onChange={e => setGRNData({ ...grnData, grnNumber: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Serial Numbers (Comma separated)</label>
                                    <p className="text-[9px] text-slate-400 font-bold mb-1 uppercase">Required: {selectedRequest?.quantity} units</p>
                                    <textarea
                                        required
                                        className="ent-input min-h-[100px] p-4 bg-slate-50"
                                        placeholder="SN123, SN456, SN789..."
                                        value={grnData.serialNumbers}
                                        onChange={e => setGRNData({ ...grnData, serialNumbers: e.target.value })}
                                    />
                                </div>
                                <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-start gap-4">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-[11px] font-black text-emerald-900 uppercase">Auto-Tagging Active</p>
                                        <p className="text-[10px] font-bold text-emerald-700 leading-relaxed">System will automatically generate {selectedRequest?.quantity} unique asset records and assign them to the initial staging branch.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <button type="button" onClick={() => setIsGRNModalOpen(false)} className="flex-1 btn-secondary h-14 font-black uppercase text-[11px]">Abort</button>
                                    <button type="submit" className="flex-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl h-14 font-black uppercase text-[11px] tracking-widest">Acknowledge & Receipt</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default ProcurementPage;
