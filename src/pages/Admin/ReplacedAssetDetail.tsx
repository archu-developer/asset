import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, PackageX, Tag, Building2, CheckCircle, ShieldOff, FileText, AlertTriangle, ClipboardCheck, Calendar, Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useGetReplacedAssetsQuery } from '../../store/api/serviceIntakeApiSlice';

const failureCategoryColor: Record<string, string> = {
    AccidentalDamage: 'bg-red-50 text-red-700 border-red-200',
    ManufacturingDefect: 'bg-orange-50 text-orange-700 border-orange-200',
    WearAndTear: 'bg-amber-50 text-amber-700 border-amber-200',
    ElectricalFailure: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    SoftwareIssue: 'bg-blue-50 text-blue-700 border-blue-200',
    Other: 'bg-slate-50 text-slate-600 border-slate-200',
};

const ReplacedAssetDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { data: replacedAssets, isLoading } = useGetReplacedAssetsQuery();

    const record = replacedAssets?.find((r: any) => r.serviceIntakeItemId === Number(id));

    const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
            </div>
        );
    }

    if (!record) {
        return (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <PackageX className="w-12 h-12 text-slate-300" />
                <p className="text-sm font-bold text-slate-400">Replaced asset not found</p>
                <button onClick={() => navigate('/admin/replaced-assets')} className="text-xs font-bold text-primary-500 hover:underline">Back to list</button>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in pb-12 max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/admin/replaced-assets')} className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all">
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex-1">
                    <div className="flex items-center gap-3">
                        <h1 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight">{record.assetName}</h1>
                        <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-red-100 text-red-700 border border-red-200">Replaced</span>
                    </div>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">{record.assetNumber}</p>
                </div>
            </div>

            {/* Hero Card */}
            <div className="ent-card bg-gradient-to-br from-red-50 to-orange-50 border-red-100 p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                        <PackageX className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">Retired Asset Unit</h2>
                        <p className="text-[10px] text-slate-500 font-bold">This unit was replaced due to damage and returned to admin inventory</p>
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <div className="bg-white/80 rounded-xl p-4 border border-white">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Damaged Serial</p>
                        <p className="text-sm font-black text-red-600 font-mono flex items-center gap-1.5">
                            <Tag className="w-3.5 h-3.5" />
                            {record.damagedSerialNumber || '—'}
                        </p>
                    </div>
                    <div className="bg-white/80 rounded-xl p-4 border border-white">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Branch</p>
                        <p className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            {record.branchName}
                        </p>
                    </div>
                    <div className="bg-white/80 rounded-xl p-4 border border-white">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Intake Reference</p>
                        <p className="text-sm font-black text-primary-600 font-mono cursor-pointer hover:underline" onClick={() => navigate(`/admin/service-intakes/${record.serviceIntakeId}`)}>
                            {record.intakeNumber}
                        </p>
                    </div>
                    <div className="bg-white/80 rounded-xl p-4 border border-white">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Replaced On</p>
                        <p className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {fmtDate(record.replacedAt)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Failure & Inspection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="ent-card bg-white p-6 space-y-4">
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide">Failure Information</h3>
                    </div>
                    <div className="space-y-3">
                        <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Failure Category</p>
                            <span className={cn('ent-badge text-xs', failureCategoryColor[record.failureCategory] || failureCategoryColor.Other)}>
                                {record.failureCategory?.replace(/([A-Z])/g, ' $1').trim()}
                            </span>
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Damage Description</p>
                            <p className="text-sm text-slate-700">{record.damageDescription || 'No description provided'}</p>
                        </div>
                    </div>
                </div>

                <div className="ent-card bg-white p-6 space-y-4">
                    <div className="flex items-center gap-2">
                        <ClipboardCheck className="w-4 h-4 text-primary-500" />
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide">Inspection & Review</h3>
                    </div>
                    <div className="space-y-3">
                        <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Inspection Notes</p>
                            <p className="text-sm text-slate-700">{record.inspectionNotes || 'No inspection notes'}</p>
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Admin Remarks</p>
                            <p className="text-sm text-slate-700">{record.adminRemarks || 'No remarks'}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Coverage */}
            <div className="ent-card bg-white p-6 space-y-4">
                <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-500" />
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide">Coverage at Time of Replacement</h3>
                </div>
                <div className="flex flex-wrap gap-4">
                    <div className={cn(
                        "flex items-center gap-3 px-5 py-3 rounded-xl border-2",
                        record.warrantyCovered
                            ? "bg-emerald-50 border-emerald-200"
                            : "bg-slate-50 border-slate-200"
                    )}>
                        {record.warrantyCovered ? (
                            <CheckCircle className="w-5 h-5 text-emerald-600" />
                        ) : (
                            <ShieldOff className="w-5 h-5 text-slate-400" />
                        )}
                        <div>
                            <p className={cn("text-xs font-black uppercase tracking-widest", record.warrantyCovered ? "text-emerald-700" : "text-slate-500")}>
                                Warranty
                            </p>
                            <p className="text-[10px] text-slate-500">{record.warrantyCovered ? 'Covered under warranty' : 'Not covered'}</p>
                        </div>
                    </div>
                    <div className={cn(
                        "flex items-center gap-3 px-5 py-3 rounded-xl border-2",
                        record.insuranceCovered
                            ? "bg-blue-50 border-blue-200"
                            : "bg-slate-50 border-slate-200"
                    )}>
                        {record.insuranceCovered ? (
                            <CheckCircle className="w-5 h-5 text-blue-600" />
                        ) : (
                            <ShieldOff className="w-5 h-5 text-slate-400" />
                        )}
                        <div>
                            <p className={cn("text-xs font-black uppercase tracking-widest", record.insuranceCovered ? "text-blue-700" : "text-slate-500")}>
                                Insurance
                            </p>
                            <p className="text-[10px] text-slate-500">{record.insuranceCovered ? 'Covered under insurance' : 'Not covered'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReplacedAssetDetail;
