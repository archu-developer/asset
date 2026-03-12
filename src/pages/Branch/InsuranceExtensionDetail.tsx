import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, CheckCircle, XCircle, Clock, CreditCard, FileText } from 'lucide-react';
import { useGetInsuranceExtensionByIdQuery } from '../../store/api/insuranceExtensionApiSlice';

const InsuranceExtensionDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const requestId = parseInt(id || '0');
    const { data: request, isLoading } = useGetInsuranceExtensionByIdQuery(requestId);

    if (isLoading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-700">Loading...</div>
        </div>
    );

    if (!request) return (
        <div className="text-center py-16 text-slate-400 font-bold">Request not found.</div>
    );

    const statusIcon = request.status === 'APPROVED'
        ? <CheckCircle className="w-5 h-5 text-emerald-500" />
        : request.status === 'REJECTED'
        ? <XCircle className="w-5 h-5 text-red-500" />
        : <Clock className="w-5 h-5 text-amber-500" />;

    const statusLabel = request.status === 'APPROVED' ? 'Approved'
        : request.status === 'REJECTED' ? 'Rejected'
        : 'Under Review';

    const fmtDate = (d: string | null | undefined) =>
        d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

    return (
        <div className="space-y-8 animate-fade-in pb-12 max-w-3xl">
            <div>
                <button onClick={() => navigate('/branch/insurance-extensions')}
                    className="flex items-center gap-2 text-slate-800 hover:text-primary-500 transition-colors font-bold text-xs uppercase tracking-widest mb-4">
                    <ArrowLeft className="w-4 h-4" /> Back to Insurance Extensions
                </button>
                <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">{request.requestNumber}</h1>
                    <div className="flex items-center gap-1.5">
                        {statusIcon}
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">{statusLabel}</span>
                    </div>
                </div>
                <p className="text-[11px] text-slate-600 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-primary-500" /> Insurance Extension Request
                </p>
            </div>

            {/* Asset & Request Info */}
            <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Request Details</h3>
                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Asset</p>
                        <p className="text-[13px] font-black text-slate-900">{request.assetName}</p>
                        <p className="text-[11px] font-mono text-primary-600 font-bold">SN: {request.serialNumber}</p>
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Submitted By</p>
                        <p className="text-[13px] font-black text-slate-900">{request.requestedByName}</p>
                        <p className="text-[11px] text-slate-500 font-bold">{fmtDate(request.createdAt)}</p>
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Current Insurance Expiry</p>
                        <p className={`text-[13px] font-black ${request.currentInsuranceEndDate && new Date(request.currentInsuranceEndDate) < new Date() ? 'text-red-600' : 'text-slate-900'}`}>
                            {fmtDate(request.currentInsuranceEndDate)}
                        </p>
                        {request.currentPolicyNumber && (
                            <p className="text-[11px] font-mono text-slate-500">#{request.currentPolicyNumber}</p>
                        )}
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Requested New Expiry</p>
                        <p className="text-[13px] font-black text-emerald-700">{fmtDate(request.requestedNewEndDate)}</p>
                        {request.newPolicyNumber && (
                            <p className="text-[11px] font-mono text-slate-500">#{request.newPolicyNumber}</p>
                        )}
                    </div>
                </div>
            </section>

            {/* Provider & Notes */}
            {(request.insuranceProvider || request.premiumAmount != null || request.notes) && (
                <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <CreditCard className="w-4 h-4" /> Coverage Details
                    </h3>
                    <div className="grid grid-cols-2 gap-6">
                        {request.insuranceProvider && (
                            <div>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Insurance Provider</p>
                                <p className="text-[13px] font-black text-slate-900">{request.insuranceProvider}</p>
                            </div>
                        )}
                        {request.premiumAmount != null && (
                            <div>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Premium Amount</p>
                                <p className="text-[13px] font-black text-emerald-700">₹{request.premiumAmount.toLocaleString()}</p>
                            </div>
                        )}
                        {request.notes && (
                            <div className="col-span-2">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Notes</p>
                                <p className="text-[12px] text-slate-700 font-bold bg-slate-50 rounded-xl p-4 border border-slate-100">{request.notes}</p>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* Review Result */}
            {request.status !== 'SUBMITTED' && (
                <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <FileText className="w-4 h-4" /> Admin Decision
                    </h3>
                    <div className={`rounded-xl p-5 border ${request.status === 'APPROVED' ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
                        <div className="flex items-center gap-2 mb-2">
                            {request.status === 'APPROVED'
                                ? <CheckCircle className="w-4 h-4 text-emerald-600" />
                                : <XCircle className="w-4 h-4 text-red-600" />}
                            <span className={`text-[11px] font-black uppercase tracking-widest ${request.status === 'APPROVED' ? 'text-emerald-700' : 'text-red-700'}`}>
                                {request.status === 'APPROVED' ? 'Insurance Extended Successfully' : 'Request Rejected'}
                            </span>
                        </div>
                        {request.reviewRemarks && (
                            <p className="text-[11px] text-slate-600 font-bold mt-1">{request.reviewRemarks}</p>
                        )}
                        <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase tracking-widest">
                            By {request.reviewedByName} · {fmtDate(request.reviewedAt)}
                        </p>
                    </div>
                </section>
            )}

            {/* Pending badge */}
            {request.status === 'SUBMITTED' && (
                <section className="bg-amber-50 rounded-[2rem] p-6 border border-amber-200">
                    <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-amber-500 shrink-0" />
                        <div>
                            <p className="text-[11px] font-black text-amber-800 uppercase tracking-widest">Awaiting Admin Review</p>
                            <p className="text-[10px] text-amber-600 font-bold mt-0.5">Your request has been submitted and is pending admin approval.</p>
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
};

export default InsuranceExtensionDetail;
