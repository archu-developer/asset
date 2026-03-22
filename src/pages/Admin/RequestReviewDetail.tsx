import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ClipboardList, ArrowLeft, Package, CheckCircle, XCircle,
    Loader2, Truck, ArrowRight, Camera, X, Plus
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { getImageUrl } from '../../utils/imageUrl';
import { useToast } from '../../context/ToastContext';
import {
    useGetRequestByIdQuery,
    useReviewRequestMutation,
    useFulfillRequestMutation,
} from '../../store/api/assetRequestApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { useGetAssetUnitsQuery } from '../../store/api/assetLifecycleApiSlice';
import { useUploadTransferImagesMutation } from '../../store/api/transferApiSlice';

const statusColors: Record<string, string> = {
    DRAFT: 'bg-slate-100 text-slate-600',
    SUBMITTED: 'bg-blue-50 text-blue-600 border-blue-100',
    UNDER_REVIEW: 'bg-amber-50 text-amber-600 border-amber-100',
    APPROVED: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    PARTIALLY_APPROVED: 'bg-teal-50 text-teal-600 border-teal-100',
    REJECTED: 'bg-red-50 text-red-600 border-red-100',
    FULFILLED: 'bg-green-50 text-green-700 border-green-100',
    PARTIALLY_FULFILLED: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    CANCELLED: 'bg-gray-50 text-gray-500 border-gray-100',
};

const MAX_IMAGES = 5;

const RequestReviewDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const requestId = parseInt(id || '0');
    const { addToast } = useToast();

    const { data: request, isLoading: isRequestLoading, error } = useGetRequestByIdQuery(requestId);
    const { data: branches } = useGetBranchesQuery();
    const [reviewRequest, { isLoading: isReviewing }] = useReviewRequestMutation();
    const [fulfillRequest, { isLoading: isFulfilling }] = useFulfillRequestMutation();

    const [sourceBranchId, setSourceBranchId] = useState<number | null>(null);
    const [reviewData, setReviewData] = useState<Record<number, { approved: number; status: string; remarks: string }>>({});
    const [selectedUnitIds, setSelectedUnitIds] = useState<Record<number, number[]>>({});
    const [imagePreviews, setImagePreviews] = useState<Record<string, { file: File; url: string }[]>>({});
    const [uploadImages] = useUploadTransferImagesMutation();

    useEffect(() => {
        if (request) {
            const initial: Record<number, { approved: number; status: string; remarks: string }> = {};
            request.items?.forEach((item: any) => {
                initial[item.id] = {
                    approved: item.requestedQuantity,
                    status: 'APPROVED',
                    remarks: '',
                };
            });
            setReviewData(initial);

            // Auto-select the first branch that isn't the requesting branch
            if (branches) {
                const otherBranches = branches.filter((b: any) => b.id !== request.branchId);
                setSourceBranchId(otherBranches?.[0]?.id || null);
            }
        }
    }, [request, branches]);

    const handleReview = async (action: 'approve' | 'reject') => {
        if (!request) return;
        try {
            const items = request.items.map((item: any) => ({
                itemId: item.id,
                approvedQuantity: action === 'reject' ? 0 : (reviewData[item.id]?.approved ?? item.requestedQuantity),
                adminRemarks: reviewData[item.id]?.remarks ?? '',
            }));

            await reviewRequest({
                id: request.id,
                decision: action === 'reject' ? 'REJECTED' : 'APPROVED',
                reviewRemarks: action === 'reject' ? 'Request rejected by admin' : 'Reviewed and approved',
                items,
            }).unwrap();

            addToast(`Request ${action === 'reject' ? 'rejected' : 'approved'} successfully`, 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Review failed', 'error');
        }
    };

    const handleFulfill = async () => {
        if (!request || !sourceBranchId) {
            addToast('Please select a source branch', 'warning');
            return;
        }
        try {
            const items = request.items
                .filter((item: any) => item.itemStatus === 'APPROVED' || item.itemStatus === 'PARTIALLY_FULFILLED')
                .map((item: any) => ({
                    itemId: item.id,
                    quantity: selectedUnitIds[item.id]?.length || (item.approvedQuantity - (item.fulfilledQuantity || 0)),
                    assetUnitIds: selectedUnitIds[item.id] || []
                }));

            if (items.length === 0) {
                addToast('No items to fulfill', 'warning');
                return;
            }

            const result: any = await fulfillRequest({ id: request.id, sourceBranchId, items }).unwrap();

            // Handle Image Uploads for fulfillment transfers
            if (result?.transfers?.length > 0) {
                for (const transfer of result.transfers) {
                    const itemId = transfer.assetRequestItemId;
                    if (!itemId) continue;

                    const unitIds = selectedUnitIds[itemId] || [];
                    for (const unitId of unitIds) {
                        const key = `${itemId}-${unitId}`;
                        const previews = imagePreviews[key] || [];
                        if (previews.length > 0) {
                            try {
                                await uploadImages({
                                    transferId: transfer.id,
                                    files: previews.map(p => p.file),
                                    assetUnitId: unitId
                                }).unwrap();
                            } catch (err) {
                                console.error(`Failed to upload images for unit ${unitId}`, err);
                            }
                        }
                    }
                }
            }

            addToast('Request fulfilled - transfers created with condition images', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Fulfillment failed', 'error');
        }
    };

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>, itemId: number, unitId: number) => {
        const files = Array.from(e.target.files || []);
        const key = `${itemId}-${unitId}`;
        const currentPreviews = imagePreviews[key] || [];

        if (currentPreviews.length + files.length > MAX_IMAGES) {
            addToast(`Maximum ${MAX_IMAGES} images allowed per unit`, 'error');
            return;
        }

        const newPreviews = files.map(file => ({
            file,
            url: URL.createObjectURL(file),
        }));

        setImagePreviews(prev => ({
            ...prev,
            [key]: [...currentPreviews, ...newPreviews]
        }));
        if (e.target) e.target.value = '';
    };

    const removeImage = (itemId: number, unitId: number, imageIndex: number) => {
        const key = `${itemId}-${unitId}`;
        setImagePreviews(prev => {
            const current = [...(prev[key] || [])];
            URL.revokeObjectURL(current[imageIndex].url);
            current.splice(imageIndex, 1);
            return { ...prev, [key]: current };
        });
    };

    const toggleUnitSelection = (itemId: number, unitId: number) => {
        setSelectedUnitIds(prev => {
            const current = prev[itemId] || [];
            if (current.includes(unitId)) {
                return { ...prev, [itemId]: current.filter(id => id !== unitId) };
            } else {
                return { ...prev, [itemId]: [...current, unitId] };
            }
        });
    };

    const UnitImageSection = ({
        itemId,
        unitId,
        previews,
        onImageSelect,
        onRemoveImage
    }: {
        itemId: number;
        unitId: number;
        previews: { file: File; url: string }[];
        onImageSelect: (e: React.ChangeEvent<HTMLInputElement>, itemId: number, unitId: number) => void;
        onRemoveImage: (itemId: number, unitId: number, index: number) => void;
    }) => {
        return (
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <Camera className="w-3.5 h-3.5" />
                        {unitId === 0 ? "General Condition Images" : `Unit ID: ${unitId} Condition`}
                    </label>
                    <span className="text-[10px] font-bold text-slate-400">{previews.length}/{MAX_IMAGES}</span>
                </div>

                <div className="flex flex-wrap gap-3">
                    {previews.map((img, idx) => (
                        <div key={idx} className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-200 group/img">
                            <img src={img.url} alt="Transfer condition" className="w-full h-full object-cover" />
                            <button
                                onClick={() => onRemoveImage(itemId, unitId, idx)}
                                className="absolute top-0.5 right-0.5 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover/img:opacity-100 transition-opacity"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    ))}

                    {previews.length < MAX_IMAGES && (
                        <label className="w-16 h-16 rounded-lg border-2 border-dashed border-slate-200 flex flex-col items-center justify-center hover:border-primary-300 hover:bg-primary-50 transition-all cursor-pointer group">
                            <Plus className="w-4 h-4 text-slate-400 group-hover:text-primary-500" />
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => onImageSelect(e, itemId, unitId)}
                            />
                        </label>
                    )}
                </div>
            </div>
        );
    };

    const UnitPicker = ({
        assetMasterId,
        branchId,
        itemId,
        selectedIds,
        maxSelectable,
        onToggle
    }: {
        assetMasterId: number;
        branchId: number;
        itemId: number;
        selectedIds: number[];
        maxSelectable: number;
        onToggle: (itemId: number, unitId: number) => void;
    }) => {
        const { data: units, isLoading: isUnitsLoading } = useGetAssetUnitsQuery(
            { assetMasterId, branchId, status: 'Available' },
            { skip: !assetMasterId || !branchId }
        );
        const branchUnits = units || [];
        const limitReached = selectedIds.length >= maxSelectable;

        if (isUnitsLoading) return <div className="p-4 flex justify-center"><Loader2 className="w-4 h-4 animate-spin text-primary-500" /></div>;
        if (!assetMasterId) return null;

        return (
            <div className="mt-4 p-4 bg-white border border-slate-200 rounded-xl space-y-3 shadow-sm animate-fade-in">
                <div className="flex justify-between items-center px-1">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-700">Select Available Units</h4>
                    <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full",
                        limitReached ? "bg-emerald-50 text-emerald-600" : "bg-primary-50 text-primary-600"
                    )}>
                        {selectedIds.length} / {maxSelectable} Selected
                    </span>
                </div>

                {limitReached && (
                    <p className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2 text-center">
                        Required quantity selected — deselect a unit to change your selection
                    </p>
                )}

                {branchUnits.length === 0 ? (
                    <p className="text-[10px] text-slate-400 font-bold text-center py-2 bg-slate-50 rounded-lg border border-dashed border-slate-200">No units available at this branch</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar text-slate-800">
                        {branchUnits.map((unit: any) => {
                            const isSelected = selectedIds.includes(unit.id);
                            const isDisabled = limitReached && !isSelected;
                            return (
                                <button
                                    key={unit.id}
                                    onClick={() => !isDisabled && onToggle(itemId, unit.id)}
                                    disabled={isDisabled}
                                    className={cn(
                                        "flex items-center justify-between p-3 rounded-lg border text-left transition-all",
                                        isSelected
                                            ? "bg-primary-50 border-primary-200 ring-1 ring-primary-100"
                                            : isDisabled
                                                ? "bg-slate-50 border-slate-100 opacity-40 cursor-not-allowed"
                                                : "bg-slate-50 border-slate-100 hover:border-slate-300"
                                    )}
                                >
                                    <div>
                                        <p className="text-[11px] font-black uppercase tracking-tight">{unit.serialNumber}</p>
                                        <p className="text-[9px] font-bold text-slate-500 font-mono">ID: {unit.id}</p>
                                    </div>
                                    {isSelected && <CheckCircle className="w-4 h-4 text-primary-500" />}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    };

    if (isRequestLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
            </div>
        );
    }

    if (error || !request) {
        return (
            <div className="text-center py-20">
                <p className="text-slate-500 font-bold">Request not found or failed to load.</p>
                <button onClick={() => navigate('/admin/requests')} className="mt-4 text-primary-500 font-black uppercase text-xs tracking-widest">Back to List</button>
            </div>
        );
    }

    const canReview = request.status === 'SUBMITTED' || request.status === 'UNDER_REVIEW';
    const canFulfill = request.status === 'APPROVED' || request.status === 'PARTIALLY_APPROVED' || request.status === 'PARTIALLY_FULFILLED';

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header / Nav */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <button
                        onClick={() => navigate('/admin/requests')}
                        className="flex items-center gap-2 text-slate-800 hover:text-primary-500 transition-colors font-bold text-xs uppercase tracking-widest mb-4"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Queue
                    </button>
                    <div className="flex items-center gap-4">
                        <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight">{request.requestNumber}</h1>
                        <span className={cn("text-[10px] font-black uppercase px-3 py-1.5 rounded-full border", statusColors[request.status])}>
                            {request.status?.replace(/_/g, ' ')}
                        </span>
                    </div>
                    <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-primary-500" />
                        {request.branchName} &middot; {request.priority} Priority
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Notes Section */}
                    {request.notes && (
                        <section className="bg-white rounded-2xl md:rounded-[2rem] p-4 sm:p-6 md:p-10 border border-slate-200 shadow-sm">
                            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em] mb-4">Branch Notes</h3>
                            <p className="text-slate-700 leading-relaxed font-medium">{request.notes}</p>
                        </section>
                    )}

                    {/* Items Section */}
                    <section className="bg-white rounded-2xl md:rounded-[2rem] p-4 sm:p-6 md:p-10 border border-slate-200 shadow-sm">
                        <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em] mb-8">Requested Items ({request.items?.length || 0})</h3>
                        <div className="space-y-6">
                            {request.items?.map((item: any) => (
                                <div key={item.id} className="bg-slate-50/50 border border-slate-100 rounded-3xl p-6 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center">
                                                <Package className="w-6 h-6 text-primary-500" />
                                            </div>
                                            <div>
                                                <p className="text-base font-black text-slate-950">{item.assetName || `Asset #${item.assetMasterId}`}</p>
                                                <p className="text-xs font-bold text-slate-500 font-mono tracking-tight">{item.assetNumber}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Requested</p>
                                            <p className="text-2xl font-black text-slate-950">{item.requestedQuantity}</p>
                                        </div>
                                    </div>

                                    {canReview && (
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-200/50">
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Approved Qty</label>
                                                <input
                                                    type="number"
                                                    min={0}
                                                    max={item.requestedQuantity}
                                                    value={reviewData[item.id]?.approved ?? item.requestedQuantity}
                                                    onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], approved: Number(e.target.value) } })}
                                                    className="ent-input h-11 w-full text-sm font-bold"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Decision</label>
                                                <select
                                                    value={reviewData[item.id]?.status ?? 'APPROVED'}
                                                    onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], status: e.target.value } })}
                                                    className="ent-input h-11 w-full text-sm font-bold"
                                                >
                                                    <option value="APPROVED">Approve</option>
                                                    <option value="REJECTED">Reject</option>
                                                </select>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Remarks</label>
                                                <input
                                                    type="text"
                                                    value={reviewData[item.id]?.remarks ?? ''}
                                                    onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], remarks: e.target.value } })}
                                                    className="ent-input h-11 w-full text-sm font-bold"
                                                    placeholder="Review comments..."
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {!canReview && item.approvedQuantity != null && (
                                        <div className="space-y-4 pt-4 border-t border-slate-200/50">
                                            <div className="flex flex-wrap items-center gap-6">
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Approved</p>
                                                    <p className="text-sm font-black text-slate-900">{item.approvedQuantity}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Fulfilled</p>
                                                    <p className="text-sm font-black text-slate-900">{item.fulfilledQuantity || 0}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Status</p>
                                                    <span className={cn("inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded border", statusColors[item.itemStatus])}>
                                                        {item.itemStatus?.replace(/_/g, ' ')}
                                                    </span>
                                                </div>
                                                {item.sellingPrice > 0 && (
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Unit Price</p>
                                                        <p className="text-sm font-black text-primary-600">
                                                            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.sellingPrice)}
                                                        </p>
                                                    </div>
                                                )}
                                                {item.sellingPrice > 0 && item.approvedQuantity > 0 && (
                                                    <div className="ml-auto bg-primary-50 border border-primary-100 rounded-xl px-4 py-2">
                                                        <p className="text-[10px] font-black text-primary-500 uppercase tracking-widest mb-0.5">Total Value</p>
                                                        <p className="text-base font-black text-primary-700">
                                                            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.sellingPrice * item.approvedQuantity)}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Fulfillment UI: Unit Picker & Images */}
                                            {canFulfill && sourceBranchId && (item.itemStatus === 'APPROVED' || item.itemStatus === 'PARTIALLY_FULFILLED') && (
                                                <div className="space-y-6 animate-in slide-in-from-top-2 duration-300">
                                                    <UnitPicker
                                                        assetMasterId={item.assetMasterId}
                                                        branchId={sourceBranchId}
                                                        itemId={item.id}
                                                        selectedIds={selectedUnitIds[item.id] || []}
                                                        maxSelectable={item.approvedQuantity - (item.fulfilledQuantity || 0)}
                                                        onToggle={toggleUnitSelection}
                                                    />

                                                    {/* Image Section for each selected unit */}
                                                    {(selectedUnitIds[item.id] || []).length > 0 && (
                                                        <div className="space-y-4 bg-slate-50/80 p-5 rounded-2xl border border-slate-100">
                                                            <h5 className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Unit Inspection Photos</h5>
                                                            {(selectedUnitIds[item.id] || []).map(unitId => (
                                                                <UnitImageSection
                                                                    key={`${item.id}-${unitId}`}
                                                                    itemId={item.id}
                                                                    unitId={unitId}
                                                                    previews={imagePreviews[`${item.id}-${unitId}`] || []}
                                                                    onImageSelect={handleImageSelect}
                                                                    onRemoveImage={removeImage}
                                                                />
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Display existing Transfer Images if available */}
                                    {(item.transferImages?.length || 0) > 0 && (
                                        <div className="mt-6 pt-6 border-t border-slate-100">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-2">
                                                    <Camera className="w-4 h-4 text-slate-400" />
                                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Post-Transfer Condition Photos</h4>
                                                </div>
                                                <span className="text-[9px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{item.transferImages.length} Photos</span>
                                            </div>
                                            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                                                {item.transferImages.map((img: any) => (
                                                    <a key={img.id} href={getImageUrl(img.imageUrl)} target="_blank" rel="noreferrer" className="block relative shrink-0 w-32 h-32 rounded-xl overflow-hidden border border-slate-200 shadow-sm group">
                                                        <img src={getImageUrl(img.imageUrl)} alt="Transfer Condition" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                                                            <span className="text-[9px] font-bold text-white uppercase truncate">{new Date(img.uploadedAt).toLocaleDateString()}</span>
                                                        </div>
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Actions Sidebar */}
                <div className="space-y-6">
                    <section className="bg-white rounded-2xl md:rounded-[2rem] p-4 sm:p-6 md:p-8 border border-slate-200 shadow-sm lg:sticky lg:top-8">
                        <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em] mb-6">Review Actions</h3>

                        <div className="space-y-4">
                            {canReview && (
                                <>
                                    <button
                                        onClick={() => handleReview('approve')}
                                        disabled={isReviewing}
                                        className="w-full h-14 bg-emerald-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-3"
                                    >
                                        {isReviewing ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle className="w-5 h-5" /> Approve Request</>}
                                    </button>
                                    <button
                                        onClick={() => handleReview('reject')}
                                        disabled={isReviewing}
                                        className="w-full h-14 bg-red-50 text-red-600 border border-red-100 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] hover:bg-red-100 transition-all flex items-center justify-center gap-3"
                                    >
                                        <XCircle className="w-5 h-5" /> Reject Request
                                    </button>
                                </>
                            )}

                            {canFulfill && (
                                <div className="space-y-4 pt-4 border-t border-slate-100">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Source Warehouse</label>
                                        <select
                                            value={sourceBranchId ?? ''}
                                            onChange={(e) => setSourceBranchId(Number(e.target.value))}
                                            className="ent-input h-12 w-full text-sm font-bold bg-slate-50"
                                        >
                                            <option value="">Select source branch...</option>
                                            {branches?.filter((b: any) => b.id !== request.branchId).map((b: any) => (
                                                <option key={b.id} value={b.id}>{b.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    {request.items?.some((item: any) => item.sellingPrice > 0) && (
                                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Fulfillment Value</p>
                                            {request.items
                                                .filter((item: any) => item.itemStatus === 'APPROVED' || item.itemStatus === 'PARTIALLY_FULFILLED')
                                                .map((item: any) => (
                                                    <div key={item.id} className="flex justify-between text-[10px] font-bold text-slate-700 mb-1">
                                                        <span>{item.assetName} × {item.approvedQuantity - (item.fulfilledQuantity || 0)}</span>
                                                        <span className="text-primary-600 font-black">
                                                            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
                                                                item.sellingPrice * (item.approvedQuantity - (item.fulfilledQuantity || 0))
                                                            )}
                                                        </span>
                                                    </div>
                                                ))}
                                            <div className="border-t border-slate-200 mt-2 pt-2 flex justify-between">
                                                <span className="text-[10px] font-black text-slate-700 uppercase">Total</span>
                                                <span className="text-sm font-black text-primary-600">
                                                    {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
                                                        request.items
                                                            .filter((item: any) => item.itemStatus === 'APPROVED' || item.itemStatus === 'PARTIALLY_FULFILLED')
                                                            .reduce((sum: number, item: any) => sum + item.sellingPrice * (item.approvedQuantity - (item.fulfilledQuantity || 0)), 0)
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                    <button
                                        onClick={handleFulfill}
                                        disabled={isFulfilling || !sourceBranchId}
                                        className="w-full h-14 bg-primary-500 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] hover:bg-primary-600 transition-all shadow-xl shadow-primary-500/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:shadow-none"
                                    >
                                        {isFulfilling ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Truck className="w-5 h-5" /> Process Fulfillment <ArrowRight className="w-4 h-4" /></>}
                                    </button>
                                </div>
                            )}

                            {!canReview && !canFulfill && (
                                <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200 text-center">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] leading-relaxed">
                                        This request is in <span className="text-slate-900 font-black">{request.status?.replace(/_/g, ' ')}</span> status. No further admin actions required.
                                    </p>
                                </div>
                            )}

                            <div className="pt-6">
                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">
                                    Request UID: {request.id} &bull; Created {new Date(request.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default RequestReviewDetail;
