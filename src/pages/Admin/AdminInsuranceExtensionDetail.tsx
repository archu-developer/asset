import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, CheckCircle, XCircle, Clock, CreditCard, FileText } from 'lucide-react';
import { useGetInsuranceExtensionByIdQuery, useReviewInsuranceExtensionMutation } from '../../store/api/insuranceExtensionApiSlice';

const AdminInsuranceExtensionDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const requestId = parseInt(id || '0');

    const { data: request, isLoading } = useGetInsuranceExtensionByIdQuery(requestId);
    const [reviewRequest, { isLoading: isReviewing }] = useReviewInsuranceExtensionMutation();

    const [remarks, setRemarks] = useState('');
    const [premiumAmount, setPremiumAmount] = useState('');

    const handleReview = async (decision: 'APPROVED' | 'REJECTED') => {
        if (!remarks.trim() && decision === 'REJECTED') {
            alert('Please provide remarks when rejecting.');
            return;
        }
        try {
            await reviewRequest({
                id: requestId,
                decision,
                reviewRemarks: remarks,
                premiumAmount: premiumAmount ? parseFloat(premiumAmount) : undefined,
            }).unwrap();
            navigate('/admin/insurance-extensions');
        } catch {
            alert('Failed to process review.');
        }
    };

    if (isLoading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-700">Loading...</div>
        </div>
    );

    if (!request) return <div className="text-center py-16 text-slate-400">Request not found</div>;

    const isPending = request.status === 'SUBMITTED';

    const statusIcon = request.status === 'APPROVED' ? (
        <CheckCircle className="w-5 h-5 text-emerald-500" />
    ) : request.status === 'REJECTED' ? (
        <XCircle className="w-5 h-5 text-red-500" />
    ) : (
        <Clock className="w-5 h-5 text-amber-500" />
    );

    return (
        <div className="space-y-8 animate-fade-in pb-12 max-w-3xl">
            <div>
                <button onClick={() => navigate('/admin/insurance-extensions')}
                    className="flex items-center gap-2 text-slate-800 hover:text-primary-500 transition-colors font-bold text-xs uppercase tracking-widest mb-4">
                    <ArrowLeft className="w-4 h-4" /> Back to Insurance Extensions
                </button>
                <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">{request.requestNumber}</h1>
                    <div className="flex items-center gap-1.5">
                        {statusIcon}
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">{request.status}</span>
                    </div>
                </div>
                <p className="text-[11px] text-slate-600 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-primary-500" /> Insurance Extension Request Review
                </p>
            </div>

            {/* Asset & Branch Info */}
            <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Request Details</h3>
                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Asset</p>
                        <p className="text-[13px] font-black text-slate-900">{request.assetName}</p>
                        <p className="text-[11px] font-mono text-primary-600 font-bold">SN: {request.serialNumber}</p>
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Branch</p>
                        <p className="text-[13px] font-black text-slate-900">{request.branchName}</p>
                        <p className="text-[11px] text-slate-500 font-bold">By: {request.requestedByName}</p>
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Current Insurance Expiry</p>
                        <p className={`text-[13px] font-black ${request.currentInsuranceEndDate && new Date(request.currentInsuranceEndDate) < new Date() ? 'text-red-600' : 'text-slate-900'}`}>
                            {request.currentInsuranceEndDate ? new Date(request.currentInsuranceEndDate).toLocaleDateString() : 'N/A'}
                        </p>
                        {request.currentPolicyNumber && (
                            <p className="text-[11px] font-mono text-slate-500">#{request.currentPolicyNumber}</p>
                        )}
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Requested New Expiry</p>
                        <p className="text-[13px] font-black text-emerald-700">{new Date(request.requestedNewEndDate).toLocaleDateString()}</p>
                        {request.newPolicyNumber && (
                            <p className="text-[11px] font-mono text-slate-500">#{request.newPolicyNumber}</p>
                        )}
                    </div>
                </div>
            </section>

            {/* Payment & Provider Info */}
            <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <CreditCard className="w-4 h-4" /> Payment & Coverage Details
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
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Notes from Branch</p>
                            <p className="text-[12px] text-slate-700 font-bold bg-slate-50 rounded-xl p-4 border border-slate-100">{request.notes}</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Admin Review Section */}
            {isPending ? (
                <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <FileText className="w-4 h-4" /> Admin Decision
                    </h3>
                    <div className="mb-4">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Premium Amount (₹) *</label>
                        <input
                            type="number"
                            placeholder="Enter the premium amount received..."
                            value={premiumAmount}
                            onChange={e => setPremiumAmount(e.target.value)}
                            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300"
                        />
                        <p className="text-[10px] text-slate-400 font-bold mt-1">Enter the actual premium received before approving.</p>
                    </div>
                    <textarea
                        value={remarks}
                        onChange={e => setRemarks(e.target.value)}
                        placeholder="Review remarks (required for rejection)..."
                        rows={3}
                        className="w-full border border-slate-200 rounded-xl p-4 text-[12px] font-bold text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-primary-300 mb-6"
                    />
                    <div className="flex gap-4">
                        <button
                            onClick={() => handleReview('APPROVED')}
                            disabled={isReviewing}
                            className="flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-black uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50">
                            <CheckCircle className="w-4 h-4" /> Approve & Extend Insurance
                        </button>
                        <button
                            onClick={() => handleReview('REJECTED')}
                            disabled={isReviewing}
                            className="flex items-center gap-2 px-6 py-3 bg-red-100 hover:bg-red-200 text-red-700 text-[11px] font-black uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50">
                            <XCircle className="w-4 h-4" /> Reject Request
                        </button>
                    </div>
                </section>
            ) : (
                <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <FileText className="w-4 h-4" /> Review Decision
                    </h3>
                    <div className={`rounded-xl p-5 border ${request.status === 'APPROVED' ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
                        <div className="flex items-center gap-2 mb-2">
                            {request.status === 'APPROVED' ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-red-600" />}
                            <span className={`text-[11px] font-black uppercase tracking-widest ${request.status === 'APPROVED' ? 'text-emerald-700' : 'text-red-700'}`}>
                                {request.status === 'APPROVED' ? 'Insurance Extended Successfully' : 'Request Rejected'}
                            </span>
                        </div>
                        {request.reviewRemarks && (
                            <p className="text-[11px] text-slate-600 font-bold">{request.reviewRemarks}</p>
                        )}
                        <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase tracking-widest">
                            By {request.reviewedByName} · {request.reviewedAt ? new Date(request.reviewedAt).toLocaleDateString() : ''}
                        </p>
                    </div>
                </section>
            )}
        </div>
    );
};

export default AdminInsuranceExtensionDetail;
