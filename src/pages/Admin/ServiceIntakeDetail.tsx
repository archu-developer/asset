import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    CheckCircle, XCircle, Loader2,
    ArrowLeft, Package, RefreshCw, Info,
    ShieldCheck, Activity, AlertCircle, ArrowRight,
    Camera, Wrench, UserCheck, Clock
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { getImageUrl } from '../../utils/imageUrl';
import { useToast } from '../../context/ToastContext';
import {
    useGetIntakeByIdQuery,
    useReviewIntakeMutation,
    useReplaceIntakeMutation,
    useUpdateRepairStatusMutation,
    useAssignTechnicianMutation,
    useUpdateOnSiteRepairMutation,
    useGetTechniciansQuery,
} from '../../store/api/serviceIntakeApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { useGetAssetUnitsQuery } from '../../store/api/assetLifecycleApiSlice';
import SearchableSelect from '../../components/common/SearchableSelect';

const statusColors: Record<string, string> = {
    DRAFT: 'bg-slate-100 text-slate-600',
    SUBMITTED: 'bg-blue-50 text-blue-600 border-blue-100',
    UNDER_REVIEW: 'bg-amber-50 text-amber-600 border-amber-100',
    APPROVED: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    PARTIALLY_APPROVED: 'bg-teal-50 text-teal-600 border-teal-100',
    REJECTED: 'bg-red-50 text-red-600 border-red-100',
    REPLACED: 'bg-green-50 text-green-700 border-green-100',
    PARTIALLY_REPLACED: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    CANCELLED: 'bg-gray-50 text-gray-500 border-gray-100',
    IN_PROGRESS: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    COMPLETED: 'bg-green-50 text-green-700 border-green-100',
};

const ServiceIntakeDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { addToast } = useToast();

    const { data: intake, isLoading, isError } = useGetIntakeByIdQuery(Number(id));
    const { data: branches } = useGetBranchesQuery();
    const [reviewIntake, { isLoading: isReviewing }] = useReviewIntakeMutation();
    const [replaceIntake, { isLoading: isReplacing }] = useReplaceIntakeMutation();
    const [updateRepairStatus, { isLoading: isUpdatingRepair }] = useUpdateRepairStatusMutation();
    const [assignTechnician, { isLoading: isAssigningTech }] = useAssignTechnicianMutation();
    const [updateOnSiteRepair, { isLoading: isUpdatingOnSite }] = useUpdateOnSiteRepairMutation();
    const { data: technicians } = useGetTechniciansQuery();

    const [sourceBranchId, setSourceBranchId] = useState<number | null>(null);
    const [reviewData, setReviewData] = useState<Record<number, {
        approved: number;
        inspectionNotes: string;
        warrantyCovered: boolean;
        insuranceCovered: boolean;
        adminRemarks: string;
        serviceType: string;
    }>>({});
    const [selectedUnits, setSelectedUnits] = useState<Record<number, number[]>>({});

    const { data: availableUnits } = useGetAssetUnitsQuery(
        { branchId: sourceBranchId || 0, status: 'Available' },
        { skip: !sourceBranchId }
    );

    // Initialize review data when intake loads
    useEffect(() => {
        if (intake) {
            const initial: Record<number, any> = {};
            intake.items?.forEach((item: any) => {
                initial[item.id] = {
                    approved: item.approvedQuantity || item.damagedQuantity,
                    inspectionNotes: item.inspectionNotes ?? '',
                    warrantyCovered: item.warrantyCovered ?? false,
                    insuranceCovered: item.insuranceCovered ?? false,
                    adminRemarks: item.adminRemarks ?? '',
                    serviceType: item.serviceType ?? 'REPLACEMENT',
                };
            });
            setReviewData(initial);

            // Set default source branch for replacement if needed
            if (branches && !sourceBranchId) {
                const otherBranches = branches.filter((b: any) => b.id !== intake.branchId);
                setSourceBranchId(otherBranches?.[0]?.id || null);
            }
        }
    }, [intake, branches]);

    const handleReview = async (action: 'approve' | 'reject') => {
        if (!intake) return;
        try {
            const items = intake.items.map((item: any) => ({
                itemId: item.id,
                approvedQuantity: action === 'reject' ? 0 : (reviewData[item.id]?.approved ?? item.damagedQuantity),
                inspectionNotes: reviewData[item.id]?.inspectionNotes ?? '',
                warrantyCovered: reviewData[item.id]?.warrantyCovered ?? false,
                insuranceCovered: reviewData[item.id]?.insuranceCovered ?? false,
                adminRemarks: reviewData[item.id]?.adminRemarks ?? '',
                serviceType: reviewData[item.id]?.serviceType ?? 'REPLACEMENT',
            }));

            await reviewIntake({
                id: intake.id,
                decision: action === 'reject' ? 'REJECTED' : 'APPROVED',
                reviewRemarks: action === 'reject' ? 'Intake rejected by admin' : 'Inspected and approved for replacement',
                items,
            }).unwrap();

            addToast(`Intake ${action === 'reject' ? 'rejected' : 'approved'} successfully`, 'success');
            navigate('/admin/service-intakes');
        } catch (err: any) {
            addToast(err?.data?.message || 'Review failed', 'error');
        }
    };

    const handleReplace = async () => {
        if (!intake || !sourceBranchId) {
            addToast('Please select a source branch', 'warning');
            return;
        }
        try {
            const items = intake.items
                .filter((item: any) => item.itemStatus === 'REPLACE' || item.itemStatus === 'PARTIALLY_REPLACED' || item.itemStatus === 'APPROVED')
                .map((item: any) => ({
                    itemId: item.id,
                    quantity: (item.approvedQuantity || 0) - (item.replacedQuantity || 0),
                    assetUnitIds: selectedUnits[item.id] || []
                }))
                .filter((i: any) => i.quantity > 0);

            if (items.length === 0) {
                addToast('No pending items to replace', 'warning');
                return;
            }

            await replaceIntake({ id: intake.id, sourceBranchId, items }).unwrap();
            addToast('Assets replaced — stock transferred successfully', 'success');
            navigate('/admin/service-intakes');
        } catch (err: any) {
            addToast(err?.data?.message || 'Replacement failed', 'error');
        }
    };

    if (isLoading) {
        return (
            <div className="h-[60vh] flex flex-col items-center justify-center gap-4 text-slate-400">
                <Loader2 className="w-10 h-10 animate-spin text-primary-500" />
                <p className="text-sm font-black uppercase tracking-[0.2em]">Loading intake details...</p>
            </div>
        );
    }

    if (isError || !intake) {
        return (
            <div className="h-[60vh] flex flex-col items-center justify-center gap-4 text-slate-400">
                <AlertCircle className="w-10 h-10 text-red-400" />
                <p className="text-sm font-black uppercase tracking-[0.2em]">Intake not found</p>
                <button onClick={() => navigate('/admin/service-intakes')} className="text-xs font-bold text-primary-500 hover:underline">Back to list</button>
            </div>
        );
    }

    const canReview = intake.status === 'SUBMITTED' || intake.status === 'UNDER_REVIEW';
    const hasReplacementItems = intake.items?.some((i: any) => !i.serviceType || i.serviceType === 'REPLACEMENT');
    const canReplace = (intake.status === 'APPROVED' || intake.status === 'PARTIALLY_APPROVED' || intake.status === 'PARTIALLY_REPLACED') && hasReplacementItems;

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header / Nav */}
            <div className="flex flex-wrap items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/admin/service-intakes')}
                        className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
                    >
                        <ArrowLeft className="w-5 h-5 text-slate-600" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-black text-slate-900 tracking-tight">{intake.intakeNumber}</h1>
                            <span className={cn("text-[10px] font-black uppercase px-2.5 py-1 rounded-full border shadow-sm", statusColors[intake.status])}>
                                {intake.status?.replace(/_/g, ' ')}
                            </span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                            {intake.branchName} &middot; Priority: <span className={cn(
                                intake.priority === 'URGENT' ? 'text-amber-600' : intake.priority === 'CRITICAL' ? 'text-red-600' : 'text-slate-600'
                            )}>{intake.priority}</span>
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {canReview && (
                        <>
                            <button onClick={() => handleReview('approve')} disabled={isReviewing} className="h-11 px-6 bg-emerald-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95">
                                {isReviewing ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle className="w-4 h-4" /> Approve Intake</>}
                            </button>
                            <button onClick={() => handleReview('reject')} disabled={isReviewing} className="h-11 px-6 bg-red-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-700 transition-all flex items-center gap-2 shadow-lg shadow-red-500/20 active:scale-95">
                                <XCircle className="w-4 h-4" /> Reject
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="flex flex-col lg:grid lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-8">
                    {/* General Info */}
                    <div className="ent-card p-4 sm:p-6 md:p-8 bg-white space-y-6">
                        <div className="flex items-center gap-2 border-b border-slate-50 pb-4">
                            <Info className="w-4 h-4 text-primary-500" />
                            <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em]">Intake Information</h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Created Date</p>
                                <p className="text-sm font-bold text-slate-900">{new Date(intake.createdAt).toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Reported By</p>
                                <p className="text-sm font-bold text-slate-900 break-words">{intake.reportedByEmail || intake.reportedByName || 'Branch User'}</p>
                            </div>
                            <div className="sm:col-span-2 md:col-span-1">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
                                <p className="text-sm font-black text-primary-500">{intake.status?.replace(/_/g, ' ')}</p>
                            </div>
                        </div>

                        {intake.notes && (
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Technical Description / Notes</p>
                                <p className="text-sm text-slate-800 leading-relaxed font-medium">{intake.notes}</p>
                            </div>
                        )}
                    </div>

                    {/* Items to Review/Replace */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="text-sm font-black text-slate-950 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Package className="w-4 h-4 text-primary-500" />
                                Damaged Assets & Inspection
                            </h3>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{intake.items?.length || 0} ITEMS TOTAL</span>
                        </div>

                        {intake.items?.map((item: any) => (
                            <div key={item.id} className="ent-card p-4 sm:p-6 md:p-8 bg-white space-y-6 hover:border-slate-300 transition-colors group">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center group-hover:bg-primary-50 group-hover:border-primary-100 transition-colors shrink-0">
                                            <Activity className="w-6 h-6 text-slate-400 group-hover:text-primary-500" />
                                        </div>
                                        <div>
                                            <p className="text-base font-black text-slate-900 leading-tight">{item.assetName || `Asset #${item.assetMasterId}`}</p>
                                            <p className="text-[11px] font-bold text-slate-500 mt-1 tracking-tight flex items-center gap-2 flex-wrap">
                                                <span>PN: <span className="text-slate-900">{item.assetNumber}</span> &middot; CAT: <span className="text-primary-600">{item.failureCategory}</span>
                                                {item.damagedSerialNumber && <> &middot; S/N: <span className="text-red-600 font-mono">{item.damagedSerialNumber}</span></>}</span>
                                                {(item.serviceType || reviewData[item.id]?.serviceType) && (
                                                    <span className={cn("text-[9px] font-black uppercase px-2 py-0.5 rounded-full border",
                                                        (item.serviceType || reviewData[item.id]?.serviceType) === 'REPLACEMENT' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                                        (item.serviceType || reviewData[item.id]?.serviceType) === 'REPAIR_RETURN' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                        'bg-blue-50 text-blue-600 border-blue-100'
                                                    )}>
                                                        {(item.serviceType || reviewData[item.id]?.serviceType)?.replace(/_/g, ' ')}
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="w-full sm:w-auto px-6 py-3 bg-red-50 border border-red-100 rounded-2xl text-center">
                                        <p className="text-[9px] font-black text-red-400 uppercase tracking-widest mb-0.5">Damaged Qty</p>
                                        <p className="text-2xl font-black text-red-600 leading-none">{item.damagedQuantity}</p>
                                    </div>
                                </div>

                                {item.damageDescription && (
                                    <div className="flex gap-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100 mb-4">
                                        <AlertCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                        <p className="text-[13px] text-slate-600 font-medium italic">"{item.damageDescription}"</p>
                                    </div>
                                )}

                                {item.transferImages && item.transferImages.length > 0 && (
                                    <div className="mb-6 space-y-3">
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                                            <Camera className="w-3 h-3" /> Original Share / Transfer Condition (First Shared)
                                        </p>
                                        <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-100">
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
                                    </div>
                                )}

                                {canReview ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-6 border-t border-slate-50">
                                        <div className="col-span-full space-y-2">
                                            <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest ml-1">Service Type</label>
                                            <div className="flex flex-wrap gap-2">
                                                {[
                                                    { value: 'REPLACEMENT', label: 'Replacement', color: 'rose' },
                                                    { value: 'REPAIR_RETURN', label: 'Repair & Return', color: 'amber' },
                                                    { value: 'ONSITE_REPAIR', label: 'On-Site Repair', color: 'blue' },
                                                ].map((opt) => {
                                                    const isActive = (reviewData[item.id]?.serviceType || 'REPLACEMENT') === opt.value;
                                                    return (
                                                        <button
                                                            key={opt.value}
                                                            type="button"
                                                            onClick={() => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], serviceType: opt.value } })}
                                                            className={cn(
                                                                "px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest border transition-all",
                                                                isActive
                                                                    ? opt.color === 'rose' ? 'bg-rose-600 text-white border-rose-600 shadow-lg shadow-rose-500/20'
                                                                    : opt.color === 'amber' ? 'bg-amber-600 text-white border-amber-600 shadow-lg shadow-amber-500/20'
                                                                    : 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/20'
                                                                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                                            )}
                                                        >
                                                            {opt.label}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest ml-1">Approve for Replacement</label>
                                            <input
                                                type="number"
                                                min={0}
                                                max={item.damagedQuantity}
                                                value={reviewData[item.id]?.approved ?? item.damagedQuantity}
                                                onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], approved: Number(e.target.value) } })}
                                                className="ent-input h-11 w-full text-base font-black text-slate-900"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest ml-1">Inspection Notes</label>
                                            <input
                                                type="text"
                                                value={reviewData[item.id]?.inspectionNotes ?? ''}
                                                onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], inspectionNotes: e.target.value } })}
                                                className="ent-input h-11 w-full text-sm font-bold"
                                                placeholder="Technical findings..."
                                            />
                                        </div>
                                        <div className="space-y-2 sm:col-span-2 lg:col-span-1">
                                            <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest ml-1">Admin Remarks</label>
                                            <input
                                                type="text"
                                                value={reviewData[item.id]?.adminRemarks ?? ''}
                                                onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], adminRemarks: e.target.value } })}
                                                className="ent-input h-11 w-full text-sm font-bold"
                                                placeholder="Final decision notes..."
                                            />
                                        </div>
                                        <div className="flex items-center gap-6 pt-2 col-span-full">
                                            <label className="flex items-center gap-3 cursor-pointer group/check">
                                                <div className={cn(
                                                    "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                                                    reviewData[item.id]?.warrantyCovered ? "bg-emerald-500 border-emerald-500 shadow-lg shadow-emerald-500/20" : "bg-white border-slate-200"
                                                )}>
                                                    <input
                                                        type="checkbox"
                                                        className="hidden"
                                                        checked={reviewData[item.id]?.warrantyCovered}
                                                        onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], warrantyCovered: e.target.checked } })}
                                                    />
                                                    {reviewData[item.id]?.warrantyCovered && <ShieldCheck className="w-4 h-4 text-white" />}
                                                </div>
                                                <span className="text-[11px] font-black text-slate-600 uppercase tracking-widest">Warranty Benefit</span>
                                            </label>

                                            <label className="flex items-center gap-3 cursor-pointer group/check">
                                                <div className={cn(
                                                    "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                                                    reviewData[item.id]?.insuranceCovered ? "bg-blue-500 border-blue-500 shadow-lg shadow-blue-500/20" : "bg-white border-slate-200"
                                                )}>
                                                    <input
                                                        type="checkbox"
                                                        className="hidden"
                                                        checked={reviewData[item.id]?.insuranceCovered}
                                                        onChange={(e) => setReviewData({ ...reviewData, [item.id]: { ...reviewData[item.id], insuranceCovered: e.target.checked } })}
                                                    />
                                                    {reviewData[item.id]?.insuranceCovered && <ShieldCheck className="w-4 h-4 text-white" />}
                                                </div>
                                                <span className="text-[11px] font-black text-slate-600 uppercase tracking-widest">Insurance Claim</span>
                                            </label>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-slate-100">
                                        <div className="px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Approved</p>
                                            <p className="text-base font-black text-slate-900">{item.approvedQuantity || 0}</p>
                                        </div>
                                        <div className="px-4 py-2 bg-emerald-50 rounded-xl border border-emerald-100">
                                            <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mb-0.5">Replaced Qty</p>
                                            <p className="text-base font-black text-emerald-700">{item.replacedQuantity || 0}</p>
                                        </div>
                                        <div className="col-span-2 flex items-center gap-2">
                                            {item.warrantyCovered && <span className="bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-xl text-[10px] font-black border border-emerald-200">WARRANTY</span>}
                                            {item.insuranceCovered && <span className="bg-blue-100 text-blue-700 px-3 py-1.5 rounded-xl text-[10px] font-black border border-blue-200">INSURANCE</span>}
                                            <span className={cn("font-black uppercase px-3 py-1.5 rounded-xl text-[10px] border shadow-sm ml-auto", statusColors[item.itemStatus] || 'bg-slate-50 text-slate-600 border-slate-200')}>
                                                {item.itemStatus?.replace(/_/g, ' ')}
                                            </span>
                                        </div>
                                        {(item.inspectionNotes || item.adminRemarks) && (
                                            <div className="col-span-full space-y-2 mt-2">
                                                {item.inspectionNotes && <p className="text-xs text-slate-500 italic"><span className="font-bold uppercase text-[9px] tracking-widest not-italic text-slate-400 mr-2">Inspection:</span> {item.inspectionNotes}</p>}
                                                {item.adminRemarks && <p className="text-xs text-slate-500 italic"><span className="font-bold uppercase text-[9px] tracking-widest not-italic text-slate-400 mr-2">Remarks:</span> {item.adminRemarks}</p>}
                                            </div>
                                        )}

                                        {/* Replacement Unit Picker - only for REPLACEMENT service type */}
                                        {canReplace && (!item.serviceType || item.serviceType === 'REPLACEMENT') && (item.approvedQuantity - item.replacedQuantity > 0) && (
                                            <div className="col-span-full pt-4 border-t border-slate-50 mt-2">
                                                <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest mb-3 flex items-center gap-2">
                                                    <RefreshCw className="w-3 h-3 text-emerald-600" /> Select Replacement Units (Serialized)
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {availableUnits?.filter((u: any) => u.assetMasterId === item.assetMasterId).map((unit: any) => {
                                                        const isSelected = selectedUnits[item.id]?.includes(unit.id);
                                                        const maxSelectable = item.approvedQuantity - item.replacedQuantity;
                                                        const limitReached = (selectedUnits[item.id]?.length || 0) >= maxSelectable;
                                                        return (
                                                            <button
                                                                key={unit.id}
                                                                disabled={limitReached && !isSelected}
                                                                onClick={() => {
                                                                    const current = selectedUnits[item.id] || [];
                                                                    if (isSelected) {
                                                                        setSelectedUnits({ ...selectedUnits, [item.id]: current.filter(uid => uid !== unit.id) });
                                                                    } else if (current.length < maxSelectable) {
                                                                        setSelectedUnits({ ...selectedUnits, [item.id]: [...current, unit.id] });
                                                                    } else {
                                                                        addToast(`Maximum ${maxSelectable} units can be selected`, 'warning');
                                                                    }
                                                                }}
                                                                className={cn(
                                                                    "px-3 py-2 rounded-xl text-[11px] font-black transition-all border",
                                                                    isSelected
                                                                        ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-500/20"
                                                                        : limitReached
                                                                            ? "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed"
                                                                            : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300"
                                                                )}
                                                            >
                                                                {unit.serialNumber}
                                                            </button>
                                                        );
                                                    })}
                                                    {(!availableUnits?.some((u: any) => u.assetMasterId === item.assetMasterId)) && (
                                                        <p className="text-[10px] text-slate-400 font-bold italic">No available serialized stock in selected branch.</p>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {/* Repair & Return Workflow Panel */}
                                        {item.serviceType === 'REPAIR_RETURN' && (
                                            <div className="col-span-full pt-4 border-t border-amber-100 mt-2">
                                                <div className="bg-amber-50/50 p-6 rounded-2xl border border-amber-100 space-y-4">
                                                    <p className="text-[10px] font-black text-amber-700 uppercase tracking-widest flex items-center gap-2">
                                                        <Wrench className="w-3 h-3" /> Repair & Return Workflow
                                                    </p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {(item.itemStatus === 'REPLACE' || item.itemStatus === 'PENDING') && (
                                                            <button
                                                                disabled={isUpdatingRepair}
                                                                onClick={async () => {
                                                                    try {
                                                                        await updateRepairStatus({ intakeId: intake.id, itemId: item.id, status: 'IN_REPAIR', repairNotes: '' }).unwrap();
                                                                        addToast('Marked as In Repair', 'success');
                                                                    } catch (err: any) { addToast(err?.data?.message || 'Failed', 'error'); }
                                                                }}
                                                                className="px-4 py-2 bg-amber-600 text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-amber-700 transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20"
                                                            >
                                                                {isUpdatingRepair ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wrench className="w-3 h-3" />} Mark In Repair
                                                            </button>
                                                        )}
                                                        {item.itemStatus === 'IN_REPAIR' && (
                                                            <button
                                                                disabled={isUpdatingRepair}
                                                                onClick={async () => {
                                                                    try {
                                                                        await updateRepairStatus({ intakeId: intake.id, itemId: item.id, status: 'REPAIRED', repairNotes: '' }).unwrap();
                                                                        addToast('Marked as Repaired', 'success');
                                                                    } catch (err: any) { addToast(err?.data?.message || 'Failed', 'error'); }
                                                                }}
                                                                className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
                                                            >
                                                                {isUpdatingRepair ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />} Mark Repaired
                                                            </button>
                                                        )}
                                                        {item.itemStatus === 'REPAIRED' && (
                                                            <button
                                                                disabled={isUpdatingRepair}
                                                                onClick={async () => {
                                                                    try {
                                                                        await updateRepairStatus({ intakeId: intake.id, itemId: item.id, status: 'RETURNED', repairNotes: '' }).unwrap();
                                                                        addToast('Marked as Returned to Branch', 'success');
                                                                    } catch (err: any) { addToast(err?.data?.message || 'Failed', 'error'); }
                                                                }}
                                                                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20"
                                                            >
                                                                {isUpdatingRepair ? <Loader2 className="w-3 h-3 animate-spin" /> : <ArrowRight className="w-3 h-3" />} Return to Branch
                                                            </button>
                                                        )}
                                                        {item.itemStatus === 'RETURNED' && (
                                                            <span className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-xl text-[11px] font-black uppercase tracking-widest border border-emerald-200 flex items-center gap-2">
                                                                <CheckCircle className="w-3 h-3" /> Returned to Branch
                                                            </span>
                                                        )}
                                                    </div>
                                                    {item.itemStatus !== 'REPLACE' && item.itemStatus !== 'PENDING' && (
                                                        <div className="flex flex-wrap gap-4 text-[10px] font-bold text-amber-700">
                                                            <span>Status: <span className="font-black">{item.itemStatus?.replace(/_/g, ' ')}</span></span>
                                                            {item.sentForRepairDate && <span>Sent: {new Date(item.sentForRepairDate).toLocaleDateString()}</span>}
                                                            {item.repairCompletedDate && <span>Repaired: {new Date(item.repairCompletedDate).toLocaleDateString()}</span>}
                                                            {item.returnedDate && <span>Returned: {new Date(item.returnedDate).toLocaleDateString()}</span>}
                                                        </div>
                                                    )}
                                                    {item.repairNotes && (
                                                        <p className="text-xs text-amber-700 italic mt-2">
                                                            <span className="font-bold uppercase text-[9px] tracking-widest not-italic text-amber-500 mr-2">Repair Notes:</span>
                                                            {item.repairNotes}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {/* On-Site Repair Workflow Panel */}
                                        {item.serviceType === 'ONSITE_REPAIR' && (
                                            <div className="col-span-full pt-4 border-t border-blue-100 mt-2">
                                                <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 space-y-4">
                                                    <p className="text-[10px] font-black text-blue-700 uppercase tracking-widest flex items-center gap-2">
                                                        <UserCheck className="w-3 h-3" /> On-Site Repair Workflow
                                                    </p>

                                                    {(!item.technicianId && item.itemStatus !== 'TECHNICIAN_ASSIGNED' && item.itemStatus !== 'ONSITE_IN_PROGRESS' && item.itemStatus !== 'ONSITE_COMPLETED') && (
                                                        <div className="space-y-4">
                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                                <div className="space-y-2">
                                                                    <label className="text-[10px] font-black text-blue-700 uppercase tracking-widest ml-1">Assign Technician</label>
                                                                    <select
                                                                        className="ent-input h-11 w-full text-sm font-bold"
                                                                        defaultValue=""
                                                                        id={`tech-select-${item.id}`}
                                                                    >
                                                                        <option value="">Select technician...</option>
                                                                        {technicians?.map((t: any) => (
                                                                            <option key={t.id} value={t.id}>{t.name} — {t.specialization || 'General'}</option>
                                                                        ))}
                                                                    </select>
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <label className="text-[10px] font-black text-blue-700 uppercase tracking-widest ml-1">Scheduled Visit Date</label>
                                                                    <input
                                                                        type="date"
                                                                        className="ent-input h-11 w-full text-sm font-bold"
                                                                        id={`visit-date-${item.id}`}
                                                                    />
                                                                </div>
                                                            </div>
                                                            <div className="space-y-2">
                                                                <label className="text-[10px] font-black text-blue-700 uppercase tracking-widest ml-1">Technician Notes</label>
                                                                <textarea
                                                                    className="ent-input w-full text-sm font-bold min-h-[60px]"
                                                                    placeholder="Instructions for the technician..."
                                                                    id={`tech-notes-${item.id}`}
                                                                />
                                                            </div>
                                                            <button
                                                                disabled={isAssigningTech}
                                                                onClick={async () => {
                                                                    const techId = (document.getElementById(`tech-select-${item.id}`) as HTMLSelectElement)?.value;
                                                                    const visitDate = (document.getElementById(`visit-date-${item.id}`) as HTMLInputElement)?.value;
                                                                    if (!techId) { addToast('Please select a technician', 'warning'); return; }
                                                                    try {
                                                                        await assignTechnician({ intakeId: intake.id, itemId: item.id, technicianId: Number(techId), scheduledVisitDate: visitDate || null }).unwrap();
                                                                        addToast('Technician assigned successfully', 'success');
                                                                    } catch (err: any) { addToast(err?.data?.message || 'Assignment failed', 'error'); }
                                                                }}
                                                                className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20"
                                                            >
                                                                {isAssigningTech ? <Loader2 className="w-3 h-3 animate-spin" /> : <UserCheck className="w-3 h-3" />} Assign Technician
                                                            </button>
                                                        </div>
                                                    )}

                                                    {item.technicianId && (
                                                        <div className="space-y-4">
                                                            <div className="flex flex-wrap gap-4 text-[10px] font-bold text-blue-700">
                                                                {item.technicianName && <span>Technician: <span className="font-black">{item.technicianName}</span></span>}
                                                                {item.scheduledVisitDate && <span><Clock className="w-3 h-3 inline mr-1" />Scheduled: {new Date(item.scheduledVisitDate).toLocaleDateString()}</span>}
                                                                <span>Status: <span className="font-black">{item.itemStatus?.replace(/_/g, ' ')}</span></span>
                                                            </div>
                                                            <div className="flex flex-wrap gap-2">
                                                                {item.itemStatus === 'TECHNICIAN_ASSIGNED' && (
                                                                    <button
                                                                        disabled={isUpdatingOnSite}
                                                                        onClick={async () => {
                                                                            try {
                                                                                await updateOnSiteRepair({ intakeId: intake.id, itemId: item.id, status: 'ONSITE_IN_PROGRESS', technicianNotes: '' }).unwrap();
                                                                                addToast('Repair started', 'success');
                                                                            } catch (err: any) { addToast(err?.data?.message || 'Failed', 'error'); }
                                                                        }}
                                                                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-500/20"
                                                                    >
                                                                        {isUpdatingOnSite ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wrench className="w-3 h-3" />} Start Repair
                                                                    </button>
                                                                )}
                                                                {item.itemStatus === 'ONSITE_IN_PROGRESS' && (
                                                                    <button
                                                                        disabled={isUpdatingOnSite}
                                                                        onClick={async () => {
                                                                            try {
                                                                                await updateOnSiteRepair({ intakeId: intake.id, itemId: item.id, status: 'ONSITE_COMPLETED', technicianNotes: '' }).unwrap();
                                                                                addToast('Repair completed', 'success');
                                                                            } catch (err: any) { addToast(err?.data?.message || 'Failed', 'error'); }
                                                                        }}
                                                                        className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
                                                                    >
                                                                        {isUpdatingOnSite ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />} Complete Repair
                                                                    </button>
                                                                )}
                                                                {item.itemStatus === 'ONSITE_COMPLETED' && (
                                                                    <span className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-xl text-[11px] font-black uppercase tracking-widest border border-emerald-200 flex items-center gap-2">
                                                                        <CheckCircle className="w-3 h-3" /> Repair Completed
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {item.technicianNotes && (
                                                                <p className="text-xs text-blue-700 italic">
                                                                    <span className="font-bold uppercase text-[9px] tracking-widest not-italic text-blue-500 mr-2">Tech Notes:</span>
                                                                    {item.technicianNotes}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Sidebar Actions */}
                <div className="space-y-8">
                    {/* Status Tracking */}
                    <div className="ent-card p-4 sm:p-6 md:p-8 bg-slate-900 text-white space-y-6 shadow-2xl shadow-slate-900/40">
                        <div className="flex items-center gap-2 border-b border-white/10 pb-4">
                            <Activity className="w-4 h-4 text-primary-400" />
                            <h2 className="text-xs font-black uppercase tracking-[0.2em]">Workflow Engine</h2>
                        </div>

                        <div className="space-y-6">
                            <div className="flex gap-4">
                                <div className="relative">
                                    <div className={cn("w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black z-10 relative",
                                        intake.status !== 'DRAFT' ? "bg-primary-500 text-white" : "bg-slate-800 text-slate-500")}>1</div>
                                    <div className="absolute top-6 left-1/2 -translate-x-1/2 w-0.5 h-10 bg-slate-800" />
                                </div>
                                <div>
                                    <p className="text-xs font-black uppercase tracking-widest">Submission</p>
                                    <p className="text-[10px] font-bold text-slate-400 mt-0.5">Reported by branch user</p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="relative">
                                    <div className={cn("w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black z-10 relative",
                                        (intake.status !== 'DRAFT' && intake.status !== 'SUBMITTED') ? "bg-primary-500 text-white" : "bg-slate-800 text-slate-500")}>2</div>
                                    <div className="absolute top-6 left-1/2 -translate-x-1/2 w-0.5 h-10 bg-slate-800" />
                                </div>
                                <div>
                                    <p className="text-xs font-black uppercase tracking-widest">Admin Review</p>
                                    <p className="text-[10px] font-bold text-slate-400 mt-0.5">Inspection & Validation</p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="relative">
                                    <div className={cn("w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black z-10 relative",
                                        (intake.status === 'REPLACED' || intake.status === 'PARTIALLY_REPLACED') ? "bg-emerald-500 text-white" : "bg-slate-800 text-slate-500")}>3</div>
                                </div>
                                <div>
                                    <p className="text-xs font-black uppercase tracking-widest">Fulfillment</p>
                                    <p className="text-[10px] font-bold text-slate-400 mt-0.5">Asset Replacement Dispatch</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Replacement Panel - only for REPLACEMENT type items */}
                    {hasReplacementItems && (canReplace || intake.status === 'REPLACED' || intake.status === 'PARTIALLY_REPLACED') && (
                        <div className="ent-card p-4 sm:p-6 md:p-8 bg-white space-y-6">
                            <div className="flex items-center gap-2 border-b border-slate-50 pb-4">
                                <RefreshCw className="w-4 h-4 text-emerald-600" />
                                <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em]">Asset Fulfillment</h2>
                            </div>

                            {canReplace ? (
                                <div className="space-y-6">
                                    <SearchableSelect
                                        label="Source Hub (Origin)"
                                        options={branches?.filter((b: any) => b.id !== intake.branchId).map((b: any) => ({
                                            id: b.id,
                                            label: `${b.name} (${b.code})`,
                                            subLabel: b.organizationType || ''
                                        })) || []}
                                        value={sourceBranchId || ''}
                                        onChange={(val) => setSourceBranchId(Number(val))}
                                        placeholder="Select source..."
                                    />

                                    <button
                                        onClick={handleReplace}
                                        disabled={isReplacing || !sourceBranchId}
                                        className="w-full h-12 bg-emerald-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 shadow-lg shadow-emerald-500/20 active:scale-[0.98] disabled:opacity-50"
                                    >
                                        {isReplacing ? <Loader2 className="w-5 h-5 animate-spin" /> : <><RefreshCw className="w-5 h-5" /> Execute Replacement <ArrowRight className="w-4 h-4" /></>}
                                    </button>

                                    <div className="flex gap-2 p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/50">
                                        <AlertCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                                        <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-tight leading-relaxed">
                                            Executing this will automatically adjust inventory levels and create stock movement audit trails.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100 flex items-center gap-3">
                                        <CheckCircle className="w-5 h-5 shrink-0" />
                                        <p className="text-xs font-bold uppercase tracking-widest">Replacement Complete</p>
                                    </div>
                                    <p className="text-xs text-slate-500 italic font-medium">All approved assets have been successfully swapped and inventory reconciled.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
export default ServiceIntakeDetail;
