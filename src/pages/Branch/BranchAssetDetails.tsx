import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
    Activity,
    ArrowLeft,
    QrCode,
    Settings,
    Shield,
    Loader2,
    Camera
} from 'lucide-react';
import {
    useGetPartByIdQuery,
    useGetInventoryHistoryQuery,
    useGetAssetUnitsQuery
} from '../../store/api/inventoryApiSlice';
import type { RootState } from '../../store';

const BranchAssetDetails = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const assetId = parseInt(id || '0');

    // Auth User
    const { user } = useSelector((state: RootState) => state.auth);
    const branchId = user?.branchId ?? 0;

    // Queries
    const { data: asset, isLoading: isPartLoading } = useGetPartByIdQuery(assetId);

    // History scoped to branch
    const { data: history, isLoading: isHistoryLoading } = useGetInventoryHistoryQuery({
        assetMasterId: assetId,
        branchId: branchId
    });

    // Asset Units scoped to the current branch via frontend filter
    // Now receiving full 'Asset' records which include protection histories
    const { data: allAssets, isLoading: isAssetsLoading } = useGetAssetUnitsQuery(assetId);
    const assets = allAssets?.filter((a: any) => a.currentLocationId === branchId && a.currentLocationType === 2);

    if (isPartLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-700">Synchronizing Asset Metadata...</div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header / Nav */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <button
                        onClick={() => navigate('/branch/stock')}
                        className="flex items-center gap-2 text-slate-800 hover:text-primary-500 transition-colors font-bold text-xs uppercase tracking-widest mb-4"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Branch Stock
                    </button>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">{asset?.assetName}</h1>
                    <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-primary-500" />
                        Branch Resource Ledger
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Specs & Images */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Identity Card */}
                    <div className="bg-[#020617] rounded-[2rem] p-10 text-white relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
                        <div className="flex items-center gap-8 relative z-10">
                            <div className="w-24 h-24 rounded-3xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-2xl overflow-hidden">
                                {asset?.imageUrl ? (
                                    <img src={asset.imageUrl} alt={asset.assetName} className="w-full h-full object-cover" />
                                ) : (
                                    <QrCode className="w-12 h-12 text-white" />
                                )}
                            </div>
                            <div>
                                <span className="text-primary-400 font-mono font-black uppercase tracking-[0.2em] text-[12px]">{asset?.assetNumber}</span>
                                <h2 className="text-3xl font-black tracking-tight mt-1">{asset?.assetName}</h2>
                                <p className="text-[11px] text-slate-700 font-bold uppercase tracking-widest mt-2">{asset?.category?.name} / Compatible: {asset?.compatibleModels}</p>
                            </div>
                        </div>
                    </div>

                    {/* Technical Specs */}
                    <section className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm text-slate-800">
                        <div className="flex items-center gap-2 mb-8">
                            <Settings className="w-4 h-4 text-primary-500" />
                            <h3 className="text-[11px] font-black uppercase tracking-[0.2em]">Technical Data</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="ent-card p-6 bg-slate-50 border-slate-100">
                                <div className="text-[10px] font-black text-slate-700 uppercase tracking-widest mb-2">Internal ID</div>
                                <p className="text-sm font-black font-mono tracking-tight">PM-{asset?.id?.toString().padStart(5, '0')}</p>
                            </div>
                            <div className="ent-card p-6 bg-slate-50 border-slate-100">
                                <div className="text-[10px] font-black text-slate-700 uppercase tracking-widest mb-2">Branch Stock</div>
                                <p className="text-sm font-black tracking-tight">{assets?.length || 0} Units</p>
                            </div>
                            <div className="ent-card p-6 bg-slate-50 border-slate-100">
                                <div className="text-[10px] font-black text-slate-700 uppercase tracking-widest mb-2">Min. Target</div>
                                <p className="text-sm font-black tracking-tight">{asset?.minimumStockLevel || 10} Units</p>
                            </div>
                        </div>
                    </section>

                    {/* Serialized Units Table */}
                    <section className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-2">
                                <Activity className="w-4 h-4 text-primary-500" />
                                <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Serialized Asset Units</h3>
                            </div>
                            <span className="text-[10px] font-black bg-slate-100 text-slate-600 px-3 py-1 rounded-full uppercase tracking-widest">
                                {assets?.length || 0} Units in Branch
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-separate border-spacing-y-2">
                                <thead>
                                    <tr className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">
                                        <th className="px-4 py-2">Serial Number</th>
                                        <th className="px-4 py-2">Warranty Details</th>
                                        <th className="px-4 py-2">Insurance Protocol</th>
                                        <th className="px-4 py-2 text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {isAssetsLoading ? (
                                        <tr>
                                            <td colSpan={4} className="py-8 text-center">
                                                <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                    <Loader2 className="w-4 h-4 animate-spin" /> Fetching Asset Ledger...
                                                </div>
                                            </td>
                                        </tr>
                                    ) : assets?.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="py-12 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No Serialized Units Found in Branch</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        assets?.map((assetUnit: any) => (
                                            <tr key={assetUnit.id} className="group hover:bg-slate-50 transition-colors">
                                                <td className="px-4 py-4 bg-slate-50/50 rounded-l-xl border-l border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-mono text-[10px] font-black text-primary-500">
                                                            {assetUnit.id.toString().padStart(3, '0')}
                                                        </div>
                                                        <div>
                                                            <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{assetUnit.serialNumber}</p>
                                                            <p className="text-[9px] font-bold text-slate-500 font-mono italic">{assetUnit.assetCode}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 bg-slate-50/50 border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                    <div className="space-y-1">
                                                        <p className="text-[10px] font-black text-slate-800 uppercase tracking-tight">Standard Warranty</p>
                                                        <p className="text-[9px] font-bold text-slate-500">
                                                            Exp: {assetUnit.warrantyEndDate ? new Date(assetUnit.warrantyEndDate).toLocaleDateString() : 'N/A'}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 bg-slate-50/50 border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                    <div className="space-y-1">
                                                        <p className="text-[10px] font-black text-slate-800 uppercase tracking-tight">Active Policy</p>
                                                        <p className="text-[9px] font-bold text-slate-500 font-mono">
                                                            {assetUnit.insurancePolicyNumber ? `#${assetUnit.insurancePolicyNumber}` : 'NOT INSURED'}
                                                        </p>
                                                        {assetUnit.insuranceEndDate && (
                                                            <p className="text-[8px] font-bold text-slate-400 uppercase">
                                                                Exp: {new Date(assetUnit.insuranceEndDate).toLocaleDateString()}
                                                            </p>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 bg-slate-50/50 border-y rounded-r-xl border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all text-right">
                                                    <span className="text-[9px] font-black bg-white border border-slate-200 px-2.5 py-1 rounded-md text-slate-700 uppercase tracking-tighter shadow-sm group-hover:border-primary-200 group-hover:text-primary-600 transition-colors">
                                                        {assetUnit.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Protection History Section */}
                    {assets?.map((assetUnit: any) => (
                        ((assetUnit.insuranceHistories?.length || 0) > 0 || (assetUnit.warrantyHistories?.length || 0) > 0) && (
                            <section key={`history-${assetUnit.id}`} className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm mt-8">
                                <div className="flex items-center gap-3 mb-8">
                                    <Shield className="w-4 h-4 text-emerald-600" />
                                    <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Protection History / {assetUnit.serialNumber}</h3>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Insurance History */}
                                    {(assetUnit.insuranceHistories?.length || 0) > 0 && (
                                        <div className="space-y-4">
                                            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-2">Insurance Archives</h4>
                                            <div className="space-y-3">
                                                {assetUnit.insuranceHistories
                                                    .slice()
                                                    .sort((a: any, b: any) => new Date(b.archivedAt).getTime() - new Date(a.archivedAt).getTime())
                                                    .map((h: any) => (
                                                        <div key={h.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                                            <div className="flex justify-between items-start mb-1">
                                                                <span className="text-[11px] font-black text-slate-900">{h.insuranceProvider}</span>
                                                                <span className="text-[9px] font-bold text-slate-500 uppercase">{new Date(h.archivedAt).toLocaleDateString()}</span>
                                                            </div>
                                                            <p className="text-[10px] font-mono text-primary-600">#{h.insurancePolicyNumber}</p>
                                                            <p className="text-[9px] text-slate-500 mt-1">
                                                                {h.insuranceStartDate ? new Date(h.insuranceStartDate).toLocaleDateString() : 'N/A'} - {h.insuranceEndDate ? new Date(h.insuranceEndDate).toLocaleDateString() : 'N/A'}
                                                            </p>
                                                        </div>
                                                    ))}
                                            </div>
                                        </div>
                                    )}
                                    {/* Warranty History */}
                                    {(assetUnit.warrantyHistories?.length || 0) > 0 && (
                                        <div className="space-y-4">
                                            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-2">Warranty Archives</h4>
                                            <div className="space-y-3">
                                                {assetUnit.warrantyHistories
                                                    .slice()
                                                    .sort((a: any, b: any) => new Date(b.archivedAt).getTime() - new Date(a.archivedAt).getTime())
                                                    .map((h: any) => (
                                                        <div key={h.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                                            <div className="flex justify-between items-start mb-1">
                                                                <span className="text-[11px] font-black text-slate-900">{h.warrantyProvider}</span>
                                                                <span className="text-[9px] font-bold text-slate-500 uppercase">{new Date(h.archivedAt).toLocaleDateString()}</span>
                                                            </div>
                                                            <p className="text-[9px] text-slate-500 mt-1">
                                                                {h.warrantyStartDate ? new Date(h.warrantyStartDate).toLocaleDateString() : 'N/A'} - {h.warrantyEndDate ? new Date(h.warrantyEndDate).toLocaleDateString() : 'N/A'}
                                                            </p>
                                                        </div>
                                                    ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Transfer Images Gallery */}
                                {(assetUnit.transferImages?.length || 0) > 0 && (
                                    <div className="mt-8 pt-8 border-t border-slate-100">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-2">
                                                <Camera className="w-4 h-4 text-slate-400" />
                                                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Arrival Condition / Transfer Photos</h4>
                                            </div>
                                            <span className="text-[9px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{assetUnit.transferImages.length} Photos</span>
                                        </div>
                                        <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                                            {assetUnit.transferImages.map((img: any) => (
                                                <div key={img.id} className="relative shrink-0 w-32 h-32 rounded-xl overflow-hidden border border-slate-200 shadow-sm group">
                                                    <img src={img.imageUrl} alt="Transfer Condition" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                                                        <span className="text-[9px] font-bold text-white uppercase truncate">{new Date(img.uploadedAt).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </section>
                        )
                    ))}
                </div>

                {/* Right Column: Transaction History */}
                <div className="space-y-8">
                    <section className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm h-full">
                        <div className="flex items-center gap-2 mb-10">
                            <Activity className="w-4 h-4 text-primary-500" />
                            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Branch History</h3>
                        </div>
                        <div className="space-y-10 relative before:absolute before:inset-y-0 before:left-3 before:w-px before:bg-slate-100">
                            {isHistoryLoading ? (
                                <div className="text-[10px] font-black uppercase text-slate-700">Loading History...</div>
                            ) : (history?.length ?? 0) > 0 ? history?.map((log: any) => (
                                <div key={log.id} className="relative flex gap-8 pl-10">
                                    <div className="absolute left-0 w-6 h-6 rounded-lg bg-white border-2 border-slate-200 flex items-center justify-center z-10 transition-transform group-hover:scale-110">
                                        <div className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[13px] font-black text-slate-900 uppercase tracking-tight">{log.type}</span>
                                            <span className="text-[10px] font-black text-slate-700 tabular-nums uppercase">{new Date(log.transactionDate).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-[12px] text-slate-800 font-bold mt-1 leading-snug">{log.remarks}</p>
                                        <p className="text-[11px] text-primary-500 font-black mt-2 uppercase tracking-wider bg-primary-50 px-2 py-0.5 rounded-md inline-block">Qty Delta: {log.deltaQuantity > 0 ? '+' : ''}{log.deltaQuantity}</p>
                                    </div>
                                </div>
                            )) : (
                                <div className="py-12 text-center text-slate-700 font-bold text-[11px] uppercase tracking-widest bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                    No Transaction History Indexed
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default BranchAssetDetails;
