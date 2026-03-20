import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetAssetUnitsQuery } from '../../store/api/assetLifecycleApiSlice';
import { cn } from '../../utils/cn';
import { Archive, Search, ChevronRight, AlertTriangle } from 'lucide-react';

const ReplacedAssetsPage = () => {
    const navigate = useNavigate();
    const [search, setSearch] = useState('');

    const { data: units, isLoading } = useGetAssetUnitsQuery({ status: 'Retired' });

    const filtered = (units ?? []).filter((u: any) =>
        u.serialNumber.toLowerCase().includes(search.toLowerCase()) ||
        u.assetName.toLowerCase().includes(search.toLowerCase()) ||
        u.assetNumber.toLowerCase().includes(search.toLowerCase()) ||
        u.branchName.toLowerCase().includes(search.toLowerCase())
    );

    const fmtDate = (d: string | null) =>
        d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            <div>
                <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <Archive className="w-6 h-6 text-red-500" />
                    Replaced / Retired Assets
                </h1>
                <p className="text-[10px] md:text-xs font-bold text-slate-500 mt-1">
                    {filtered.length} retired asset unit{filtered.length !== 1 ? 's' : ''}
                </p>
            </div>

            {/* Search */}
            <div className="ent-card p-4">
                <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search serial, asset, branch..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-slate-50"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="ent-card overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <Archive className="w-14 h-14 text-slate-200 mb-4" />
                        <p className="text-sm font-bold text-slate-400">No retired assets found</p>
                        <p className="text-xs text-slate-400 mt-1">Assets marked as Retired will appear here</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100">
                                    {['Serial Number', 'Asset', 'Branch', 'Purchase Type', 'Warranty', 'Insurance', 'Retired On', ''].map(h => (
                                        <th key={h} className="px-4 py-3 text-left text-[9px] font-black uppercase tracking-widest text-slate-500">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filtered.map((u: any) => (
                                    <tr key={u.id}
                                        onClick={() => navigate(`/lifecycle/units/${u.id}`)}
                                        className="hover:bg-red-50/30 cursor-pointer transition-colors group">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                                                <span className="text-xs font-black text-slate-900 font-mono">{u.serialNumber}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-xs font-bold text-slate-800">{u.assetName}</p>
                                            <p className="text-[10px] font-bold text-slate-400 font-mono">{u.assetNumber}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs text-slate-600">{u.branchName || '—'}</span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={cn("text-[10px] font-black px-2 py-0.5 rounded-full border",
                                                u.purchaseType === 'FullPurchase' ? 'bg-slate-100 text-slate-600 border-slate-200' :
                                                u.purchaseType === 'EMI' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                                                'bg-amber-100 text-amber-700 border-amber-200')}>
                                                {u.purchaseType}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[10px] text-slate-500">{u.warrantyProvider || '—'}</p>
                                            <p className="text-[10px] text-slate-400">{fmtDate(u.warrantyEndDate)}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[10px] text-slate-500">{u.insuranceProvider || '—'}</p>
                                            <p className="text-[10px] text-slate-400">{fmtDate(u.insuranceEndDate)}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[10px] text-slate-500">{fmtDate(u.createdAt)}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-red-400 transition-colors" />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReplacedAssetsPage;
