import { useState } from 'react';
import {
    ArrowLeftRight,
    ArrowRight,
    Search,
    X,
    History,
    Package,
    ArrowUpRight,
    Zap,
    Building2,
    Shield
} from 'lucide-react';
import { useRequestTransferMutation, useGetMovementHistoryQuery } from '../../store/api/movementApiSlice';
import { useGetAssetsQuery } from '../../store/api/assetApiSlice';
import { cn } from '../../utils/cn';

const MovementPage = () => {
    const [selectedAssetId, setSelectedAssetId] = useState<number | null>(null);
    const [destinationBranchId, setDestinationBranchId] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    const { data: assets, isLoading: assetsLoading } = useGetAssetsQuery();
    const { data: history, isLoading: historyLoading } = useGetMovementHistoryQuery(selectedAssetId as number, { skip: !selectedAssetId });
    const [transferAsset, { isLoading: isTransferring }] = useRequestTransferMutation();

    const handleTransfer = async () => {
        if (!selectedAssetId || !destinationBranchId) return;
        try {
            await transferAsset({
                assetId: selectedAssetId,
                destinationBranchId: parseInt(destinationBranchId),
                notes: `System-initiated transfer protocol execution.`
            }).unwrap();
            setSelectedAssetId(null);
            setDestinationBranchId('');
        } catch (err) {
            console.error('Transfer protocol violation:', err);
        }
    };

    const selectedAsset = assets?.find(a => a.id === selectedAssetId);

    const filteredAssets = assets?.filter(a =>
        a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.assetCode.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-fade-in relative pb-12">
            {/* Action Hub */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Inter-Node Movement</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <ArrowLeftRight className="w-3.5 h-3.5 text-blue-600" />
                        Logistics Orchestration / Node Transfer Protocol
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Configuration Panel */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="ent-card p-6 space-y-8 bg-white/50 backdrop-blur-md border-blue-500/10 h-full flex flex-col">
                        <div className="space-y-4 flex-1">
                            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Transfer Configuration</h3>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Asset Entity</label>
                                <div className="p-4 bg-slate-100/50 rounded-xl border border-slate-200">
                                    {selectedAsset ? (
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                                                    <Package className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-[13px] font-black text-slate-900">{selectedAsset.name}</p>
                                                    <p className="text-[10px] text-blue-600 font-bold uppercase">{selectedAsset.assetCode}</p>
                                                </div>
                                            </div>
                                            <button onClick={() => setSelectedAssetId(null)} className="p-1 hover:bg-slate-200 rounded-full transition-colors">
                                                <X className="w-4 h-4 text-slate-400" />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center py-4 border-2 border-dashed border-slate-200 rounded-lg bg-white/50">
                                            <p className="text-[11px] font-bold text-slate-400">Select asset from discovery node</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Destination Node</label>
                                <div className="relative">
                                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <select
                                        value={destinationBranchId}
                                        onChange={(e) => setDestinationBranchId(e.target.value)}
                                        className="ent-input pl-11 h-12 bg-white appearance-none"
                                    >
                                        <option value="">Select Target Branch...</option>
                                        <option value="1">Main Headquarters (London)</option>
                                        <option value="2">Singapore Tech Node</option>
                                        <option value="3">EU Logistics Center</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-slate-100">
                            <button
                                onClick={handleTransfer}
                                disabled={!selectedAssetId || !destinationBranchId || isTransferring}
                                className="w-full btn-primary h-14 group relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="relative z-10 flex items-center justify-center gap-3">
                                    {isTransferring ? (
                                        <Zap className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                    )}
                                    <span className="text-[13px] font-black uppercase tracking-widest">Execute Transfer Protocol</span>
                                </div>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Discovery & Ledger */}
                <div className="lg:col-span-8 space-y-8">
                    {/* Discovery Node */}
                    <div className="ent-card overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                                <Search className="w-4 h-4 text-blue-600" />
                                Asset Discovery
                            </h3>
                            <div className="relative w-full max-w-xs">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Filter by ID or Name..."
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
                                        <th>Current Node</th>
                                        <th className="text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {assetsLoading ? (
                                        [1, 2, 3].map(i => (
                                            <tr key={i} className="animate-pulse h-12 bg-slate-50/50" />
                                        ))
                                    ) : (
                                        filteredAssets?.map((asset: any) => (
                                            <tr key={asset.id} className={cn(selectedAssetId === asset.id && "bg-blue-50/50")}>
                                                <td><span className="font-mono text-[11px] font-black text-blue-600 uppercase tracking-tighter">{asset.assetCode}</span></td>
                                                <td className="text-[13px] font-bold text-slate-900">{asset.name}</td>
                                                <td className="text-[11px] text-slate-500 font-black uppercase">{asset.branchName}</td>
                                                <td className="text-right">
                                                    <button
                                                        onClick={() => setSelectedAssetId(asset.id)}
                                                        className="p-1 px-3 bg-slate-100 text-[10px] font-black uppercase rounded-lg hover:bg-blue-600 hover:text-white transition-all active:scale-95"
                                                    >
                                                        Queue
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Movement Ledger */}
                    <div className="ent-table-container">
                        <div className="px-6 py-4 border-b border-slate-100 bg-[#0f172a] text-white flex items-center justify-between">
                            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] flex items-center gap-2">
                                <History className="w-4 h-4 text-emerald-400" />
                                Historical Transit Ledger
                            </h3>
                            <span className="text-[10px] font-black bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded border border-blue-500/30 font-mono tracking-tighter uppercase">Sync Locked</span>
                        </div>
                        <div className="max-h-[340px] overflow-y-auto">
                            <table className="ent-table">
                                <thead className="sticky top-0 bg-slate-50 z-10">
                                    <tr>
                                        <th>Asset Signature</th>
                                        <th>Transit Path</th>
                                        <th>Timestamp</th>
                                        <th>Operator</th>
                                        <th className="text-right">Integrity</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {historyLoading ? (
                                        [1, 2, 3].map(i => (
                                            <tr key={i} className="animate-pulse h-12 bg-slate-50/50" />
                                        ))
                                    ) : (
                                        history?.map((entry: any) => (
                                            <tr key={entry.id}>
                                                <td className="font-mono text-[11px] font-black text-slate-500 uppercase">{entry.assetCode}</td>
                                                <td>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[12px] font-bold text-slate-900">{entry.fromBranch}</span>
                                                        <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                                                        <span className="text-[12px] font-black text-blue-600">{entry.toBranch}</span>
                                                    </div>
                                                </td>
                                                <td className="text-[12px] text-slate-500 font-medium">
                                                    {new Date(entry.transferDate).toLocaleString()}
                                                </td>
                                                <td>
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-[9px] font-black text-slate-500">SYS</div>
                                                        <span className="text-[12px] font-bold text-slate-700">Automated Process</span>
                                                    </div>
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
