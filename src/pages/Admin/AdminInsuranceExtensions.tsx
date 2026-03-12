import { useState } from 'react';
import { Shield, CheckCircle, XCircle, Clock, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useGetAllInsuranceExtensionsQuery } from '../../store/api/insuranceExtensionApiSlice';

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    SUBMITTED: { label: 'Pending Review', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: <Clock className="w-3 h-3" /> },
    APPROVED: { label: 'Approved', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <CheckCircle className="w-3 h-3" /> },
    REJECTED: { label: 'Rejected', color: 'bg-red-100 text-red-700 border-red-200', icon: <XCircle className="w-3 h-3" /> },
};

const AdminInsuranceExtensions = () => {
    const navigate = useNavigate();
    const [filter, setFilter] = useState('SUBMITTED');
    const { data: requests, isLoading } = useGetAllInsuranceExtensionsQuery(filter || undefined);

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Insurance Extensions</h1>
                <p className="text-[11px] text-slate-600 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-primary-500" /> Branch Insurance Extension Requests
                </p>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-2 flex-wrap">
                {['SUBMITTED', 'APPROVED', 'REJECTED', ''].map(s => (
                    <button key={s} onClick={() => setFilter(s)}
                        className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${filter === s ? 'bg-primary-500 text-white border-primary-500' : 'bg-white text-slate-600 border-slate-200 hover:border-primary-300'}`}>
                        {s || 'All'}
                    </button>
                ))}
            </div>

            {isLoading ? (
                <div className="text-center py-16 text-[10px] font-black uppercase tracking-widest text-slate-400">Loading...</div>
            ) : (requests?.length ?? 0) === 0 ? (
                <div className="bg-white rounded-[2rem] p-16 border border-dashed border-slate-200 text-center">
                    <Shield className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">No requests found</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {requests?.map((r: any) => {
                        const cfg = statusConfig[r.status] ?? statusConfig.SUBMITTED;
                        return (
                            <div key={r.id} onClick={() => navigate(`/admin/insurance-extensions/${r.id}`)}
                                className="bg-white rounded-2xl border border-slate-100 p-6 flex items-center gap-6 cursor-pointer hover:border-primary-200 hover:shadow-md transition-all group">
                                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
                                    <Shield className="w-5 h-5 text-primary-500" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 mb-1">
                                        <span className="text-[11px] font-black text-slate-900 font-mono">{r.requestNumber}</span>
                                        <span className={`flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full border ${cfg.color}`}>
                                            {cfg.icon} {cfg.label}
                                        </span>
                                    </div>
                                    <p className="text-[11px] font-bold text-slate-700 truncate">{r.assetName} — SN: {r.serialNumber}</p>
                                    <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                                        Branch: {r.branchName} · Requested by: {r.requestedByName}
                                    </p>
                                    <p className="text-[10px] text-slate-500 font-bold mt-0.5">
                                        Extend to: {new Date(r.requestedNewEndDate).toLocaleDateString()}
                                        {r.premiumAmount ? ` · Premium: ₹${r.premiumAmount.toLocaleString()}` : ''}
                                    </p>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className="text-[9px] font-bold text-slate-400 uppercase">{new Date(r.createdAt).toLocaleDateString()}</p>
                                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-primary-400 mt-2 ml-auto transition-colors" />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default AdminInsuranceExtensions;
