import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Package, Loader2, Search, Check, ShoppingCart } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import {
    useGetVendorQuery,
    useGetVendorAssetsQuery,
    useAddVendorAssetMutation,
    useRemoveVendorAssetMutation,
} from '../../store/api/vendorApiSlice';
import { useGetPartCatalogQuery, useCreateAssetMasterMutation } from '../../store/api/inventoryApiSlice';

const ASSET_CATEGORIES = [
    'Electronics', 'Electricals', 'IT Equipment', 'Furniture', 'Steel & Metals',
    'Papers & Stationery', 'Office Supplies', 'Vehicles', 'Accessories', 'Maintenance', 'Other',
];

const VendorAssets = () => {
    const { id } = useParams<{ id: string }>();
    const vendorId = Number(id);
    const navigate = useNavigate();
    const { addToast } = useToast();

    const { data: vendor } = useGetVendorQuery(vendorId);
    const { data: vendorAssets, isLoading } = useGetVendorAssetsQuery(vendorId);
    const [addVendorAsset, { isLoading: isAdding }] = useAddVendorAssetMutation();
    const [removeVendorAsset] = useRemoveVendorAssetMutation();
    const { data: allAssets, isLoading: isLoadingCatalog } = useGetPartCatalogQuery();
    const [createAssetMaster, { isLoading: isCreatingAsset }] = useCreateAssetMasterMutation();

    const [showAdd, setShowAdd] = useState(false);
    // mode: 'new' = create a new asset type, 'existing' = pick from catalog
    const [mode, setMode] = useState<'new' | 'existing'>('new');

    // "pick existing" state
    const [pickId, setPickId] = useState('');
    const [search, setSearch] = useState('');

    // "create new asset" state
    const [newAsset, setNewAsset] = useState({ assetName: '', assetNumber: '', categoryName: '', unitPrice: '', notes: '' });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const linkedIds = new Set((vendorAssets || []).map((va: any) => va.assetMasterId));
    const availableAssets = (allAssets || []).filter((a: any) => !linkedIds.has(a.id));
    const filteredAssets = availableAssets.filter((a: any) =>
        !search ||
        a.assetName?.toLowerCase().includes(search.toLowerCase()) ||
        a.assetNumber?.toLowerCase().includes(search.toLowerCase())
    );

    const resetForm = () => {
        setPickId('');
        setSearch('');
        setNewAsset({ assetName: '', assetNumber: '', categoryName: '', unitPrice: '', notes: '' });
        setErrors({});
        setShowAdd(false);
    };

    // Create new asset type then link to vendor
    const handleCreateAndAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        const errs: Record<string, string> = {};
        if (!newAsset.assetName.trim()) errs.assetName = 'Asset name is required';
        if (!newAsset.categoryName) errs.categoryName = 'Category is required';
        setErrors(errs);
        if (Object.keys(errs).length > 0) return;

        try {
            const created: any = await createAssetMaster({
                assetName: newAsset.assetName.trim(),
                assetNumber: newAsset.assetNumber.trim(),
                categoryName: newAsset.categoryName,
                description: '',
                compatibleModels: '',
            }).unwrap();

            await addVendorAsset({
                vendorId,
                assetMasterId: created.id,
                unitPrice: newAsset.unitPrice ? Number(newAsset.unitPrice) : undefined,
                notes: newAsset.notes || undefined,
            }).unwrap();

            addToast(`"${newAsset.assetName}" created and added to vendor`, 'success');
            resetForm();
        } catch (err: any) {
            addToast(err?.data?.message || err?.data?.title || 'Failed to create asset', 'error');
        }
    };

    // Link an existing catalog asset to vendor
    const handleLinkExisting = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!pickId) { setErrors({ pickId: 'Select an asset' }); return; }
        try {
            await addVendorAsset({ vendorId, assetMasterId: Number(pickId) }).unwrap();
            addToast('Asset linked to vendor', 'success');
            resetForm();
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to link asset', 'error');
        }
    };

    const handleRemove = async (assetMasterId: number, assetName: string) => {
        if (!window.confirm(`Remove "${assetName}" from this vendor?`)) return;
        try {
            await removeVendorAsset({ vendorId, assetMasterId }).unwrap();
            addToast('Asset removed', 'success');
        } catch {
            addToast('Failed to remove asset', 'error');
        }
    };

    const isSaving = isAdding || isCreatingAsset;

    return (
        <div className="max-w-3xl mx-auto space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/vendors')}
                    className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Vendor Assets</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">
                        {vendor?.vendorName || '...'}{vendor?.vendorCategory ? ` · ${vendor.vendorCategory}` : ''}
                    </p>
                </div>
                <div className="ml-auto flex gap-2">
                    <button
                        onClick={() => navigate('/procurement/asset/create')}
                        className="flex items-center gap-2 px-4 h-10 border border-slate-200 text-slate-700 text-xs font-black uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all"
                    >
                        <ShoppingCart className="w-3.5 h-3.5" /> Procure
                    </button>
                    <button
                        onClick={() => { setShowAdd(v => !v); setMode('new'); }}
                        className="flex items-center gap-2 px-5 h-10 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-lg shadow-slate-900/10"
                    >
                        <Plus className="w-4 h-4" /> Add Asset
                    </button>
                </div>
            </div>

            {/* Flow hint */}
            {vendorAssets && vendorAssets.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 flex items-center gap-3 text-xs text-blue-700">
                    <div className="flex items-center gap-2 font-bold">
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">1</span> Vendor
                        <span className="text-blue-400">→</span>
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">2</span> Assets
                        <span className="text-blue-400">→</span>
                        <button onClick={() => navigate('/procurement/asset/create')} className="underline font-black">
                            3 · Procurement
                        </button>
                    </div>
                    <span className="text-blue-500 hidden sm:inline">— Click Procure to buy from this vendor.</span>
                </div>
            )}

            {/* Add Asset Panel */}
            {showAdd && (
                <div className="ent-card bg-white p-5 space-y-4">
                    {/* Mode tabs */}
                    <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
                        <button
                            type="button"
                            onClick={() => { setMode('new'); setErrors({}); }}
                            className={`flex-1 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${mode === 'new' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            + Create New Asset
                        </button>
                        <button
                            type="button"
                            onClick={() => { setMode('existing'); setErrors({}); }}
                            className={`flex-1 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${mode === 'existing' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            Pick Existing
                        </button>
                    </div>

                    {/* CREATE NEW ASSET */}
                    {mode === 'new' && (
                        <form onSubmit={handleCreateAndAdd} className="space-y-4">
                            <p className="text-[11px] text-slate-500">Define a new asset type and it will be added to the inventory catalog and linked to this vendor.</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Asset Name *</label>
                                    <input
                                        type="text"
                                        value={newAsset.assetName}
                                        onChange={e => setNewAsset({ ...newAsset, assetName: e.target.value })}
                                        className="ent-input w-full"
                                        placeholder="e.g. Dell Laptop, Office Chair"
                                        autoFocus
                                    />
                                    {errors.assetName && <p className="text-xs text-red-500">{errors.assetName}</p>}
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Asset Number / SKU</label>
                                    <input
                                        type="text"
                                        value={newAsset.assetNumber}
                                        onChange={e => setNewAsset({ ...newAsset, assetNumber: e.target.value })}
                                        className="ent-input w-full font-mono"
                                        placeholder="e.g. LAP-001"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Category *</label>
                                    <select
                                        value={newAsset.categoryName}
                                        onChange={e => setNewAsset({ ...newAsset, categoryName: e.target.value })}
                                        className="ent-input w-full"
                                    >
                                        <option value="">Select category</option>
                                        {ASSET_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                    {errors.categoryName && <p className="text-xs text-red-500">{errors.categoryName}</p>}
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Unit Price (₹)</label>
                                    <input
                                        type="number"
                                        value={newAsset.unitPrice}
                                        onChange={e => setNewAsset({ ...newAsset, unitPrice: e.target.value })}
                                        className="ent-input w-full"
                                        placeholder="0"
                                        min="0"
                                    />
                                </div>
                                <div className="md:col-span-2 space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Notes</label>
                                    <input
                                        type="text"
                                        value={newAsset.notes}
                                        onChange={e => setNewAsset({ ...newAsset, notes: e.target.value })}
                                        className="ent-input w-full"
                                        placeholder="Optional notes"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="flex items-center gap-2 px-6 h-10 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all disabled:opacity-50"
                                >
                                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-3.5 h-3.5" /> Create & Add</>}
                                </button>
                                <button type="button" onClick={resetForm} className="px-6 h-10 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}

                    {/* PICK EXISTING */}
                    {mode === 'existing' && (
                        <form onSubmit={handleLinkExisting} className="space-y-3">
                            <p className="text-[11px] text-slate-500">Choose an asset already defined in the inventory catalog.</p>
                            {isLoadingCatalog ? (
                                <div className="flex items-center gap-2 py-3 text-xs text-slate-500">
                                    <Loader2 className="w-4 h-4 animate-spin" /> Loading catalog...
                                </div>
                            ) : availableAssets.length === 0 ? (
                                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
                                    All catalog assets are already linked to this vendor, or the catalog is empty.
                                    <button type="button" onClick={() => setMode('new')} className="ml-1 underline font-bold">
                                        Create a new asset instead
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                                        <input
                                            type="text"
                                            value={search}
                                            onChange={e => setSearch(e.target.value)}
                                            placeholder="Search by name or number..."
                                            className="ent-input pl-9 w-full"
                                        />
                                    </div>
                                    <div className="border border-slate-200 rounded-xl max-h-52 overflow-y-auto divide-y divide-slate-100">
                                        {filteredAssets.length === 0 ? (
                                            <p className="text-xs text-slate-400 px-3 py-3">No assets match</p>
                                        ) : filteredAssets.map((a: any) => (
                                            <button
                                                key={a.id}
                                                type="button"
                                                onClick={() => setPickId(String(a.id))}
                                                className={`w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-slate-50 transition-colors ${pickId === String(a.id) ? 'bg-primary-50' : ''}`}
                                            >
                                                <div>
                                                    <p className="text-xs font-bold text-slate-900">{a.assetName}</p>
                                                    {a.assetNumber && <p className="text-[10px] text-slate-400 font-mono">{a.assetNumber}</p>}
                                                </div>
                                                {pickId === String(a.id) && <Check className="w-4 h-4 text-primary-600 shrink-0" />}
                                            </button>
                                        ))}
                                    </div>
                                    {errors.pickId && <p className="text-xs text-red-500">{errors.pickId}</p>}
                                </>
                            )}
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={isAdding || !pickId}
                                    className="flex items-center gap-2 px-6 h-10 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all disabled:opacity-50"
                                >
                                    {isAdding ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-3.5 h-3.5" /> Link Asset</>}
                                </button>
                                <button type="button" onClick={resetForm} className="px-6 h-10 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            )}

            {/* Linked Assets List */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : !vendorAssets?.length ? (
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <Package className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">No assets linked to this vendor yet</p>
                    <p className="text-xs text-slate-400 mt-1">Click "Add Asset" to define what this vendor supplies</p>
                </div>
            ) : (
                <div className="ent-table-container">
                    <table className="ent-table">
                        <thead>
                            <tr>
                                <th>Asset Name</th>
                                <th>Asset Number</th>
                                <th className="text-right">Unit Price</th>
                                <th>Notes</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {vendorAssets.map((va: any) => (
                                <tr key={va.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="font-bold text-slate-900 text-xs">{va.assetName}</td>
                                    <td className="text-xs font-mono text-slate-600">{va.assetNumber || '—'}</td>
                                    <td className="text-right text-xs font-mono text-slate-900">
                                        {va.unitPrice != null
                                            ? va.unitPrice.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
                                            : '—'}
                                    </td>
                                    <td className="text-xs text-slate-500">{va.notes || '—'}</td>
                                    <td className="text-right">
                                        <button
                                            onClick={() => handleRemove(va.assetMasterId, va.assetName)}
                                            className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                                            title="Remove"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default VendorAssets;
