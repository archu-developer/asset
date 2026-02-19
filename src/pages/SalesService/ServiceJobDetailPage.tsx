import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Building2,
    Users,
    Car,
    Zap,
    FileText,
    Clock,
    Calendar,
    Shield,
    Wrench,
    IndianRupee,
    AlertCircle,
    CheckCircle2
} from 'lucide-react';
import { useGetJobByIdQuery } from '../../store/services/serviceJobService';
import { cn } from '../../utils/cn';

const ServiceJobDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { data: job, isLoading, isError } = useGetJobByIdQuery(parseInt(id || '0'), { skip: !id });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Requested': return 'text-slate-600 bg-slate-100 border-slate-200';
            case 'Received': return 'text-primary-600 bg-primary-50 border-primary-100';
            case 'Inspecting': return 'text-orange-600 bg-orange-50 border-orange-100';
            case 'Approved': return 'text-blue-600 bg-blue-50 border-blue-100';
            case 'Rejected': return 'text-red-600 bg-red-50 border-red-100';
            case 'Replaced': return 'text-purple-600 bg-purple-50 border-purple-100';
            case 'Scrapped': return 'text-gray-600 bg-gray-50 border-gray-100';
            case 'Returned': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
            case 'Completed': return 'text-green-600 bg-green-50 border-green-100';
            default: return 'text-slate-800 bg-slate-50 border-slate-100';
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center space-y-4">
                    <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin mx-auto" />
                    <p className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Loading Service Protocol...</p>
                </div>
            </div>
        );
    }

    if (isError || !job) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center space-y-4">
                    <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
                    <p className="text-sm font-bold text-slate-700">Service job not found.</p>
                    <button onClick={() => navigate('/service-jobs')} className="btn-primary px-6 py-2">
                        Back to Pipeline
                    </button>
                </div>
            </div>
        );
    }

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '—';
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/service-jobs')}
                        className="p-3 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-950 rounded-2xl shadow-sm border border-slate-200 transition-all active:scale-95"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                                {job.protocolNumber}
                            </h1>
                            <span className={cn(
                                "inline-flex items-center px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border",
                                getStatusColor(job.status)
                            )}>
                                {job.status}
                            </span>
                        </div>
                        <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1 flex items-center gap-2">
                            <Shield className="w-3.5 h-3.5 text-primary-500" />
                            Service Protocol / Job Detail
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Main Info Column */}
                <div className="lg:col-span-8 space-y-6">
                    {/* Job Metadata */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                            <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Job Metadata</h3>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    <Building2 className="w-3.5 h-3.5 text-primary-500" />
                                    Operational Branch
                                </label>
                                <p className="text-sm font-black text-slate-900">{job.branchName}</p>
                            </div>
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    <Users className="w-3.5 h-3.5 text-primary-500" />
                                    Customer
                                </label>
                                <p className="text-sm font-black text-slate-900">{job.customerName}</p>
                            </div>
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    <Car className="w-3.5 h-3.5 text-primary-500" />
                                    Vehicle
                                </label>
                                <p className="text-sm font-black text-slate-900">{job.vehicleNumber}</p>
                            </div>
                        </div>
                    </div>

                    {/* Asset Info */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                            <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Defective Asset Details</h3>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    <Zap className="w-3.5 h-3.5 text-primary-500" />
                                    Asset Code
                                </label>
                                <p className="text-sm font-black text-primary-600 font-mono">{job.assetCode}</p>
                            </div>
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    <FileText className="w-3.5 h-3.5 text-primary-500" />
                                    Serial Number
                                </label>
                                <p className="text-sm font-black text-slate-900 font-mono">{job.serialNumber}</p>
                            </div>
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                                    Failure Category
                                </label>
                                <p className="text-sm font-black text-red-700">{job.failureCategory?.replace(/([A-Z])/g, ' $1').trim()}</p>
                            </div>
                        </div>
                        <div className="px-6 pb-6">
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    Physical Condition
                                </label>
                                <p className="text-sm font-bold text-slate-700">{job.physicalCondition || '—'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Complaint & Diagnosis */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                            <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Complaint & Diagnosis</h3>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    <FileText className="w-3.5 h-3.5 text-primary-500" />
                                    Primary Complaint
                                </label>
                                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                                    <p className="text-sm font-bold text-slate-800 leading-relaxed">{job.complaint}</p>
                                </div>
                            </div>

                            {job.diagnosis && (
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        <Wrench className="w-3.5 h-3.5 text-orange-500" />
                                        Diagnosis
                                    </label>
                                    <div className="bg-orange-50/50 rounded-2xl p-5 border border-orange-100">
                                        <p className="text-sm font-bold text-slate-800 leading-relaxed">{job.diagnosis}</p>
                                    </div>
                                </div>
                            )}

                            {job.workDone && (
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                        Work Done
                                    </label>
                                    <div className="bg-emerald-50/50 rounded-2xl p-5 border border-emerald-100">
                                        <p className="text-sm font-bold text-slate-800 leading-relaxed">{job.workDone}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Audit Trail / Status Timeline */}
                    {job.logs && job.logs.length > 0 && (
                        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                                <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Status Timeline</h3>
                            </div>
                            <div className="p-6">
                                <div className="space-y-0">
                                    {job.logs.map((log, index) => (
                                        <div key={index} className="flex gap-4">
                                            {/* Timeline connector */}
                                            <div className="flex flex-col items-center">
                                                <div className={cn(
                                                    "w-3 h-3 rounded-full border-2 shrink-0 mt-1",
                                                    index === 0 ? "bg-primary-500 border-primary-500" : "bg-white border-slate-300"
                                                )} />
                                                {index < job.logs.length - 1 && (
                                                    <div className="w-px flex-1 bg-slate-200 my-1" />
                                                )}
                                            </div>
                                            {/* Content */}
                                            <div className="pb-6">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className={cn(
                                                        "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border",
                                                        getStatusColor(log.newStatus)
                                                    )}>
                                                        {log.newStatus}
                                                    </span>
                                                    {log.oldStatus !== log.newStatus && (
                                                        <span className="text-[10px] text-slate-400 font-bold">
                                                            from {log.oldStatus}
                                                        </span>
                                                    )}
                                                </div>
                                                {log.remarks && (
                                                    <p className="text-xs font-bold text-slate-700 mt-1">{log.remarks}</p>
                                                )}
                                                <p className="text-[10px] text-slate-400 font-bold mt-1 flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {formatDate(log.changedDate)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Status Card */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
                        <h4 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Quick Info</h4>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</span>
                                <span className={cn(
                                    "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border",
                                    getStatusColor(job.status)
                                )}>
                                    {job.status}
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Claim Type</span>
                                <span className="text-xs font-black text-slate-900">{job.claimType}</span>
                            </div>

                            <div className="h-px bg-slate-100" />

                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    <Calendar className="w-3 h-3" /> Reported
                                </span>
                                <span className="text-[11px] font-bold text-slate-800">{formatDate(job.reportedDate)}</span>
                            </div>

                            {job.promisedDate && (
                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        <Clock className="w-3 h-3" /> Promised
                                    </span>
                                    <span className="text-[11px] font-bold text-slate-800">{formatDate(job.promisedDate)}</span>
                                </div>
                            )}

                            {job.completedDate && (
                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        <CheckCircle2 className="w-3 h-3" /> Completed
                                    </span>
                                    <span className="text-[11px] font-bold text-emerald-600">{formatDate(job.completedDate)}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Cost Summary */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
                        <h4 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Cost Summary</h4>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-600">Labor Charges</span>
                                <span className="text-sm font-black text-slate-900 flex items-center gap-1">
                                    <IndianRupee className="w-3 h-3" />{job.laborCharges.toLocaleString()}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-600">Parts Total</span>
                                <span className="text-sm font-black text-slate-900 flex items-center gap-1">
                                    <IndianRupee className="w-3 h-3" />{job.partsTotal.toLocaleString()}
                                </span>
                            </div>
                            <div className="h-px bg-slate-100" />
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-black text-slate-900 uppercase">Total</span>
                                <span className="text-lg font-black text-primary-600 flex items-center gap-1">
                                    <IndianRupee className="w-4 h-4" />{job.totalCost.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Protocol Info */}
                    <div className="bg-slate-900 rounded-3xl p-6 space-y-4">
                        <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">Protocol ID</h4>
                        <p className="text-2xl font-black text-white font-mono tracking-wider">{job.protocolNumber}</p>
                        <div className="h-px bg-slate-700" />
                        <div className="flex items-center gap-2">
                            <Shield className="w-4 h-4 text-primary-400" />
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Service Protocol Active</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ServiceJobDetailPage;
