import { useState } from 'react';
import {
    ArrowLeftRight,
    ArrowRight,
    Search,
    X,
    Package,
    ArrowUpRight,
    Zap,
    Building2,
    Shield
} from 'lucide-react';
import { useRequestTransferMutation, useGetPendingMovementsQuery } from '../../store/api/partMovementApiSlice';
import { useGetPartCatalogQuery, useGetBranchStockQuery } from '../../store/api/inventoryApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { cn } from '../../utils/cn';

const MovementPage = () => {
    const [selectedPartId, setSelectedPartId] = useState<number | null>(null);
    const [sourceBranchId, setSourceBranchId] = useState<string>('');
    const [destinationBranchId, setDestinationBranchId] = useState<string>('');
    const [quantity, setQuantity] = useState<number>(1);
    const [searchQuery, setSearchQuery] = useState('');

    const { data: parts, isLoading: partsLoading } = useGetPartCatalogQuery();
    const { data: branches } = useGetBranchesQuery();
    const { data: sourceStock } = useGetBranchStockQuery(parseInt(sourceBranchId), { skip: !sourceBranchId });
    const { data: pending } = useGetPendingMovementsQuery();

    const [transferPart, { isLoading: isTransferring }] = useRequestTransferMutation();

    const handleTransfer = async () => {
        if (!selectedPartId || !sourceBranchId || !destinationBranchId || quantity <= 0) return;
        try {
            await transferPart({
                partMasterId: selectedPartId,
                sourceBranchId: parseInt(sourceBranchId),
                targetBranchId: parseInt(destinationBranchId),
                quantity: quantity,
                reason: `Inter-branch stock optimization protocol.`
            }).unwrap();
            setSelectedPartId(null);
            setDestinationBranchId('');
            setQuantity(1);
        } catch (err) {
            console.error('Transfer protocol violation:', err);
        }
    };

    const selectedPart = parts?.find((p: any) => p.id === selectedPartId);
    const availableAtSource = sourceStock?.find((s: any) => s.partMasterId === selectedPartId)?.availableQuantity || 0;

    const filteredParts = parts?.filter((p: any) =>
        p.partName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.partNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getBranchName = (id: number) => {
        const branch = branches?.find((b: any) => b.id === id);
        return branch ? `${branch.name}` : `B${id}`;
    };

    const getPartName = (partId: number) => {
        const part = parts?.find((p: any) => p.id === partId);
        return part ? part.partName : `Part #${partId}`;
    };

    const getPartNumber = (partId: number) => {
        const part = parts?.find((p: any) => p.id === partId);
        return part ? part.partNumber : `PN-${partId}`;
    };

    return (
        <div className="space-y-8 animate-fade-in relative pb-12">
            {/* Action Hub */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Inter-Branch Logistics</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <ArrowLeftRight className="w-3.5 h-3.5 text-blue-600" />
                        Supply Chain Orchestration / Global Transit Hub
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Configuration Panel */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="ent-card p-6 space-y-8 bg-white/50 backdrop-blur-md border-blue-500/10 h-full flex flex-col">
                        <div className="space-y-6 flex-1">
                            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Transfer Instruction</h3>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Stock Entity</label>
                                <div className="p-4 bg-slate-100/50 rounded-xl border border-slate-200">
                                    {selectedPart ? (
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                                                    <Package className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-[13px] font-black text-slate-900">{selectedPart.partName}</p>
                                                    <p className="text-[10px] text-blue-600 font-bold uppercase">{selectedPart.partNumber}</p>
                                                </div>
                                            </div>
                                            <button onClick={() => setSelectedPartId(null)} className="p-1 hover:bg-slate-200 rounded-full transition-colors">
                                                <X className="w-4 h-4 text-slate-400" />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center py-4 border-2 border-dashed border-slate-200 rounded-lg bg-white/50">
                                            <p className="text-[11px] font-bold text-slate-400">Select master part from catalog</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Source Node</label>
                                <div className="relative">
                                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <select
                                        value={sourceBranchId}
                                        onChange={(e) => setSourceBranchId(e.target.value)}
                                        className="ent-input pl-11 h-12 bg-white appearance-none"
                                    >
                                        <option value="">Select Origin...</option>
                                        {branches?.map((b: any) => (
                                            <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                                        ))}
                                    </select>
                                </div>
                                {sourceBranchId && selectedPartId && (
                                    <p className="text-[10px] font-black text-emerald-600 uppercase mt-1 px-1">Available at source: {availableAtSource} Units</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Target Node</label>
                                <div className="relative">
                                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <select
                                        value={destinationBranchId}
                                        onChange={(e) => setDestinationBranchId(e.target.value)}
                                        className="ent-input pl-11 h-12 bg-white appearance-none"
                                    >
                                        <option value="">Select Destination...</option>
                                        {branches?.filter((b: any) => b.id.toString() !== sourceBranchId).map((b: any) => (
                                            <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Transit Quantity</label>
                                <input
                                    type="number"
                                    min="1"
                                    max={availableAtSource}
                                    value={quantity}
                                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                                    className="ent-input h-12 bg-white"
                                />
                            </div>
                        </div>

                        <div className="pt-6 border-t border-slate-100">
                            <button
                                onClick={handleTransfer}
                                disabled={!selectedPartId || !sourceBranchId || !destinationBranchId || quantity <= 0 || quantity > availableAtSource || isTransferring}
                                className="w-full btn-primary h-14 group relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="relative z-10 flex items-center justify-center gap-3">
                                    {isTransferring ? (
                                        <Zap className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                    )}
                                    <span className="text-[13px] font-black uppercase tracking-widest">Authorize Stock Transit</span>
                                </div>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Discovery & Ledger */}
                <div className="lg:col-span-8 space-y-8">
                    {/* Catalog Discovery */}
                    <div className="ent-card overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                                <Search className="w-4 h-4 text-blue-600" />
                                Part Catalog Discovery
                            </h3>
                            <div className="relative w-full max-w-xs">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Part Number or Name..."
                                    className="w-full pl-9 pr-4 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold focus:border-blue-500 focus:outline-none"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="max-h-[300px] overflow-y-auto">
                            <table className="ent-table">
                                <thead className="sticky top-0 bg-white z-10 shadow-sm shadow-slate-100">
                                    <tr>
                                        <th>Signature</th>
                                        <th>Identity</th>
                                        <th>Category</th>
                                        <th className="text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {partsLoading ? (
                                        [1, 2, 3].map(i => (
                                            <tr key={i} className="animate-pulse h-12 bg-slate-50/50" />
                                        ))
                                    ) : (
                                        filteredParts?.map((part: any) => (
                                            <tr key={part.id} className={cn(selectedPartId === part.id && "bg-blue-50/50")}>
                                                <td><span className="font-mono text-[11px] font-black text-blue-600 uppercase tracking-tighter bg-blue-50 px-2 py-0.5 rounded border border-blue-100">{part.partNumber}</span></td>
                                                <td className="text-[13px] font-bold text-slate-900">{part.partName}</td>
                                                <td className="hidden lg:table-cell text-[11px] text-slate-500 font-bold uppercase">{part.category?.name || 'Uncategorized'}</td>
                                                <td className="text-right">
                                                    <button
                                                        onClick={() => setSelectedPartId(part.id)}
                                                        className="p-1 px-3 bg-slate-100 text-[10px] font-black uppercase rounded-lg hover:bg-blue-600 hover:text-white transition-all active:scale-95"
                                                    >
                                                        Select
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pending Movements */}
                    <div className="ent-table-container">
                        <div className="px-6 py-4 border-b border-slate-100 bg-[#0f172a] text-white flex items-center justify-between">
                            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] flex items-center gap-2">
                                <Zap className="w-4 h-4 text-blue-400" />
                                Current Active Transits
                            </h3>
                            <span className="text-[10px] font-black bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded border border-blue-500/30 font-mono tracking-tighter uppercase">{pending?.length || 0} IN FLOW</span>
                        </div>
                        <div className="max-h-[340px] overflow-y-auto">
                            <table className="ent-table">
                                <thead className="sticky top-0 bg-slate-50 z-10">
                                    <tr>
                                        <th>Request</th>
                                        <th>Part Entity</th>
                                        <th>Node Transit</th>
                                        <th>Quantity</th>
                                        <th>Status</th>
                                        <th className="text-right">Integrity</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pending?.length === 0 ? (
                                        <tr><td colSpan={5} className="text-center py-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">No Active Logistics Flows</td></tr>
                                    ) : (
                                        pending?.map((entry: any) => (
                                            <tr key={entry.id}>
                                                <td className="font-mono text-[11px] font-black text-slate-500 uppercase whitespace-nowrap">MOV-{entry.id.toString().padStart(4, '0')}</td>
                                                <td>
                                                    <div className="flex flex-col">
                                                        <span className="text-[12px] font-black text-slate-900">{getPartName(entry.partMasterId)}</span>
                                                        <span className="text-[10px] font-bold text-blue-600 uppercase tabular-nums">{getPartNumber(entry.partMasterId)}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="flex items-center gap-2 whitespace-nowrap">
                                                        <span className="text-[11px] font-bold text-slate-600 uppercase" title={getBranchName(entry.sourceBranchId)}>{getBranchName(entry.sourceBranchId)}</span>
                                                        <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                                                        <span className="text-[11px] font-black text-blue-600 uppercase" title={getBranchName(entry.targetBranchId)}>{getBranchName(entry.targetBranchId)}</span>
                                                    </div>
                                                </td>
                                                <td className="text-[13px] font-black text-slate-900 whitespace-nowrap">{entry.quantity} Units</td>
                                                <td>
                                                    <span className={cn(
                                                        "px-2 py-0.5 rounded text-[10px] font-black uppercase",
                                                        entry.status === 'REQUESTED' ? "bg-amber-100 text-amber-700" :
                                                            entry.status === 'DISPATCHED' ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"
                                                    )}>
                                                        {entry.status}
                                                    </span>
                                                </td>
                                                <td className="text-right">
                                                    <Shield className="w-4 h-4 text-emerald-500 inline" />
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MovementPage;
