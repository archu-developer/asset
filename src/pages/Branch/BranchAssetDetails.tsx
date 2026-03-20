import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getImageUrl } from '../../utils/imageUrl';
import { useSelector } from 'react-redux';
import {
    Activity,
    ArrowLeft,
    QrCode,
    Settings,
    Shield,
    Loader2,
    Camera,
    Plus,
    X,
    ChevronDown
} from 'lucide-react';
import {
    useGetPartByIdQuery,
    useGetInventoryHistoryQuery,
    useGetAssetUnitsQuery,
    useGetAssetUnitImagesQuery
} from '../../store/api/inventoryApiSlice';
import { useCreateInsuranceExtensionMutation } from '../../store/api/insuranceExtensionApiSlice';
import type { RootState } from '../../store';

const BranchAssetDetails = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const assetId = parseInt(id || '0');

    const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
    const [extModal, setExtModal] = useState<{ open: boolean; assetUnitId: number; serialNumber: string; currentEndDate: string | null }>({
        open: false, assetUnitId: 0, serialNumber: '', currentEndDate: null
    });
    const [extForm, setExtForm] = useState({ requestedNewEndDate: '', newPolicyNumber: '', insuranceProvider: '', notes: '' });
    const [createExtension, { isLoading: isCreating }] = useCreateInsuranceExtensionMutation();

    const { user } = useSelector((state: RootState) => state.auth);
    const branchId = user?.branchId ?? 0;

    const { data: asset, isLoading: isPartLoading } = useGetPartByIdQuery(assetId);

    const { data: history, isLoading: isHistoryLoading } = useGetInventoryHistoryQuery({
        assetMasterId: assetId,
        branchId: branchId
    });

    // All Asset records — used only for insurance provider + history lookup by serialNumber
    const { data: allAssets } = useGetAssetUnitsQuery(assetId);

    // AssetUnit records (lifecycle) with transfer images — branch-filtered by backend
    const { data: branchUnits, isLoading: isUnitsLoading } = useGetAssetUnitImagesQuery(
        { assetMasterId: assetId, branchId },
        { skip: !branchId }
    );

    // Map serialNumber → Asset record for provider/history lookup
    const assetBySerial: Record<string, any> = {};
    allAssets?.forEach((a: any) => { if (a.serialNumber) assetBySerial[a.serialNumber] = a; });

    const handleSubmitExtension = async () => {
        if (!extForm.requestedNewEndDate) return;
        try {
            await createExtension({
                assetUnitId: extModal.assetUnitId,
                requestedNewEndDate: extForm.requestedNewEndDate,
                newPolicyNumber: extForm.newPolicyNumber || undefined,
                insuranceProvider: extForm.insuranceProvider || undefined,
                notes: extForm.notes || undefined,
            }).unwrap();
            setExtModal({ open: false, assetUnitId: 0, serialNumber: '', currentEndDate: null });
            setExtForm({ requestedNewEndDate: '', newPolicyNumber: '', insuranceProvider: '', notes: '' });
            navigate('/branch/insurance-extensions');
        } catch {
            alert('Failed to submit request.');
        }
    };

    if (isPartLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-700">Synchronizing Asset Metadata...</div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <button onClick={() => navigate('/branch/stock')}
                        className="flex items-center gap-2 text-slate-800 hover:text-primary-500 transition-colors font-bold text-xs uppercase tracking-widest mb-4">
                        <ArrowLeft className="w-4 h-4" /> Back to Branch Stock
                    </button>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">{asset?.assetName}</h1>
                    <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-primary-500" /> Branch Resource Ledger
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Identity Card */}
                    <div className="bg-[#020617] rounded-[2rem] p-10 text-white relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
                        <div className="flex items-center gap-8 relative z-10">
                            <div className="w-24 h-24 rounded-3xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-2xl overflow-hidden">
                                {asset?.imageUrl ? (
                                    <img src={getImageUrl(asset.imageUrl)} alt={asset.assetName} className="w-full h-full object-cover" />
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
                                <p className="text-sm font-black tracking-tight">{branchUnits?.length || 0} Units</p>
                            </div>
                            <div className="ent-card p-6 bg-slate-50 border-slate-100">
                                <div className="text-[10px] font-black text-slate-700 uppercase tracking-widest mb-2">Min. Target</div>
                                <p className="text-sm font-black tracking-tight">{asset?.minimumStockLevel || 10} Units</p>
                            </div>
                        </div>
                    </section>

                    {/* Serialized Units Table — driven by branchUnits (AssetUnit, branch-filtered) */}
                    <section className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-2">
                                <Activity className="w-4 h-4 text-primary-500" />
                                <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Serialized Asset Units</h3>
                            </div>
                            <span className="text-[10px] font-black bg-slate-100 text-slate-600 px-3 py-1 rounded-full uppercase tracking-widest">
                                {branchUnits?.length || 0} Units in Branch
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-separate border-spacing-y-2">
                                <thead>
                                    <tr className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">
                                        <th className="px-4 py-2">Serial Number</th>
                                        <th className="px-4 py-2">Warranty</th>
                                        <th className="px-4 py-2">Insurance</th>
                                        <th className="px-4 py-2 text-right">Status</th>
                                        <th className="px-4 py-2"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {isUnitsLoading ? (
                                        <tr>
                                            <td colSpan={4} className="py-8 text-center">
                                                <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                    <Loader2 className="w-4 h-4 animate-spin" /> Loading...
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (branchUnits?.length ?? 0) === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="py-12 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No Serialized Units Found in Branch</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        branchUnits?.map((unit: any) => {
                                            const matchedAsset = assetBySerial[unit.serialNumber];
                                            const isSelected = selectedUnitId === unit.id;
                                            return (
                                                <tr key={unit.id}
                                                    onClick={() => setSelectedUnitId(isSelected ? null : unit.id)}
                                                    className={`group cursor-pointer transition-colors ${isSelected ? 'bg-primary-50/50' : 'hover:bg-slate-50'}`}>
                                                    <td className="px-4 py-4 bg-slate-50/50 rounded-l-xl border-l border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-mono text-[10px] font-black text-primary-500">
                                                                {unit.id.toString().padStart(3, '0')}
                                                            </div>
                                                            <div>
                                                                <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{unit.serialNumber}</p>
                                                                <p className="text-[9px] font-bold text-slate-500 font-mono italic">{matchedAsset?.assetCode}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 bg-slate-50/50 border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                        <p className="text-[10px] font-black text-slate-800 uppercase tracking-tight">
                                                            {unit.warrantyEndDate
                                                                ? (new Date(unit.warrantyEndDate) >= new Date() ? 'In Warranty' : 'Expired')
                                                                : 'No Warranty'}
                                                        </p>
                                                        <p className="text-[9px] font-bold text-slate-500">
                                                            {unit.warrantyEndDate ? `Exp: ${new Date(unit.warrantyEndDate).toLocaleDateString()}` : '—'}
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-4 bg-slate-50/50 border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                        <p className="text-[10px] font-black text-slate-800 uppercase tracking-tight">
                                                            {unit.insurancePolicyNumber
                                                                ? (unit.insuranceEndDate && new Date(unit.insuranceEndDate) >= new Date() ? 'Active' : 'Expired')
                                                                : 'Not Insured'}
                                                        </p>
                                                        <p className="text-[9px] font-bold text-slate-500 font-mono">
                                                            {unit.insurancePolicyNumber ? `#${unit.insurancePolicyNumber}` : '—'}
                                                        </p>
                                                        {unit.insuranceEndDate && (
                                                            <p className="text-[8px] font-bold text-slate-400">Exp: {new Date(unit.insuranceEndDate).toLocaleDateString()}</p>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 bg-slate-50/50 border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all text-right">
                                                        <span className="text-[9px] font-black bg-white border border-slate-200 px-2.5 py-1 rounded-md text-slate-700 uppercase tracking-tighter shadow-sm">
                                                            {unit.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-4 bg-slate-50/50 rounded-r-xl border-r border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all text-center">
                                                        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform mx-auto ${isSelected ? 'rotate-180 text-primary-500' : ''}`} />
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Prompt to select a unit */}
                    {!selectedUnitId && (branchUnits?.length ?? 0) > 0 && (
                        <div className="flex items-center gap-3 px-6 py-4 bg-blue-50 border border-blue-100 rounded-2xl text-[11px] font-bold text-blue-700">
                            <Shield className="w-4 h-4 text-blue-500 shrink-0" />
                            Click on a unit row above to view its insurance &amp; warranty protection details.
                        </div>
                    )}

                    {/* Per-Unit Protection Details + Transfer Images — shown for selected unit only */}
                    {branchUnits?.map((unit: any) => {
                        if (selectedUnitId !== unit.id) return null;

                        const today = new Date();
                        const insExpiry = unit.insuranceEndDate ? new Date(unit.insuranceEndDate) : null;
                        const warExpiry = unit.warrantyEndDate ? new Date(unit.warrantyEndDate) : null;
                        const insActive = insExpiry && insExpiry >= today;
                        const warActive = warExpiry && warExpiry >= today;
                        const unitImages: any[] = unit.transferImages || [];

                        // Provider info comes from per-unit data; fallback to matched Asset record
                        const matchedAsset = assetBySerial[unit.serialNumber];
                        const insuranceProvider = unit.insuranceProvider || matchedAsset?.insuranceProvider;
                        const warrantyProvider = unit.warrantyProvider || matchedAsset?.warrantyProvider;
                        const insuranceHistories: any[] = matchedAsset?.insuranceHistories || [];
                        const warrantyHistories: any[] = matchedAsset?.warrantyHistories || [];

                        return (
                            <section key={`detail-${unit.id}`} className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm">
                                <div className="flex items-center justify-between gap-3 mb-8">
                                    <div className="flex items-center gap-3">
                                        <Shield className="w-4 h-4 text-emerald-600" />
                                        <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Protection Details / {unit.serialNumber}</h3>
                                    </div>
                                    <button
                                        onClick={() => setExtModal({ open: true, assetUnitId: unit.id, serialNumber: unit.serialNumber, currentEndDate: unit.insuranceEndDate ?? null })}
                                        className="flex items-center gap-1.5 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-colors">
                                        <Plus className="w-3 h-3" /> Request Insurance Extension
                                    </button>
                                </div>

                                {/* Insurance + Warranty Cards */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                    <div className={`rounded-2xl p-6 border ${insActive ? 'bg-emerald-50/40 border-emerald-200' : unit.insurancePolicyNumber ? 'bg-red-50/40 border-red-200' : 'bg-slate-50 border-slate-100'}`}>
                                        <div className="flex items-center justify-between mb-3">
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Insurance Policy</p>
                                            {unit.insurancePolicyNumber ? (
                                                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${insActive ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                                                    {insActive ? 'ACTIVE' : 'EXPIRED'}
                                                </span>
                                            ) : (
                                                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-slate-200 text-slate-500">NOT INSURED</span>
                                            )}
                                        </div>
                                        {unit.insurancePolicyNumber ? (
                                            <div className="space-y-1.5">
                                                {insuranceProvider && <p className="text-[12px] font-black text-slate-900">{insuranceProvider}</p>}
                                                <p className="text-[11px] font-mono text-primary-600 font-bold">#{unit.insurancePolicyNumber}</p>
                                                <div className="flex gap-3 text-[10px] text-slate-500 font-bold mt-1">
                                                    <span>From: {unit.insuranceStartDate ? new Date(unit.insuranceStartDate).toLocaleDateString() : 'N/A'}</span>
                                                    <span>→</span>
                                                    <span className={insActive ? 'text-emerald-700' : 'text-red-600 font-black'}>
                                                        {unit.insuranceEndDate ? new Date(unit.insuranceEndDate).toLocaleDateString() : 'N/A'}
                                                    </span>
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="text-[11px] text-slate-400 font-bold mt-2">No insurance policy recorded</p>
                                        )}
                                    </div>

                                    <div className={`rounded-2xl p-6 border ${warActive ? 'bg-blue-50/40 border-blue-200' : unit.warrantyEndDate ? 'bg-orange-50/40 border-orange-200' : 'bg-slate-50 border-slate-100'}`}>
                                        <div className="flex items-center justify-between mb-3">
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Warranty</p>
                                            {unit.warrantyEndDate ? (
                                                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${warActive ? 'bg-blue-500 text-white' : 'bg-orange-500 text-white'}`}>
                                                    {warActive ? 'IN WARRANTY' : 'EXPIRED'}
                                                </span>
                                            ) : (
                                                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-slate-200 text-slate-500">NO WARRANTY</span>
                                            )}
                                        </div>
                                        {unit.warrantyEndDate ? (
                                            <div className="space-y-1.5">
                                                {warrantyProvider && <p className="text-[12px] font-black text-slate-900">{warrantyProvider}</p>}
                                                <div className="flex gap-3 text-[10px] text-slate-500 font-bold mt-1">
                                                    <span>From: {unit.warrantyStartDate ? new Date(unit.warrantyStartDate).toLocaleDateString() : 'N/A'}</span>
                                                    <span>→</span>
                                                    <span className={warActive ? 'text-blue-700' : 'text-orange-600 font-black'}>
                                                        {new Date(unit.warrantyEndDate).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="text-[11px] text-slate-400 font-bold mt-2">No warranty recorded</p>
                                        )}
                                    </div>
                                </div>

                                {/* Transfer Condition Images */}
                                {unitImages.length > 0 && (
                                    <div className="mb-8 pt-6 border-t border-slate-100">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-2">
                                                <Camera className="w-4 h-4 text-slate-400" />
                                                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Arrival Condition / Transfer Photos</h4>
                                            </div>
                                            <span className="text-[9px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{unitImages.length} Photos</span>
                                        </div>
                                        <div className="flex gap-4 overflow-x-auto pb-2">
                                            {unitImages.map((img: any) => (
                                                <a key={img.id} href={getImageUrl(img.imageUrl)} target="_blank" rel="noreferrer"
                                                    className="relative shrink-0 w-32 h-32 rounded-xl overflow-hidden border border-slate-200 shadow-sm group block">
                                                    <img src={getImageUrl(img.imageUrl)} alt="Transfer Condition" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                                                        <span className="text-[9px] font-bold text-white uppercase truncate">{new Date(img.uploadedAt).toLocaleDateString()}</span>
                                                    </div>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Policy Archives */}
                                {(insuranceHistories.length > 0 || warrantyHistories.length > 0) && (
                                    <div className="pt-6 border-t border-slate-100">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            {insuranceHistories.length > 0 && (
                                                <div className="space-y-4">
                                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-2">Insurance Archives</h4>
                                                    <div className="space-y-3">
                                                        {insuranceHistories
                                                            .slice()
                                                            .sort((a: any, b: any) => new Date(b.archivedAt).getTime() - new Date(a.archivedAt).getTime())
                                                            .map((h: any) => (
                                                                <div key={h.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                                                    <div className="flex justify-between items-start mb-1">
                                                                        <span className="text-[11px] font-black text-slate-900">{h.insuranceProvider}</span>
                                                                        <span className="text-[9px] font-bold text-slate-500">{new Date(h.archivedAt).toLocaleDateString()}</span>
                                                                    </div>
                                                                    <p className="text-[10px] font-mono text-primary-600">#{h.insurancePolicyNumber}</p>
                                                                    <p className="text-[9px] text-slate-500 mt-1">
                                                                        {h.insuranceStartDate ? new Date(h.insuranceStartDate).toLocaleDateString() : 'N/A'} – {h.insuranceEndDate ? new Date(h.insuranceEndDate).toLocaleDateString() : 'N/A'}
                                                                    </p>
                                                                </div>
                                                            ))}
                                                    </div>
                                                </div>
                                            )}
                                            {warrantyHistories.length > 0 && (
                                                <div className="space-y-4">
                                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-2">Warranty Archives</h4>
                                                    <div className="space-y-3">
                                                        {warrantyHistories
                                                            .slice()
                                                            .sort((a: any, b: any) => new Date(b.archivedAt).getTime() - new Date(a.archivedAt).getTime())
                                                            .map((h: any) => (
                                                                <div key={h.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                                                    <div className="flex justify-between items-start mb-1">
                                                                        <span className="text-[11px] font-black text-slate-900">{h.warrantyProvider}</span>
                                                                        <span className="text-[9px] font-bold text-slate-500">{new Date(h.archivedAt).toLocaleDateString()}</span>
                                                                    </div>
                                                                    <p className="text-[9px] text-slate-500 mt-1">
                                                                        {h.warrantyStartDate ? new Date(h.warrantyStartDate).toLocaleDateString() : 'N/A'} – {h.warrantyEndDate ? new Date(h.warrantyEndDate).toLocaleDateString() : 'N/A'}
                                                                    </p>
                                                                </div>
                                                            ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </section>
                        );
                    })}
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
                                    <div className="absolute left-0 w-6 h-6 rounded-lg bg-white border-2 border-slate-200 flex items-center justify-center z-10">
                                        <div className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[13px] font-black text-slate-900 uppercase tracking-tight">{log.type}</span>
                                            <span className="text-[10px] font-black text-slate-700 tabular-nums uppercase">{new Date(log.transactionDate).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-[12px] text-slate-800 font-bold mt-1 leading-snug">{log.remarks}</p>
                                        <p className="text-[11px] text-primary-500 font-black mt-2 uppercase tracking-wider bg-primary-50 px-2 py-0.5 rounded-md inline-block">
                                            Qty Delta: {log.deltaQuantity > 0 ? '+' : ''}{log.deltaQuantity}
                                        </p>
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

            {/* Insurance Extension Modal */}
            {extModal.open && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[2rem] p-8 w-full max-w-lg shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <Shield className="w-5 h-5 text-primary-500" />
                                <h2 className="text-[13px] font-black text-slate-900 uppercase tracking-tight">Request Insurance Extension</h2>
                            </div>
                            <button onClick={() => setExtModal({ open: false, assetUnitId: 0, serialNumber: '', currentEndDate: null })}
                                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
                                <X className="w-4 h-4 text-slate-600" />
                            </button>
                        </div>
                        <div className="space-y-1 mb-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset Unit</p>
                            <p className="text-[12px] font-black text-slate-900 font-mono">{extModal.serialNumber}</p>
                            {extModal.currentEndDate && (
                                <p className="text-[11px] text-slate-500 font-bold">Current expiry: {new Date(extModal.currentEndDate).toLocaleDateString()}</p>
                            )}
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">New Insurance End Date *</label>
                                <input type="date" value={extForm.requestedNewEndDate}
                                    onChange={e => setExtForm(f => ({ ...f, requestedNewEndDate: e.target.value }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Insurance Provider</label>
                                    <input type="text" placeholder="e.g. LIC, HDFC..." value={extForm.insuranceProvider}
                                        onChange={e => setExtForm(f => ({ ...f, insuranceProvider: e.target.value }))}
                                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">New Policy Number</label>
                                    <input type="text" placeholder="Policy #..." value={extForm.newPolicyNumber}
                                        onChange={e => setExtForm(f => ({ ...f, newPolicyNumber: e.target.value }))}
                                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Notes</label>
                                <textarea rows={2} placeholder="Any additional notes..." value={extForm.notes}
                                    onChange={e => setExtForm(f => ({ ...f, notes: e.target.value }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-[12px] font-bold text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-primary-300" />
                            </div>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button onClick={handleSubmitExtension} disabled={isCreating || !extForm.requestedNewEndDate}
                                className="flex-1 py-3 bg-primary-500 hover:bg-primary-600 text-white text-[11px] font-black uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50">
                                {isCreating ? 'Submitting...' : 'Submit Request'}
                            </button>
                            <button onClick={() => setExtModal({ open: false, assetUnitId: 0, serialNumber: '', currentEndDate: null })}
                                className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-black uppercase tracking-widest rounded-xl transition-colors">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BranchAssetDetails;
