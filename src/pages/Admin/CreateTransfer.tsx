import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Package, Plus, Trash2, Loader2, Truck, Building2, Camera, X } from 'lucide-react';
import { useCreateTransferMutation, useUploadTransferImagesMutation } from '../../store/api/transferApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { useGetPartCatalogQuery, useGetBranchStockQuery } from '../../store/api/inventoryApiSlice';
import { useGetAssetUnitsQuery } from '../../store/api/assetLifecycleApiSlice';
import { useToast } from '../../context/ToastContext';
import SearchableSelect from '../../components/common/SearchableSelect';
import { cn } from '../../utils/cn';

interface TransferItem {
    assetMasterId: number;
    quantity: number;
    assetUnitIds: number[];
}

interface ImagePreview {
    file: File;
    url: string;
}

const MAX_IMAGES = 5;

const CreateTransfer = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { data: branches } = useGetBranchesQuery();
    const { data: assets } = useGetPartCatalogQuery();
    const [createTransfer, { isLoading }] = useCreateTransferMutation();
    const [uploadImages, { isLoading: isUploading }] = useUploadTransferImagesMutation();

    const [isInterBranch, setIsInterBranch] = useState(false);
    const [sourceBranchId, setSourceBranchId] = useState<number>(0);
    const [targetBranchId, setTargetBranchId] = useState<number>(0);
    const [remarks, setRemarks] = useState('');
    const [items, setItems] = useState<TransferItem[]>([{ assetMasterId: 0, quantity: 1, assetUnitIds: [] }]);
    const [imagePreviews, setImagePreviews] = useState<Record<string, ImagePreview[]>>({}); // Key: "itemIndex-unitId" (unitId=0 for global)

    const { data: sourceBranchStock } = useGetBranchStockQuery(sourceBranchId, { skip: !sourceBranchId });

    // Main warehouse branch
    const mainBranch = branches?.find((b: any) =>
        b.organizationType?.toLowerCase() === 'main' ||
        b.organizationType?.toLowerCase() === 'mainbranch' ||
        b.organizationType?.toLowerCase() === 'warehouse' ||
        b.name?.toLowerCase().includes('rk groups')
    ) || branches?.[0];

    // When switching transfer mode or when branches load, reset sourceBranchId
    useEffect(() => {
        if (!isInterBranch && mainBranch) {
            setSourceBranchId(mainBranch.id);
        } else if (isInterBranch) {
            setSourceBranchId(0);
        }
        setTargetBranchId(0);
        setItems([{ assetMasterId: 0, quantity: 1, assetUnitIds: [] }]);
    }, [isInterBranch, mainBranch?.id]); // eslint-disable-line react-hooks/exhaustive-deps

    // On first load, set source to main branch (non-inter-branch mode)
    useEffect(() => {
        if (mainBranch && sourceBranchId === 0 && !isInterBranch) {
            setSourceBranchId(mainBranch.id);
        }
    }, [mainBranch]); // eslint-disable-line react-hooks/exhaustive-deps

    const addItem = () => {
        setItems([...items, { assetMasterId: 0, quantity: 1, assetUnitIds: [] }]);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: keyof TransferItem, value: any) => {
        const updated = [...items];
        updated[index] = { ...updated[index], [field]: value };
        // Reset units if asset master changes
        if (field === 'assetMasterId') {
            updated[index].assetUnitIds = [];
        }
        setItems(updated);
    };

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>, itemIndex: number, unitId: number) => {
        const files = Array.from(e.target.files || []);
        const key = `${itemIndex}-${unitId}`;
        const currentPreviews = imagePreviews[key] || [];

        if (currentPreviews.length + files.length > MAX_IMAGES) {
            addToast(`Maximum ${MAX_IMAGES} images allowed per unit`, 'error');
            return;
        }

        const newPreviews: ImagePreview[] = files.map(file => ({
            file,
            url: URL.createObjectURL(file),
        }));

        setImagePreviews(prev => ({
            ...prev,
            [key]: [...currentPreviews, ...newPreviews]
        }));
        if (e.target) e.target.value = '';
    };

    const removeImage = (itemIndex: number, unitId: number, imageIndex: number) => {
        const key = `${itemIndex}-${unitId}`;
        setImagePreviews(prev => {
            const current = [...(prev[key] || [])];
            URL.revokeObjectURL(current[imageIndex].url);
            current.splice(imageIndex, 1);
            return { ...prev, [key]: current };
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!sourceBranchId || !targetBranchId) {
            addToast('Select both source and target branches', 'error');
            return;
        }
        if (sourceBranchId === targetBranchId) {
            addToast('Source and target cannot be the same branch', 'error');
            return;
        }
        const validItems = items.filter((i) => i.assetMasterId > 0 && i.assetUnitIds.length > 0);
        if (validItems.length === 0) {
            addToast('Add at least one valid item with selected units', 'error');
            return;
        }

        try {
            const result: any = await createTransfer({
                sourceBranchId,
                targetBranchId,
                remarks: remarks || undefined,
                items: validItems.map(i => ({
                    assetMasterId: i.assetMasterId,
                    quantity: i.assetUnitIds.length,
                    assetUnitIds: i.assetUnitIds
                })),
            }).unwrap();

            // Handle Image Uploads for each Unit
            if (result?.transfers?.length > 0) {
                for (let i = 0; i < validItems.length; i++) {
                    const item = validItems[i];
                    const originalIndex = items.indexOf(item);
                    const transferId = result.transfers[i]?.id;
                    if (!transferId) continue;

                    // Upload unit-specific images
                    for (const unitId of item.assetUnitIds) {
                        const key = `${originalIndex}-${unitId}`;
                        const previews = imagePreviews[key] || [];
                        if (previews.length > 0) {
                            try {
                                await uploadImages({
                                    transferId,
                                    files: previews.map(p => p.file),
                                    assetUnitId: unitId
                                }).unwrap();
                            } catch (err) {
                                console.error(`Failed to upload images for unit ${unitId}`, err);
                            }
                        }
                    }

                    // Global images for this item's transfer
                    const globalKey = `${originalIndex}-0`;
                    const globalPreviews = imagePreviews[globalKey] || [];
                    if (globalPreviews.length > 0) {
                        try {
                            await uploadImages({
                                transferId,
                                files: globalPreviews.map(p => p.file)
                            }).unwrap();
                        } catch (err) {
                            console.error(`Failed to upload global images for transfer ${transferId}`, err);
                        }
                    }
                }
            }

            addToast('Serialized units transferred and condition records updated', 'success');
            navigate('/admin/transfers');
        } catch (err: any) {
            addToast(err?.data?.message || err?.data || 'Transfer failed', 'error');
        }
    };

    const isTargetSubBranch = targetBranchId > 0;

    const UnitPicker = ({
        assetMasterId,
        branchId,
        selectedUnitIds,
        onToggleUnit
    }: {
        assetMasterId: number;
        branchId: number;
        selectedUnitIds: number[];
        onToggleUnit: (id: number) => void;
    }) => {
        const { data: units, isLoading: isUnitsLoading } = useGetAssetUnitsQuery(
            { assetMasterId, branchId },
            { skip: !assetMasterId || !branchId }
        );
        const branchUnits = (units || []).filter((u: any) => u.status === 'Available' || u.status === 'Transferred');

        if (isUnitsLoading) return <div className="p-4 flex justify-center"><Loader2 className="w-4 h-4 animate-spin text-primary-500" /></div>;
        if (!assetMasterId) return null;

        return (
            <div className="mt-4 p-4 bg-white border border-slate-200 rounded-xl space-y-3 shadow-sm animate-fade-in">
                <div className="flex justify-between items-center px-1">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-700">Select Available Units</h4>
                    <span className="text-[9px] font-black bg-primary-50 text-primary-600 px-2 py-0.5 rounded-full">{selectedUnitIds.length} Selected</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 custom-scrollbar">
                    {branchUnits.length === 0 ? (
                        <p className="col-span-2 text-[10px] text-slate-400 font-bold italic py-2">No available units found at source branch.</p>
                    ) : branchUnits.map((u: any) => (
                        <label key={u.id} className={cn(
                            "flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all active:scale-[0.98]",
                            selectedUnitIds.includes(u.id) ? "bg-primary-50 border-primary-500 shadow-sm shadow-primary-500/10" : "bg-slate-50 border-transparent hover:border-slate-200"
                        )}>
                            <input
                                type="checkbox"
                                className="hidden"
                                checked={selectedUnitIds.includes(u.id)}
                                onChange={() => onToggleUnit(u.id)}
                            />
                            <div className="min-w-0 flex-1">
                                <p className="text-[10px] font-black text-slate-900 truncate">{u.serialNumber}</p>
                                <p className="text-[8px] font-bold text-slate-500 font-mono">ID: {u.id}</p>
                            </div>
                            {selectedUnitIds.includes(u.id) && <div className="w-4 h-4 bg-primary-500 rounded-full flex items-center justify-center"><Plus className="w-2.5 h-2.5 text-white rotate-45" /></div>}
                        </label>
                    ))}
                </div>
            </div>
        );
    };

    const UnitImageSection = ({ itemIndex, unitId, unitName }: { itemIndex: number, unitId: number, unitName: string }) => {
        const key = `${itemIndex}-${unitId}`;
        const previews = imagePreviews[key] || [];

        return (
            <div className="mt-4 p-4 bg-slate-50/50 border border-slate-100 rounded-xl space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Camera className="w-3.5 h-3.5 text-primary-500" />
                        <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-700">Condition: {unitName}</h5>
                    </div>
                    <span className={cn(
                        "text-[9px] font-black px-2 py-0.5 rounded-full",
                        previews.length >= MAX_IMAGES ? "bg-orange-100 text-orange-600" : "bg-slate-200 text-slate-500"
                    )}>
                        {previews.length}/{MAX_IMAGES}
                    </span>
                </div>

                <div className="flex flex-wrap gap-2">
                    {previews.map((preview, idx) => (
                        <div key={idx} className="relative w-16 h-16 rounded-lg overflow-hidden border-2 border-white shadow-sm group">
                            <img src={preview.url} className="w-full h-full object-cover" />
                            <button
                                type="button"
                                onClick={() => removeImage(itemIndex, unitId, idx)}
                                className="absolute inset-0 bg-red-500/80 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                    {previews.length < MAX_IMAGES && (
                        <label className="w-16 h-16 rounded-lg bg-white border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-all group">
                            <Plus className="w-4 h-4 text-slate-400 group-hover:text-primary-500" />
                            <input
                                type="file"
                                className="hidden"
                                onChange={(e) => handleImageSelect(e, itemIndex, unitId)}
                                multiple
                            />
                        </label>
                    )}
                </div>
            </div>
        );
    };

    const subBranches = branches?.filter((b: any) =>
        b.organizationType?.toLowerCase() !== 'main' &&
        b.organizationType?.toLowerCase() !== 'mainbranch' &&
        b.organizationType?.toLowerCase() !== 'warehouse' &&
        !b.name?.toLowerCase().includes('rk groups')
    ) || [];

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Create Transfer</h1>
                <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-primary-500" />
                    Admin-initiated stock movement
                </p>
            </div>

            {/* Transfer Mode Toggle */}
            <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl p-4">
                <button
                    type="button"
                    onClick={() => setIsInterBranch(false)}
                    className={cn(
                        "flex-1 h-10 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                        !isInterBranch ? "bg-slate-900 text-white shadow" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                    )}
                >
                    Main → Sub-Branch
                </button>
                <button
                    type="button"
                    onClick={() => setIsInterBranch(true)}
                    className={cn(
                        "flex-1 h-10 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                        isInterBranch ? "bg-slate-900 text-white shadow" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                    )}
                >
                    Inter-Branch Transfer
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Branch Selection */}
                <div className="ent-card bg-white p-4 sm:p-6 md:p-8 space-y-8">
                    <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em] border-b border-slate-100 pb-4">Transfer Route</h2>

                    <div className="flex flex-col lg:grid lg:grid-cols-[1fr_auto_1fr] gap-8 items-center lg:items-start">
                        {/* Source */}
                        <div className="space-y-3 w-full">
                            {!isInterBranch ? (
                                <>
                                    <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">Source (Fixed — Main Warehouse)</label>
                                    {mainBranch ? (
                                        <div className="h-14 bg-primary-50 border-2 border-primary-500/30 rounded-2xl px-6 flex items-center gap-4 shadow-sm shadow-primary-500/10 cursor-default">
                                            <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center shrink-0">
                                                <Building2 className="w-4 h-4 text-white" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-black text-slate-900 leading-tight truncate">{mainBranch.name}</p>
                                                <p className="text-[9px] font-bold text-primary-600 uppercase tracking-widest mt-0.5">CENTRAL WAREHOUSE · ALL STOCK ORIGINATES HERE</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-14 bg-slate-50 border-2 border-slate-200 border-dashed rounded-2xl px-6 flex items-center gap-4 text-slate-400">
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            <span className="text-xs font-bold uppercase tracking-widest">Loading warehouse...</span>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <SearchableSelect
                                    label="Source Branch"
                                    options={subBranches.filter((b: any) => b.id !== targetBranchId).map((b: any) => ({
                                        id: b.id,
                                        label: `${b.name} (${b.code})`,
                                        subLabel: b.location || 'Sub-Branch'
                                    }))}
                                    value={sourceBranchId || ''}
                                    onChange={(val) => { setSourceBranchId(Number(val)); setItems([{ assetMasterId: 0, quantity: 1, assetUnitIds: [] }]); }}
                                    placeholder="Select source branch..."
                                    disabled={!branches}
                                />
                            )}
                        </div>

                        {/* Visual Connector */}
                        <div className="flex lg:flex-col items-center justify-center p-2 lg:pt-8 rotate-90 lg:rotate-0">
                            <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-primary-50 border-2 border-primary-100 flex items-center justify-center shadow-sm shadow-primary-500/10">
                                <ArrowRight className="w-5 h-5 lg:w-6 lg:h-6 text-primary-500" />
                            </div>
                        </div>

                        {/* Target Selection */}
                        <div className="w-full">
                            <SearchableSelect
                                label={isInterBranch ? "Destination Branch" : "Destination Sub-Branch"}
                                options={subBranches.filter((b: any) => b.id !== sourceBranchId).map((b: any) => ({
                                    id: b.id,
                                    label: `${b.name} (${b.code})`,
                                    subLabel: b.location || 'Sub-Branch'
                                }))}
                                value={targetBranchId || ''}
                                onChange={(val) => setTargetBranchId(Number(val))}
                                placeholder="Select destination branch..."
                                disabled={!branches}
                            />
                        </div>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-slate-50">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">Remarks (Optional)</label>
                        <div className="relative group">
                            <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                            <input
                                type="text"
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                className="w-full h-14 pl-12 pr-6 bg-slate-50 border-2 border-slate-100 rounded-2xl text-sm font-bold focus:bg-white focus:border-primary-500 transition-all outline-none"
                                placeholder="State the reason/context for this stock movement..."
                            />
                        </div>
                    </div>
                </div>

                {/* Items */}
                <div className="ent-card bg-white p-4 sm:p-6 md:p-8 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em]">Transfer Items</h2>
                        <button type="button" onClick={addItem} className="flex items-center gap-2 px-4 h-9 bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-slate-200 transition-colors">
                            <Plus className="w-3.5 h-3.5" /> Add Item
                        </button>
                    </div>

                    <div className="space-y-6">
                        {items.map((item, index) => {
                            return (
                                <div key={index} className="space-y-4 bg-slate-50/50 p-6 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-colors group">
                                    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
                                        <div className="flex-1">
                                            <SearchableSelect
                                                label="Asset Master Selection"
                                                options={(sourceBranchStock
                                                    ? sourceBranchStock.filter((s: any) => ((s.availableQuantity ?? 0) + (s.transferredQuantity ?? 0)) > 0).map((s: any) => ({
                                                        id: s.assetMasterId,
                                                        label: s.assetName || s.assetMaster?.assetName || '',
                                                        subLabel: `${s.assetNumber || s.assetMaster?.assetNumber || ''} (Stock: ${(s.availableQuantity ?? 0) + (s.transferredQuantity ?? 0)})`
                                                    }))
                                                    : assets?.map((p: any) => ({
                                                        id: p.id,
                                                        label: p.assetName,
                                                        subLabel: p.assetNumber
                                                    }))
                                                ) || []}
                                                value={item.assetMasterId || ''}
                                                onChange={(val) => updateItem(index, 'assetMasterId', Number(val))}
                                                placeholder="Identify asset to transfer..."
                                            />
                                        </div>
                                        <div className="w-full md:w-32 text-center pt-6">
                                            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Quantity</div>
                                            <div className="text-xl font-black text-slate-900">{item.assetUnitIds.length}</div>
                                        </div>
                                        {items.length > 1 && (
                                            <div className="md:pt-7">
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(index)}
                                                    className="w-full md:w-12 h-12 flex items-center justify-center bg-white text-red-400 hover:text-red-600 border-2 border-slate-200 hover:border-red-100 hover:bg-red-50 rounded-xl transition-all shadow-sm"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {item.assetMasterId > 0 && sourceBranchId > 0 && (
                                        <UnitPicker
                                            assetMasterId={item.assetMasterId}
                                            branchId={sourceBranchId}
                                            selectedUnitIds={item.assetUnitIds}
                                            onToggleUnit={(unitId) => {
                                                const current = [...item.assetUnitIds];
                                                const idx = current.indexOf(unitId);
                                                if (idx > -1) current.splice(idx, 1);
                                                else current.push(unitId);
                                                updateItem(index, 'assetUnitIds', current);
                                            }}
                                        />
                                    )}

                                    {/* Unit-specific images */}
                                    {item.assetUnitIds.length > 0 && isTargetSubBranch && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {item.assetUnitIds.map(uId => {
                                                // We need to fetch unit serial number if possible, or just use ID
                                                return <UnitImageSection key={uId} itemIndex={index} unitId={uId} unitName={`UNIT #${uId}`} />;
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Global Conditions (Optional) */}
                {isTargetSubBranch && (
                    <div className="ent-card bg-white p-4 sm:p-6 md:p-8 space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <Camera className="w-4 h-4 text-primary-500" />
                                    General Transfer Photos
                                </h2>
                                <p className="text-[10px] text-slate-500 font-bold mt-1">
                                    Document the overall transit state (packing, truck, etc.)
                                </p>
                            </div>
                        </div>
                        {/* Use UnitImageSection with unitId=0 for "General" */}
                        <UnitImageSection itemIndex={-1} unitId={0} unitName="General Arrival/Transit" />
                    </div>
                )}

                {/* Summary */}
                <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-900 text-white p-6 rounded-2xl gap-4">
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <Package className="w-5 h-5 text-primary-400 shrink-0" />
                        <div>
                            <span className="text-sm font-bold">{items.filter((i) => i.assetMasterId > 0).length} category(s) · {items.reduce((acc, i) => acc + (i.assetUnitIds?.length || 0), 0)} total unit(s)</span>
                        </div>
                    </div>
                    <button type="submit" disabled={isLoading || isUploading} className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 h-12 bg-primary-500 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-600 transition-colors shadow-lg shadow-primary-500/20 active:scale-95 disabled:opacity-50">
                        {(isLoading || isUploading) ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Truck className="w-4 h-4" /> Create &amp; Dispatch</>}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateTransfer;
