import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, AlertTriangle, ShieldCheck, Clock } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useGetAMCContractsQuery } from '../../store/api/amcApiSlice';

const getAMCStyle = (endDate: string | null) => {
    if (!endDate) return { row: '', badge: 'bg-slate-100 text-slate-600' };
    const today = new Date();
    const end = new Date(endDate);
    const diffDays = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { row: 'bg-red-50 border-l-4 border-red-400', badge: 'bg-red-100 text-red-700 border-red-200', label: 'Expired' };
    if (diffDays <= 30) return { row: 'bg-yellow-50 border-l-4 border-yellow-400', badge: 'bg-yellow-100 text-yellow-700 border-yellow-200', label: `${diffDays}d left` };
    return { row: '', badge: 'bg-emerald-100 text-emerald-700 border-emerald-200', label: `${diffDays}d left` };
};

const AMCList = () => {
    const navigate = useNavigate();
    const [search, setSearch] = useState('');

    const { data: amcContracts, isLoading } = useGetAMCContractsQuery(undefined);

    const filtered = amcContracts?.filter((a: any) =>
        a.amcNumber?.toLowerCase().includes(search.toLowerCase()) ||
        a.assetCode?.toLowerCase().includes(search.toLowerCase()) ||
        a.assetName?.toLowerCase().includes(search.toLowerCase()) ||
        a.vendorName?.toLowerCase().includes(search.toLowerCase())
    ) || [];

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
    const fmtCurrency = (amount: number) => amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }) || '—';

    const expiredCount = filtered.filter((a: any) => {
        if (!a.amcEndDate) return false;
        return new Date(a.amcEndDate) < new Date();
    }).length;
    const expiringCount = filtered.filter((a: any) => {
        if (!a.amcEndDate) return false;
        const diffDays = Math.ceil((new Date(a.amcEndDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
        return diffDays >= 0 && diffDays <= 30;
    }).length;

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">AMC Contracts</h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-primary-500" />
                        Annual Maintenance Contracts
                    </p>
                </div>
                <button
                    onClick={() => navigate('/maintenance/amc/create')}
                    className="flex items-center gap-2 px-5 h-10 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-lg shadow-slate-900/10"
                >
                    <Plus className="w-4 h-4" /> New AMC
                </button>
            </div>

            {/* Alert Badges */}
            {(expiredCount > 0 || expiringCount > 0) && (
                <div className="flex flex-wrap gap-3">
                    {expiredCount > 0 && (
                        <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                            <span className="text-xs font-black text-red-700">{expiredCount} Expired</span>
                        </div>
                    )}
                    {expiringCount > 0 && (
                        <div className="flex items-center gap-2 px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <Clock className="w-4 h-4 text-yellow-600" />
                            <span className="text-xs font-black text-yellow-700">{expiringCount} Expiring in 30 days</span>
                        </div>
                    )}
                </div>
            )}

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search by AMC number, asset, vendor..."
                    className="ent-input pl-10 w-full"
                />
            </div>

            {/* Content */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <ShieldCheck className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">No AMC contracts found</p>
                </div>
            ) : (
                <div className="ent-table-container hidden md:block">
                    <table className="ent-table">
                        <thead>
                            <tr>
                                <th>AMC Number</th>
                                <th>Asset Code</th>
                                <th>Asset Name</th>
                                <th>Vendor</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th className="text-right">Amount</th>
                                <th className="text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((a: any) => {
                                const style = getAMCStyle(a.amcEndDate);
                                return (
                                    <tr key={a.id} className={cn('hover:bg-slate-50/50 transition-colors', style.row)}>
                                        <td className="font-mono text-xs font-bold text-slate-900">{a.amcNumber}</td>
                                        <td className="text-xs font-mono text-slate-600">{a.assetCode || '—'}</td>
                                        <td className="text-xs font-bold text-slate-800">{a.assetName || '—'}</td>
                                        <td className="text-xs text-slate-600">{a.vendorName || '—'}</td>
                                        <td className="text-xs text-slate-600">{fmtDate(a.amcStartDate)}</td>
                                        <td className="text-xs text-slate-600">{fmtDate(a.amcEndDate)}</td>
                                        <td className="text-xs text-right font-bold text-slate-800">{fmtCurrency(a.amcAmount)}</td>
                                        <td className="text-center">
                                            <div className="flex flex-col items-center gap-1">
                                                <span className={cn('ent-badge', a.status === 'Active' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200')}>
                                                    {a.status || 'Active'}
                                                </span>
                                                {style.label && (
                                                    <span className={cn('ent-badge text-[9px]', style.badge)}>{style.label}</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Mobile */}
            {!isLoading && filtered.length > 0 && (
                <div className="md:hidden space-y-3">
                    {filtered.map((a: any) => {
                        const style = getAMCStyle(a.amcEndDate);
                        return (
                            <div key={a.id} className={cn('ent-card p-4', style.row)}>
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">{a.assetName}</p>
                                        <p className="text-[10px] font-mono text-slate-400">{a.amcNumber}</p>
                                    </div>
                                    {style.label && <span className={cn('ent-badge', style.badge)}>{style.label}</span>}
                                </div>
                                <div className="grid grid-cols-2 gap-1 text-xs text-slate-600">
                                    <p><span className="text-slate-400">Vendor: </span>{a.vendorName}</p>
                                    <p><span className="text-slate-400">Amount: </span>{fmtCurrency(a.amcAmount)}</p>
                                    <p><span className="text-slate-400">Start: </span>{fmtDate(a.amcStartDate)}</p>
                                    <p><span className="text-slate-400">End: </span>{fmtDate(a.amcEndDate)}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default AMCList;
