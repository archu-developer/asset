import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Package, Plus, Trash2, Loader2, Truck, Building2, Camera, X, ImageIcon, Upload } from 'lucide-react';
import { useCreateTransferMutation, useUploadTransferImagesMutation } from '../../store/api/transferApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { useGetPartCatalogQuery } from '../../store/api/inventoryApiSlice';
import { useToast } from '../../context/ToastContext';
import SearchableSelect from '../../components/common/SearchableSelect';

interface TransferItem {
    assetMasterId: number;
    quantity: number;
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

    const [sourceBranchId, setSourceBranchId] = useState<number>(0);
    const [targetBranchId, setTargetBranchId] = useState<number>(0);
    const [remarks, setRemarks] = useState('');
    const [items, setItems] = useState<TransferItem[]>([{ assetMasterId: 0, quantity: 1 }]);
    const [imagePreviews, setImagePreviews] = useState<ImagePreview[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Attempt to identify the Admin/Source branch automatically
    const adminBranch = branches?.find(b =>
        b.name.toLowerCase().includes('rk bajaj') ||
        b.name.toLowerCase().includes('admin') ||
        b.name.toLowerCase().includes('central')
    ) || branches?.[0];

    useEffect(() => {
        if (adminBranch && sourceBranchId === 0) {
            setSourceBranchId(adminBranch.id);
        }
    }, [adminBranch, sourceBranchId]);

    const addItem = () => {
        setItems([...items, { assetMasterId: 0, quantity: 1 }]);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: keyof TransferItem, value: number) => {
        const updated = [...items];
        updated[index] = { ...updated[index], [field]: value };
        setItems(updated);
    };

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (imagePreviews.length + files.length > MAX_IMAGES) {
            addToast(`Maximum ${MAX_IMAGES} images allowed`, 'error');
            return;
        }
        const newPreviews: ImagePreview[] = files.map(file => ({
            file,
            url: URL.createObjectURL(file),
        }));
        setImagePreviews(prev => [...prev, ...newPreviews]);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const removeImage = (index: number) => {
        setImagePreviews(prev => {
            const updated = [...prev];
            URL.revokeObjectURL(updated[index].url);
            updated.splice(index, 1);
            return updated;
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
        const validItems = items.filter((i) => i.assetMasterId > 0 && i.quantity > 0);
        if (validItems.length === 0) {
            addToast('Add at least one valid item', 'error');
            return;
        }

        try {
            const result: any = await createTransfer({
                sourceBranchId,
                targetBranchId,
                remarks: remarks || undefined,
                items: validItems,
            }).unwrap();

            // Upload images if any were selected (for each transfer created)
            if (imagePreviews.length > 0 && result?.transfers?.length > 0) {
                const allFiles = imagePreviews.map(p => p.file);
                // Upload images to the first transfer (all items in one batch)
                const firstTransferId = result.transfers[0].id;
                try {
                    await uploadImages({ transferId: firstTransferId, files: allFiles }).unwrap();
                } catch {
                    // Non-blocking — transfer succeeded, just log image error
                    addToast('Transfer created, but image upload failed', 'warning');
                }
            }

            addToast('Transfer created and dispatched', 'success');
            navigate('/admin/transfers');
        } catch (err: any) {
            addToast(err?.data?.message || err?.data || 'Transfer failed', 'error');
        }
    };

    const isTargetSubBranch = targetBranchId > 0;

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Create Transfer</h1>
                <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-primary-500" />
                    Admin-initiated stock allocation
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Branch Selection */}
                <div className="ent-card bg-white p-8 space-y-8">
                    <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em] border-b border-slate-100 pb-4">Transfer Route</h2>

                    <div className="flex flex-col lg:grid lg:grid-cols-[1fr_auto_1fr] gap-8 items-center lg:items-start">
                        {/* Source Selection */}
                        <div className="space-y-3 w-full">
                            <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">Source Branch (Origin)</label>
                            {adminBranch ? (
                                <div className="h-14 bg-slate-50 border-2 border-primary-500/20 rounded-2xl px-6 flex items-center gap-4 group transition-all shadow-sm shadow-primary-500/5 hover:border-primary-500/40 cursor-default">
                                    <Building2 className="w-5 h-5 text-primary-500" />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-black text-slate-900 leading-tight truncate">{adminBranch.name}</p>
                                        <p className="text-[9px] font-bold text-primary-500 uppercase tracking-widest mt-0.5 font-mono">ADMINISTRATIVE HUB</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="h-14 bg-slate-50 border-2 border-slate-200 border-dashed rounded-2xl px-6 flex items-center gap-4 text-slate-400">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span className="text-xs font-bold uppercase tracking-widest">Identifying Source...</span>
                                </div>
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
                                label="Target Branch (Destination)"
                                options={branches?.filter((b: any) => b.id !== sourceBranchId).map((b: any) => ({
                                    id: b.id,
                                    label: `${b.name} (${b.code})`,
                                    subLabel: b.organizationType || ''
                                })) || []}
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
                <div className="ent-card bg-white p-8 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em]">Transfer Items</h2>
                        <button type="button" onClick={addItem} className="flex items-center gap-2 px-4 h-9 bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-slate-200 transition-colors">
                            <Plus className="w-3.5 h-3.5" /> Add Item
                        </button>
                    </div>

                    <div className="space-y-4">
                        {items.map((item, index) => (
                            <div key={index} className="flex flex-col md:flex-row items-stretch md:items-center gap-4 bg-slate-50/50 p-6 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-colors group">
                                <div className="flex-1">
                                    <SearchableSelect
                                        label="Asset Master Selection"
                                        options={assets?.map((p: any) => ({
                                            id: p.id,
                                            label: p.assetName,
                                            subLabel: p.assetNumber
                                        })) || []}
                                        value={item.assetMasterId || ''}
                                        onChange={(val) => updateItem(index, 'assetMasterId', Number(val))}
                                        placeholder="Identify asset to transfer..."
                                    />
                                </div>
                                <div className="w-full md:w-40 space-y-2.5">
                                    <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">Quantity</label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={item.quantity}
                                        onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                                        className="w-full h-12 px-4 bg-white border-2 border-slate-200 rounded-xl text-sm font-bold focus:border-primary-500 transition-all outline-none"
                                        required
                                    />
                                </div>
                                {items.length > 1 && (
                                    <div className="md:pt-7">
                                        <button
                                            type="button"
                                            onClick={() => removeItem(index)}
                                            className="w-full md:w-12 h-12 flex items-center justify-center bg-white text-red-400 hover:text-red-600 border-2 border-slate-200 hover:border-red-100 hover:bg-red-50 rounded-xl transition-all shadow-sm"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                            <span className="md:hidden ml-2 text-xs font-black uppercase tracking-widest text-inherit">Remove Item</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Asset Condition Images — only shown when a target branch is selected */}
                {isTargetSubBranch && (
                    <div className="ent-card bg-white p-8 space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <Camera className="w-4 h-4 text-primary-500" />
                                    Asset Condition Images
                                </h2>
                                <p className="text-[10px] text-slate-500 font-bold mt-1">
                                    Document the physical condition of assets at time of transfer (max {MAX_IMAGES} photos)
                                </p>
                            </div>
                            <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase ${imagePreviews.length >= MAX_IMAGES ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-500'}`}>
                                {imagePreviews.length}/{MAX_IMAGES}
                            </span>
                        </div>

                        {/* Image Preview Grid */}
                        {imagePreviews.length > 0 && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                                {imagePreviews.map((preview, index) => (
                                    <div key={index} className="relative group aspect-square rounded-xl overflow-hidden border-2 border-slate-100 hover:border-primary-300 transition-all shadow-sm">
                                        <img
                                            src={preview.url}
                                            alt={`Transfer condition ${index + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent px-2 py-1">
                                            <span className="text-[9px] font-black text-white uppercase tracking-widest">
                                                Photo {index + 1}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Upload Button */}
                        {imagePreviews.length < MAX_IMAGES && (
                            <div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    multiple
                                    className="hidden"
                                    onChange={handleImageSelect}
                                    id="transfer-image-upload"
                                />
                                <label
                                    htmlFor="transfer-image-upload"
                                    className="flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer hover:border-primary-400 hover:bg-primary-50/30 transition-all group"
                                >
                                    <div className="w-12 h-12 rounded-2xl bg-primary-50 flex items-center justify-center group-hover:bg-primary-100 transition-colors">
                                        <Upload className="w-6 h-6 text-primary-500" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-xs font-black text-slate-800 uppercase tracking-widest">Upload Condition Photos</p>
                                        <p className="text-[10px] text-slate-500 font-bold mt-1">Click to browse · JPG, PNG, WEBP</p>
                                    </div>
                                </label>
                            </div>
                        )}

                        {imagePreviews.length === 0 && (
                            <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-xl border border-blue-100">
                                <ImageIcon className="w-4 h-4 text-blue-500 shrink-0" />
                                <p className="text-[10px] font-bold text-blue-700">
                                    Optional: Attach photos showing the condition of assets (scratches, damage, wear) to create a verified condition record.
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Summary */}
                <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-900 text-white p-6 rounded-2xl gap-4">
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <Package className="w-5 h-5 text-primary-400 shrink-0" />
                        <div>
                            <span className="text-sm font-bold">{items.filter((i) => i.assetMasterId > 0).length} item(s) ready to transfer</span>
                            {imagePreviews.length > 0 && (
                                <span className="ml-3 text-[10px] font-black text-primary-400 uppercase tracking-widest">· {imagePreviews.length} condition photo(s) attached</span>
                            )}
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
