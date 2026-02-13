import { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    ArrowRightLeft,
    Building2,
    Search,
    ChevronRight,
    ArrowLeft,
    CheckCircle2,
    AlertCircle,
    Truck,
    Info,
    Loader2,
    QrCode
} from 'lucide-react';
import { useTransferAssetsMutation } from '../../store/api/inventoryApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { cn } from '../../utils/cn';

const TransferAssetsPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const selectedAssets = location.state?.selectedAssets || [];

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);
    const [remarks, setRemarks] = useState('');
    const [error, setError] = useState('');

    const { data: branches, isLoading: isLoadingBranches } = useGetBranchesQuery();
    const [transferAssets, { isLoading: isTransferring }] = useTransferAssetsMutation();

    const filteredBranches = useMemo(() => {
        if (!branches) return [];
        return branches.filter(b =>
            b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b.code.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [branches, searchTerm]);

    const handleTransfer = async () => {
        if (!selectedBranchId) {
            setError('Please select a destination branch.');
            return;
        }

        try {
            await transferAssets({
                assetIds: selectedAssets.map((a: any) => a.id),
                toLocationType: 2, // Branch
                toLocationId: selectedBranchId,
                remarks: remarks || 'Stock Transfer'
            }).unwrap();

            navigate('/inventory/assets', {
                state: { message: `Successfully transferred ${selectedAssets.length} units.` }
            });
        } catch (err: any) {
            setError(err.data?.message || err.message || 'Transfer failed');
        }
    };

    if (selectedAssets.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-6">
                <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-300">
                    <Truck className="w-8 h-8" />
                </div>
                <div className="text-center space-y-2">
                    <h2 className="text-xl font-black text-slate-900">No Assets Selected</h2>
                    <p className="text-sm text-slate-500 font-medium">Please select units from the registry to initiate a transfer.</p>
                </div>
                <button onClick={() => navigate('/inventory/assets')} className="btn-secondary h-11 px-8">
                    Return to Registry
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-[1000px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors"
                    >
                        <ArrowLeft className="w-3 h-3" />
                        Cancel Transfer
                    </button>
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-4">
                            Logistics Transfer
                            <ArrowRightLeft className="w-8 h-8 text-blue-600" />
                        </h1>
                        <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-blue-500" />
                            Branch-to-Branch Stock Movement
                        </p>
                    </div>
                </div>

                <div className="bg-white border-2 border-slate-100 rounded-2xl px-6 py-3 flex items-center gap-4 shadow-sm">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                        <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-sm font-black text-slate-900">{selectedAssets.length} Units</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Ready for movement</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Left: Selection Summary */}
                <div className="space-y-6">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 flex items-center gap-2 px-2">
                        <Info className="w-4 h-4 text-blue-600" />
                        Items for Dispatch
                    </h3>
                    <div className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm">
                        <div className="p-4 bg-slate-50 border-b border-slate-100 grid grid-cols-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                            <span>Asset / Identity</span>
                            <span className="text-right">Part / Type</span>
                        </div>
                        <div className="max-h-[400px] overflow-y-auto divide-y divide-slate-50 custom-scrollbar">
                            {selectedAssets.map((asset: any) => (
                                <div key={asset.id} className="p-4 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[11px] font-black text-blue-600 font-mono italic underline">{asset.assetCode}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                                            <QrCode className="w-3 h-3" />
                                            SN: {asset.serialNumber}
                                        </div>
                                    </div>
                                    <div className="text-right space-y-1">
                                        <p className="text-[11px] font-black text-slate-900 uppercase leading-none">{asset.partMaster?.partName}</p>
                                        <p className="text-[9px] text-slate-400 font-bold tracking-tight">{asset.partMaster?.partNumber}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-6 bg-blue-50/30 border-t border-blue-50">
                            <div className="flex items-center gap-3 text-blue-700">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <p className="text-[10px] font-bold leading-relaxed uppercase tracking-tight">
                                    Finalize your selection before dispatch. These items will be marked as 'Transferred' and moved to the target warehouse.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Destination Configuration */}
                <div className="space-y-8">
                    <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 blur-[80px] rounded-full -mr-16 -mt-16" />
                        <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 blur-[80px] rounded-full -ml-16 -mb-16" />

                        <div className="relative space-y-8">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400">Target Destination</label>
                                    <div className="relative">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                        <input
                                            type="text"
                                            placeholder="Search branches..."
                                            className="w-full bg-slate-800/50 border-2 border-slate-700/50 rounded-2xl h-14 pl-12 pr-4 text-sm font-bold placeholder:text-slate-600 focus:border-blue-500/50 focus:bg-slate-800 transition-all outline-none"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="max-h-[200px] overflow-y-auto grid grid-cols-1 gap-2 pr-2 custom-scrollbar-dark">
                                        {isLoadingBranches ? (
                                            <div className="py-4 text-center text-slate-500 animate-pulse text-[10px] font-black uppercase tracking-widest">Loading Branches...</div>
                                        ) : filteredBranches.length === 0 ? (
                                            <div className="py-4 text-center text-slate-600 text-[10px] font-black uppercase tracking-widest">No Branches Found</div>
                                        ) : (
                                            filteredBranches.map(branch => (
                                                <button
                                                    key={branch.id}
                                                    onClick={() => {
                                                        setSelectedBranchId(branch.id);
                                                        setSearchTerm(branch.name);
                                                    }}
                                                    className={cn(
                                                        "w-full px-5 py-4 rounded-2xl border-2 transition-all flex items-center justify-between group",
                                                        selectedBranchId === branch.id
                                                            ? "bg-blue-600 border-blue-600 text-white"
                                                            : "bg-slate-800/30 border-slate-700/30 text-slate-400 hover:border-slate-600 hover:bg-slate-800/50"
                                                    )}
                                                >
                                                    <div className="flex items-center gap-3 text-left">
                                                        <Building2 className={cn("w-5 h-5", selectedBranchId === branch.id ? "text-white" : "text-slate-500 group-hover:text-blue-400")} />
                                                        <div>
                                                            <p className="font-black uppercase tracking-tight text-[13px]">{branch.name}</p>
                                                            <p className={cn("text-[9px] font-bold tracking-widest mt-0.5", selectedBranchId === branch.id ? "text-blue-100" : "text-slate-500 uppercase")}>{branch.code} • {branch.location}</p>
                                                        </div>
                                                    </div>
                                                    <ChevronRight className={cn("w-4 h-4", selectedBranchId === branch.id ? "text-white/50" : "text-slate-700")} />
                                                </button>
                                            ))
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400">Remarks / Purpose</label>
                                    <textarea
                                        placeholder="Add movement notes..."
                                        className="w-full bg-slate-800/50 border-2 border-slate-700/50 rounded-2xl p-4 text-sm font-bold min-h-[100px] placeholder:text-slate-600 focus:border-blue-500/50 focus:bg-slate-800 transition-all outline-none resize-none"
                                        value={remarks}
                                        onChange={(e) => setRemarks(e.target.value)}
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500 text-[11px] font-bold">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    {error}
                                </div>
                            )}

                            <button
                                onClick={handleTransfer}
                                disabled={isTransferring || !selectedBranchId}
                                className={cn(
                                    "w-full h-16 rounded-[1.5rem] font-black uppercase tracking-[0.2em] italic transition-all flex items-center justify-center gap-3 shadow-xl",
                                    isTransferring || !selectedBranchId
                                        ? "bg-slate-800 text-slate-600 cursor-not-allowed border-2 border-slate-700/50 shadow-none"
                                        : "bg-blue-600 text-white hover:bg-blue-500 hover:-translate-y-1 shadow-blue-500/20 active:translate-y-0"
                                )}
                            >
                                {isTransferring ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Authorizing Transfer
                                    </>
                                ) : (
                                    <>
                                        Initiate Movement
                                        <ChevronRight className="w-5 h-5" />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    <div className="px-10 space-y-4">
                        <div className="flex items-center gap-3 text-slate-400">
                            <Truck className="w-4 h-4" />
                            <p className="text-[10px] font-bold uppercase tracking-widest italic">Standard logistics procedures apply</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TransferAssetsPage;
