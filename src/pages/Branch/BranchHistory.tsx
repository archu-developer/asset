import { useState } from 'react';
import { History, Search, Loader2, ArrowRight, Package, CheckCircle } from 'lucide-react';
import { useGetMyBranchHistoryQuery } from '../../store/api/transferApiSlice';

const BranchHistory = () => {
    const { data: history, isLoading } = useGetMyBranchHistoryQuery();
    const [searchTerm, setSearchTerm] = useState('');

    const filteredHistory = history?.filter((t: any) =>
        t.assetName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.assetNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.sourceBranchName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Transfer History</h1>
                <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <History className="w-4 h-4 text-primary-500" />
                    Completed transfers at your branch
                </p>
            </div>

            {/* Search */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60">
                <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                    <input type="text" placeholder="Search history..." className="ent-input pl-11 h-12 bg-white border-transparent focus:border-primary-500 shadow-sm w-full" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
            </div>

            {/* History Table */}
            <div className="ent-table-container overflow-hidden border border-slate-200/60 shadow-2xl shadow-slate-200/50 bg-white">
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="px-8 py-5">Asset</th>
                            <th>Route</th>
                            <th>Qty</th>
                            <th>Type</th>
                            <th>Dispatched</th>
                            <th>Received</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan={6} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" /></td></tr>
                        ) : filteredHistory?.length === 0 ? (
                            <tr><td colSpan={6} className="text-center py-12 text-slate-500 font-bold text-sm">No transfer history yet</td></tr>
                        ) : (
                            filteredHistory?.map((t: any) => (
                                <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-8 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center"><Package className="w-4 h-4 text-primary-500" /></div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900">{t.assetName}</p>
                                                <p className="text-[10px] font-bold text-slate-500 font-mono">{t.assetNumber}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                            <span>{t.sourceBranchName}</span>
                                            <ArrowRight className="w-3 h-3 text-primary-500" />
                                            <span>{t.targetBranchName}</span>
                                        </div>
                                    </td>
                                    <td><span className="text-sm font-black text-slate-900">{t.quantity}</span></td>
                                    <td>
                                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded border bg-slate-50 text-slate-600 border-slate-100">
                                            {t.transferType === 'ADMIN_ALLOCATION' ? 'Push' : 'Pull'}
                                        </span>
                                    </td>
                                    <td><span className="text-[10px] font-bold text-slate-500">{t.dispatchDate ? new Date(t.dispatchDate).toLocaleDateString() : '—'}</span></td>
                                    <td>
                                        <div className="flex items-center gap-1">
                                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                            <span className="text-[10px] font-bold text-emerald-600">{t.receivedDate ? new Date(t.receivedDate).toLocaleDateString() : '—'}</span>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default BranchHistory;
