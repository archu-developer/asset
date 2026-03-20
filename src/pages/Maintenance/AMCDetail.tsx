import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, ShieldAlert, Pencil, IndianRupee, Calendar, Package, Building2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useGetAMCContractQuery } from '../../store/api/amcApiSlice';

const AMCDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const { data: amc, isLoading } = useGetAMCContractQuery(Number(id));

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
    const fmtCurrency = (amount: number) => amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }) || '—';

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!amc) {
        return (
            <div className="max-w-3xl mx-auto">
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <ShieldCheck className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">AMC contract not found</p>
                </div>
            </div>
        );
    }

    const isExpired = amc.daysUntilExpiry < 0;
    const isExpiringSoon = !isExpired && amc.daysUntilExpiry <= 30;

    return (
        <div className="max-w-3xl mx-auto space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/maintenance/amc')} className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all">
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex-1 min-w-0">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">AMC Contract</h1>
                    <p className="text-[11px] font-mono text-slate-500 mt-0.5">{amc.amcNumber}</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className={cn('ent-badge border', amc.status === 'Active' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200')}>
                        {amc.status}
                    </span>
                    {isExpired && <span className="ent-badge bg-red-100 text-red-700 border border-red-200">Expired</span>}
                    {isExpiringSoon && <span className="ent-badge bg-yellow-100 text-yellow-700 border border-yellow-200">{amc.daysUntilExpiry}d left</span>}
                    <button onClick={() => navigate(`/maintenance/amc/edit/${id}`)} className="flex items-center gap-2 px-4 h-9 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">
                        <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                    { label: 'AMC Amount', value: fmtCurrency(amc.amcAmount), icon: IndianRupee, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Start Date', value: fmtDate(amc.amcStartDate), icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'End Date', value: fmtDate(amc.amcEndDate), icon: Calendar, color: isExpired ? 'text-red-600' : isExpiringSoon ? 'text-yellow-600' : 'text-slate-600', bg: isExpired ? 'bg-red-50' : isExpiringSoon ? 'bg-yellow-50' : 'bg-slate-50' },
                    { label: 'Days Until Expiry', value: isExpired ? 'Expired' : `${amc.daysUntilExpiry} days`, icon: isExpired ? ShieldAlert : ShieldCheck, color: isExpired ? 'text-red-600' : isExpiringSoon ? 'text-yellow-600' : 'text-emerald-600', bg: isExpired ? 'bg-red-50' : isExpiringSoon ? 'bg-yellow-50' : 'bg-emerald-50' },
                ].map(stat => (
                    <div key={stat.label} className="ent-card p-4">
                        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center mb-3', stat.bg)}>
                            <stat.icon className={cn('w-4 h-4', stat.color)} />
                        </div>
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</p>
                        <p className="text-base font-black text-slate-900 mt-1">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Details */}
            <div className="ent-card p-6 space-y-5">
                <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-3">Contract Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                            <Package className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset</p>
                            <p className="text-sm font-bold text-slate-800 mt-0.5">{amc.assetName}</p>
                            {amc.serialNumber && <p className="text-[10px] font-mono text-slate-400">{amc.serialNumber}</p>}
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center shrink-0">
                            <Building2 className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vendor</p>
                            <p className="text-sm font-bold text-slate-800 mt-0.5">{amc.vendorName}</p>
                        </div>
                    </div>
                </div>

                {amc.notes && (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Notes</p>
                        <p className="text-sm text-slate-700">{amc.notes}</p>
                    </div>
                )}

                <div className="pt-2 border-t border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Created</p>
                    <p className="text-xs font-bold text-slate-600 mt-0.5">{fmtDate(amc.createdAt)}</p>
                </div>
            </div>
        </div>
    );
};

export default AMCDetail;
