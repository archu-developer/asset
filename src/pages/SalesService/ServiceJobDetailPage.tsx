import { useState } from 'react';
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
    IndianRupee,
    AlertCircle,
    CheckCircle2,
    Stethoscope,
    Gavel,
    History,
    MoreHorizontal,
    Box,
    RotateCcw,
    Trash2,
    CheckCircle
} from 'lucide-react';
import {
    useGetJobByIdQuery,
    useUpdateStatusMutation,
    useSubmitInspectionMutation,
    useSubmitDecisionMutation
} from '../../store/services/serviceJobService';
import { cn } from '../../utils/cn';
import { toast } from 'react-hot-toast';

const ServiceJobDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const jobId = parseInt(id || '0');
    const { data: job, isLoading, isError } = useGetJobByIdQuery(jobId, { skip: !id });

    const [updateStatus] = useUpdateStatusMutation();
    const [submitInspection] = useSubmitInspectionMutation();
    const [submitDecision] = useSubmitDecisionMutation();

    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form States
    const [inspectionData, setInspectionData] = useState({
        inspectionNotes: '',
        rootCause: '',
        diagnosis: ''
    });

    const [decisionRemarks, setDecisionRemarks] = useState('');
    const [replacementSerial, setReplacementSerial] = useState('');

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Requested': return 'text-slate-600 bg-slate-100 border-slate-200';
            case 'Received': return 'text-primary-600 bg-primary-50 border-primary-100';
            case 'Inspecting': return 'text-orange-600 bg-orange-50 border-orange-100';
            case 'DecisionPending': return 'text-purple-600 bg-purple-50 border-purple-100';
            case 'Approved': return 'text-blue-600 bg-blue-50 border-blue-100';
            case 'Rejected': return 'text-red-600 bg-red-50 border-red-100';
            case 'Replaced': return 'text-indigo-600 bg-indigo-50 border-indigo-100';
            case 'Scrapped': return 'text-gray-600 bg-gray-50 border-gray-100';
            case 'Returned': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
            case 'Completed': return 'text-green-600 bg-green-50 border-green-100';
            default: return 'text-slate-800 bg-slate-50 border-slate-100';
        }
    };

    const handleStatusTransition = async (newStatus: number, remarks: string) => {
        setIsSubmitting(true);
        try {
            await updateStatus({ id: jobId, body: { newStatus, remarks } }).unwrap();
            toast.success(`Job status updated to ${remarks}`);
        } catch (err: any) {
            toast.error(err.data?.message || 'Failed to update status');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleInspectionSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await submitInspection({ id: jobId, body: inspectionData }).unwrap();
            toast.success('Inspection submitted');
        } catch (err: any) {
            toast.error(err.data?.message || 'Failed to submit inspection');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDecision = async (decision: string) => {
        if (decision === 'REPLACED' && !replacementSerial) {
            toast.error('Replacement serial number is required');
            return;
        }

        setIsSubmitting(true);
        try {
            await submitDecision({
                id: jobId,
                body: {
                    decision,
                    remarks: decisionRemarks,
                    replacement: decision === 'REPLACED' ? { serialNumber: replacementSerial } : undefined
                }
            }).unwrap();
            toast.success(`Job ${decision.toLowerCase()} successfully`);
        } catch (err: any) {
            toast.error(err.data?.message || 'Failed to process decision');
        } finally {
            setIsSubmitting(false);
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
        <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">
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

                <div className="flex items-center gap-3">
                    {job.status === 'Requested' && (
                        <button
                            disabled={isSubmitting}
                            onClick={() => handleStatusTransition(1, 'Received')}
                            className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all disabled:opacity-50 flex items-center gap-2"
                        >
                            <Box className="w-4 h-4" /> Receive Unit
                        </button>
                    )}
                    {job.status === 'Received' && (
                        <button
                            disabled={isSubmitting}
                            onClick={() => handleStatusTransition(2, 'Inspecting')}
                            className="bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all disabled:opacity-50 flex items-center gap-2"
                        >
                            <Stethoscope className="w-4 h-4" /> Start Inspection
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Main Info Column */}
                <div className="lg:col-span-8 space-y-6">
                    {/* Workflow Panels */}
                    {job.status === 'Inspecting' && (
                        <div className="bg-white rounded-3xl border-2 border-orange-100 shadow-lg overflow-hidden animate-slide-up">
                            <div className="p-6 border-b border-orange-50 bg-orange-50/30 flex items-center justify-between">
                                <h3 className="text-[11px] font-black text-orange-700 uppercase tracking-[0.3em] flex items-center gap-2">
                                    <Stethoscope className="w-4 h-4" /> Technical Inspection Panel
                                </h3>
                            </div>
                            <form onSubmit={handleInspectionSubmit} className="p-6 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Inspection Notes</label>
                                        <textarea
                                            required
                                            value={inspectionData.inspectionNotes}
                                            onChange={e => setInspectionData({ ...inspectionData, inspectionNotes: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all placeholder:text-slate-400 min-h-[100px]"
                                            placeholder="What did you observe during inspection?"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Root Cause</label>
                                        <textarea
                                            required
                                            value={inspectionData.rootCause}
                                            onChange={e => setInspectionData({ ...inspectionData, rootCause: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all placeholder:text-slate-400 min-h-[100px]"
                                            placeholder="What is the root cause of the failure?"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Final Diagnosis (Optional)</label>
                                    <input
                                        type="text"
                                        value={inspectionData.diagnosis}
                                        onChange={e => setInspectionData({ ...inspectionData, diagnosis: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all placeholder:text-slate-400"
                                        placeholder="Final technical verdict"
                                    />
                                </div>
                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-2xl text-[11px] font-black uppercase tracking-wider transition-all shadow-md shadow-orange-200"
                                    >
                                        Submit Inspection & Request Decision
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {job.status === 'DecisionPending' && (
                        <div className="bg-white rounded-3xl border-2 border-purple-100 shadow-lg overflow-hidden animate-slide-up">
                            <div className="p-6 border-b border-purple-50 bg-purple-50/30">
                                <h3 className="text-[11px] font-black text-purple-700 uppercase tracking-[0.3em] flex items-center gap-2">
                                    <Gavel className="w-4 h-4" /> Decision Panel
                                </h3>
                            </div>
                            <div className="p-6 space-y-6">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Decision Remarks</label>
                                    <textarea
                                        value={decisionRemarks}
                                        onChange={e => setDecisionRemarks(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold min-h-[80px]"
                                        placeholder="Add any reasoning or remarks for this decision..."
                                    />
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <button
                                        onClick={() => handleDecision('APPROVED')}
                                        className="flex flex-col items-center gap-3 p-4 rounded-2xl border-2 border-blue-50 bg-blue-50/20 hover:bg-blue-50 hover:border-blue-200 transition-all group"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                                            <CheckCircle2 className="w-5 h-5" />
                                        </div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-blue-700">Approve Warranty</span>
                                    </button>

                                    <button
                                        onClick={() => handleDecision('REJECTED')}
                                        className="flex flex-col items-center gap-3 p-4 rounded-2xl border-2 border-red-50 bg-red-50/20 hover:bg-red-50 hover:border-red-200 transition-all group"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 group-hover:scale-110 transition-transform">
                                            <AlertCircle className="w-5 h-5" />
                                        </div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-red-700">Reject Claim</span>
                                    </button>

                                    <button
                                        onClick={() => handleDecision('SCRAPPED')}
                                        className="flex flex-col items-center gap-3 p-4 rounded-2xl border-2 border-slate-50 bg-slate-50/20 hover:bg-slate-50 hover:border-slate-200 transition-all group"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 group-hover:scale-110 transition-transform">
                                            <Trash2 className="w-5 h-5" />
                                        </div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-700">Scrap Unit</span>
                                    </button>

                                    <div className="col-span-1">
                                        <div className="space-y-2">
                                            <input
                                                type="text"
                                                placeholder="Replacement Serial #"
                                                value={replacementSerial}
                                                onChange={e => setReplacementSerial(e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold"
                                            />
                                            <button
                                                onClick={() => handleDecision('REPLACED')}
                                                className="w-full flex items-center justify-center gap-2 p-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-md shadow-indigo-100"
                                            >
                                                <RotateCcw className="w-4 h-4" />
                                                <span className="text-[10px] font-black uppercase tracking-widest">Replace</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {(['Approved', 'Rejected', 'Replaced', 'Returned'].includes(job.status)) && (
                        <div className="bg-white rounded-3xl border-2 border-emerald-100 shadow-lg overflow-hidden animate-slide-up">
                            <div className="p-6 border-b border-emerald-50 bg-emerald-50/30 flex items-center justify-between">
                                <h3 className="text-[11px] font-black text-emerald-700 uppercase tracking-[0.3em] flex items-center gap-2">
                                    <RotateCcw className="w-4 h-4" /> Return & Finalization
                                </h3>
                            </div>
                            <div className="p-6 flex items-center gap-4">
                                {job.status !== 'Returned' && job.status !== 'Completed' && (
                                    <button
                                        disabled={isSubmitting}
                                        onClick={() => handleDecision('RETURNED')}
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-3"
                                    >
                                        <ArrowLeft className="w-5 h-5 rotate-180" /> Dispatch Back to Branch
                                    </button>
                                )}
                                {job.status === 'Returned' && (
                                    <button
                                        disabled={isSubmitting}
                                        onClick={() => handleDecision('COMPLETED')}
                                        className="flex-1 bg-slate-900 hover:bg-black text-white px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all shadow-lg shadow-slate-200 flex items-center justify-center gap-3"
                                    >
                                        <CheckCircle className="w-5 h-5" /> Close Service Protocol
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Job Metadata */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                            <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Job Metadata</h3>
                            <button className="text-slate-400 hover:text-slate-600"><MoreHorizontal className="w-4 h-4" /></button>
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
                        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="space-y-6">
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
                            </div>
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        <Shield className="w-3.5 h-3.5 text-blue-500" />
                                        Warranty
                                    </label>
                                    <p className="text-xs font-bold text-slate-900">{job.warrantyProvider || 'No Warranty'}</p>
                                    <p className="text-[10px] text-slate-500 font-black uppercase">{job.warrantyEndDate ? `Ends: ${formatDate(job.warrantyEndDate)}` : ''}</p>
                                </div>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500" />
                                        Insurance
                                    </label>
                                    <p className="text-xs font-bold text-slate-900">{job.insuranceProvider || 'No Insurance'}</p>
                                    <p className="text-[10px] text-slate-500 font-black uppercase">{job.insuranceEndDate ? `Ends: ${formatDate(job.insuranceEndDate)}` : ''}</p>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                                        Failure Category
                                    </label>
                                    <p className="text-sm font-black text-red-700">{job.failureCategory?.replace(/([A-Z])/g, ' $1').trim()}</p>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Physical Condition</label>
                                    <p className="text-xs font-bold text-slate-700">{job.physicalCondition || '—'}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Extended Technical Info */}
                    {(job.inspectionNotes || job.rootCause) && (
                        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                                <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Inspection Reports</h3>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Inspection Notes</label>
                                    <p className="text-sm font-bold text-slate-800 bg-slate-50 p-4 rounded-2xl border border-slate-100">{job.inspectionNotes}</p>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Root Cause</label>
                                    <p className="text-sm font-bold text-orange-800 bg-orange-50/50 p-4 rounded-2xl border border-orange-100">{job.rootCause}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Decision Data */}
                    {job.decision && (
                        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                                <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Service Decision</h3>
                            </div>
                            <div className="p-6 space-y-6">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Final Decision</label>
                                        <p className="text-lg font-black text-primary-600">{job.decision}</p>
                                    </div>
                                    <div className="text-right space-y-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Decision Date</label>
                                        <p className="text-sm font-black text-slate-900">{formatDate(job.decisionDate)}</p>
                                    </div>
                                </div>
                                {job.decisionRemarks && (
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Decision Remarks</label>
                                        <p className="text-sm font-bold text-slate-700 italic">"{job.decisionRemarks}"</p>
                                    </div>
                                )}
                                {job.replacementAssetId && (
                                    <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-indigo-600 rounded-lg text-white">
                                                <RotateCcw className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-indigo-700 uppercase tracking-widest">Replacement Asset Issued</p>
                                                <p className="text-sm font-black text-indigo-900">Serial: {job.replacementSerialNumber}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Complaint & Diagnosis */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                            <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Client Complaint</h3>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    <FileText className="w-3.5 h-3.5 text-primary-500" />
                                    Reported Issue
                                </label>
                                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                                    <p className="text-sm font-bold text-slate-800 leading-relaxed">{job.complaint}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Audit Trail / Status Timeline */}
                    {job.logs && job.logs.length > 0 && (
                        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
                                <History className="w-4 h-4 text-slate-400" />
                                <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Job History & Audit Trail</h3>
                            </div>
                            <div className="p-6">
                                <div className="space-y-0">
                                    {job.logs.map((log, index) => (
                                        <div key={index} className="flex gap-4">
                                            <div className="flex flex-col items-center">
                                                <div className={cn(
                                                    "w-3 h-3 rounded-full border-2 shrink-0 mt-1",
                                                    index === 0 ? "bg-primary-500 border-primary-500" : "bg-white border-slate-300"
                                                )} />
                                                {index < job.logs.length - 1 && (
                                                    <div className="w-px flex-1 bg-slate-200 my-1" />
                                                )}
                                            </div>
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
                                <span className="text-xs font-black text-slate-900 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">{job.claimType}</span>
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

                            {job.closedDate && (
                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        <CheckCircle2 className="w-3 h-3" /> Closed
                                    </span>
                                    <span className="text-[11px] font-bold text-emerald-600">{formatDate(job.closedDate)}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Cost Summary */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
                        <div className="flex items-center justify-between">
                            <h4 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Cost Summary</h4>
                            <div className="p-1 px-2 rounded-md bg-emerald-50 text-[9px] font-black text-emerald-600 uppercase tracking-tighter">Settlement OK</div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-600">Labor Charges</span>
                                <span className="text-sm font-black text-slate-900 flex items-center gap-1">
                                    <IndianRupee className="w-3 h-3 text-slate-400" />{job.laborCharges.toLocaleString()}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-600">Parts Total</span>
                                <span className="text-sm font-black text-slate-900 flex items-center gap-1">
                                    <IndianRupee className="w-3 h-3 text-slate-400" />{job.partsTotal.toLocaleString()}
                                </span>
                            </div>
                            <div className="h-px bg-slate-100" />
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-black text-slate-900 uppercase">Total Amount</span>
                                <span className="text-lg font-black text-primary-600 flex items-center gap-1">
                                    <IndianRupee className="w-4 h-4" />{job.totalCost.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Protocol Info */}
                    <div className="bg-slate-900 rounded-3xl p-6 space-y-4 shadow-xl shadow-slate-200">
                        <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">System Identity</h4>
                        <div>
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Internal Reference</p>
                            <p className="text-2xl font-black text-white font-mono tracking-wider">{job.protocolNumber}</p>
                        </div>
                        <div className="h-px bg-slate-700" />
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Audit Trail</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ServiceJobDetailPage;
