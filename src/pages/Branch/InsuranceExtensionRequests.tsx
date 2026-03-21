import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, CheckCircle, XCircle, Clock, ChevronRight, Plus } from 'lucide-react';
import { useGetMyInsuranceExtensionsQuery } from '../../store/api/insuranceExtensionApiSlice';

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    SUBMITTED: { label: 'Under Review', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: <Clock className="w-3 h-3" /> },
    APPROVED: { label: 'Approved', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <CheckCircle className="w-3 h-3" /> },
    REJECTED: { label: 'Rejected', color: 'bg-red-100 text-red-700 border-red-200', icon: <XCircle className="w-3 h-3" /> },
};

const InsuranceExtensionRequests = () => {
    const navigate = useNavigate();
    const { data: requests, isLoading } = useGetMyInsuranceExtensionsQuery();
    const [filter, setFilter] = useState('SUBMITTED');

    const filtered = requests?.filter(r =>
        !filter || r.status === filter || r.requestNumber.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Insurance Extensions</h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-primary-500" />
                        My Insurance Extension Requests
                    </p>
                </div>
                <button
                    onClick={() => navigate('/branch/stock')}
                    className="flex items-center gap-2 px-5 h-10 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-lg shadow-slate-900/10"
                >
                    <Plus className="w-4 h-4" /> New Request
                </button>
            </div>

            {/* Filter bar */}
            <div className="flex gap-2 flex-wrap">
                {['SUBMITTED', 'APPROVED', 'REJECTED', ''].map(s => (
                    <button key={s} onClick={() => setFilter(s)}
                        className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${filter === s ? 'bg-primary-500 text-white border-primary-500' : 'bg-white text-slate-600 border-slate-200 hover:border-primary-300'}`}>
                        {s || 'All'}
                    </button>
                ))}
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : (filtered?.length ?? 0) === 0 ? (
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <Shield className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">No insurance extension requests found</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered?.map((r: any) => {
                        const cfg = statusConfig[r.status] ?? statusConfig.SUBMITTED;
                        return (
                            <div key={r.id} onClick={() => navigate(`/branch/insurance-extensions/${r.id}`)}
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
                                        Extend to: {new Date(r.requestedNewEndDate).toLocaleDateString()}
                                        {r.premiumAmount ? ` · ₹${r.premiumAmount.toLocaleString()}` : ''}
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

export default InsuranceExtensionRequests;
