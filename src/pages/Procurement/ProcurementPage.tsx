import React, { useState } from 'react';
import {
    ShoppingCart,
    Plus,
    Clock,
    CheckCircle2,
    FileCheck,
    ChevronRight,
    Building2,
    DollarSign,
    Package
} from 'lucide-react';
import { cn } from '../../utils/cn';
import {
    useGetProcurementRequestsQuery,
    useCreateProcurementRequestMutation,
    useApproveProcurementRequestMutation,
    useRecordGRNMutation
} from '../../store/api/procurementApiSlice';
import { useGetPartCatalogQuery } from '../../store/api/inventoryApiSlice';

const ProcurementPage = () => {
    const { data: requests, isLoading } = useGetProcurementRequestsQuery();
    const { data: parts } = useGetPartCatalogQuery();
    const [createRequest] = useCreateProcurementRequestMutation();
    const [approveRequest] = useApproveProcurementRequestMutation();
    const [recordGRN] = useRecordGRNMutation();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newItem, setNewItem] = useState({ partMasterId: '' as number | '', itemDescription: '', quantity: 1, estimatedCost: 0, departmentId: 1 });
    const [selectedRequest, setSelectedRequest] = useState<any>(null);

    const [isGRNModalOpen, setIsGRNModalOpen] = useState(false);
    const [grnData, setGRNData] = useState({ grnNumber: '' });

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const part = parts?.find(p => p.id === newItem.partMasterId);
            await createRequest({
                ...newItem,
                partMasterId: newItem.partMasterId || null,
                itemDescription: newItem.itemDescription || part?.partName || 'Unknown Item',
                requestNumber: `REQ-${Date.now().toString().slice(-6)}`
            }).unwrap();
            setIsModalOpen(false);
            setNewItem({ partMasterId: '', itemDescription: '', quantity: 1, estimatedCost: 0, departmentId: 1 });
        } catch (err) {
            console.error('Failed to create request:', err);
        }
    };

    const handleApprove = async (id: number) => {
        try {
            await approveRequest({ id, comments: 'Stock Replenishment Approved' }).unwrap();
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
                grnNumber: grnData.grnNumber
            }).unwrap();
            setIsGRNModalOpen(false);
            setGRNData({ grnNumber: '' });
            setSelectedRequest(null);
        } catch (err) {
            console.error('Failed to record GRN:', err);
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
                    onClick={() => setIsModalOpen(true)}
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
                        { label: 'Awaiting Approval', value: requests?.filter((r: any) => r.status === 'PENDING').length || 0, icon: Clock, color: 'text-orange-500' },
                        { label: 'Approved (MTD)', value: requests?.filter((r: any) => r.status === 'APPROVED').length || 0, icon: CheckCircle2, color: 'text-emerald-500' },
                        { label: 'Active Spend', value: '$' + (requests?.reduce((acc: number, r: any) => acc + (r.status !== 'REJECTED' ? r.estimatedCost : 0), 0) || 0).toLocaleString(), icon: DollarSign, color: 'text-blue-500' },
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
                                ) : requests?.map((req: any) => (
                                    <tr key={req.id} className={cn("hover:bg-slate-50 cursor-pointer", selectedRequest?.id === req.id && "bg-blue-50/50")} onClick={() => setSelectedRequest(req)}>
                                        <td className="font-mono text-[11px] font-black text-blue-600 uppercase tabular-nums">{req.requestNumber}</td>
                                        <td>
                                            <p className="text-[13px] font-black text-slate-800 uppercase leading-tight">{req.itemDescription}</p>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight mt-1">Units: {req.quantity} • Internal Requisition</p>
                                        </td>
                                        <td className="font-mono font-black text-slate-700 font-mono text-[11px] tabular-nums">${req.estimatedCost?.toLocaleString()}</td>
                                        <td>
                                            <span className={cn(
                                                "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border",
                                                req.status === 'APPROVED' ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                                                    req.status === 'PENDING' ? "bg-amber-50 text-amber-700 border-amber-100" : "bg-slate-50 text-slate-700 border-slate-100"
                                            )}>
                                                {req.status}
                                            </span>
                                        </td>
                                        <td className="text-right px-6">
                                            <ChevronRight className="w-4 h-4 text-slate-300 inline" />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Contextual Action Center */}
                <div className="lg:col-span-4 space-y-6">
                    {selectedRequest ? (
                        <div className="ent-card p-0 overflow-hidden bg-white border-blue-100 shadow-xl shadow-blue-500/5 transition-all">
                            <div className="bg-[#0f172a] p-6 text-white">
                                <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-3 block">Requisition Focus</span>
                                <h3 className="text-xl font-black uppercase tracking-tight mb-2">{selectedRequest.itemDescription}</h3>
                                <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">
                                    <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> REQ #{selectedRequest.id}</span>
                                    <span className="flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5" /> TOTAL: ${selectedRequest.estimatedCost}</span>
                                </div>
                            </div>
                            <div className="p-6 space-y-6">
                                {selectedRequest.status === 'PENDING' && (
                                    <button
                                        onClick={() => handleApprove(selectedRequest.id)}
                                        className="w-full h-12 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all"
                                    >
                                        Authorize Purchase
                                    </button>
                                )}
                                {selectedRequest.status === 'APPROVED' && (
                                    <button
                                        onClick={() => setIsGRNModalOpen(true)}
                                        className="w-full h-12 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 transition-all"
                                    >
                                        Record Receipt (GRN)
                                    </button>
                                )}
                                <button className="w-full h-12 bg-slate-50 text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-red-50 hover:text-red-500 transition-all">Decline Proposal</button>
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

            {/* Requisition Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="w-full max-w-lg bg-white rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
                        <div className="px-8 py-6 bg-[#020617] text-white">
                            <h3 className="text-lg font-black uppercase tracking-widest">Sourcing Protocol</h3>
                            <p className="text-[10px] text-blue-400 font-bold uppercase mt-1">Initiate Stock Acquisition Flow</p>
                        </div>
                        <form onSubmit={handleCreate} className="p-8 space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Catalog Reference</label>
                                <select
                                    className="w-full h-12 bg-slate-100 border-none rounded-xl px-4 text-sm font-bold appearance-none outline-none focus:ring-2 focus:ring-blue-500"
                                    value={newItem.partMasterId}
                                    onChange={(e) => setNewItem({ ...newItem, partMasterId: Number(e.target.value) || '' })}
                                >
                                    <option value="">Select from Catalog (Optional)</option>
                                    {parts?.map(p => <option key={p.id} value={p.id}>{p.partName} ({p.partNumber})</option>)}
                                </select>
                            </div>
                            {!newItem.partMasterId && (
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Description</label>
                                    <input
                                        required
                                        className="w-full h-12 bg-slate-100 border-none rounded-xl px-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Enter item description..."
                                        value={newItem.itemDescription}
                                        onChange={e => setNewItem({ ...newItem, itemDescription: e.target.value })}
                                    />
                                </div>
                            )}
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Quantity</label>
                                    <input
                                        type="number" required min="1"
                                        className="w-full h-12 bg-slate-100 border-none rounded-xl px-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500"
                                        value={newItem.quantity}
                                        onChange={e => setNewItem({ ...newItem, quantity: parseInt(e.target.value) })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Est. Unit Cost ($)</label>
                                    <input
                                        type="number" required min="0" step="0.01"
                                        className="w-full h-12 bg-slate-100 border-none rounded-xl px-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500"
                                        value={newItem.estimatedCost}
                                        onChange={e => setNewItem({ ...newItem, estimatedCost: parseFloat(e.target.value) })}
                                    />
                                </div>
                            </div>
                            <button type="submit" className="w-full h-14 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-slate-900/10 hover:bg-blue-600 transition-all">Authorize Requisition</button>
                        </form>
                    </div>
                </div>
            )}

            {/* GRN Modal */}
            {isGRNModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="w-full max-w-md bg-white rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
                        <div className="px-8 py-6 bg-emerald-900 text-white">
                            <h3 className="text-lg font-black uppercase tracking-widest">Receive Protocol</h3>
                            <p className="text-[10px] text-emerald-400 font-bold uppercase mt-1">Confirm Logistics Fulfillment</p>
                        </div>
                        <form onSubmit={handleGRN} className="p-8 space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">GRN Reference Number</label>
                                <input
                                    required
                                    className="w-full h-12 bg-slate-100 border-none rounded-xl px-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter GRN Number..."
                                    value={grnData.grnNumber}
                                    onChange={e => setGRNData({ ...grnData, grnNumber: e.target.value })}
                                />
                            </div>
                            <div className="p-4 bg-emerald-50 rounded-xl flex items-center gap-4">
                                <Package className="w-8 h-8 text-emerald-600" />
                                <div>
                                    <p className="text-[11px] font-black text-emerald-900 uppercase">Auto-Inflow Enabled</p>
                                    <p className="text-[9px] font-bold text-emerald-700">Stock will be increased by {selectedRequest?.quantity} units upon confirmation.</p>
                                </div>
                            </div>
                            <button type="submit" className="w-full h-14 bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-600/10 hover:bg-emerald-700 transition-all">Acknowledge Receipt</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProcurementPage;
