import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Package, Search, Loader2, ArrowRight } from 'lucide-react';
import type { RootState } from '../../store';
import { useGetBranchStockQuery } from '../../store/api/inventoryApiSlice';

const BranchStock = () => {
    const navigate = useNavigate();
    const { user } = useSelector((state: RootState) => state.auth);
    const branchId = user?.branchId ?? 0;
    const { data: stock, isLoading } = useGetBranchStockQuery(branchId, { skip: !branchId });
    const [searchTerm, setSearchTerm] = useState('');

    const filteredStock = stock?.filter((s: any) => {
        const name = s.assetName || s.assetMaster?.assetName || '';
        const number = s.assetNumber || s.assetMaster?.assetNumber || '';
        return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            number.toLowerCase().includes(searchTerm.toLowerCase());
    });


    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Branch Asset</h1>
                <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <Package className="w-4 h-4 text-primary-500" />
                    {user?.branchName || 'My Branch'} — Inventory Levels
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="ent-card p-5 bg-white flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center"><Package className="w-6 h-6 text-indigo-600" /></div>
                    <div>
                        <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Total Assets</p>
                        <p className="text-2xl font-black text-slate-950">{stock?.length || 0}</p>
                    </div>
                </div>
                <div className="ent-card p-5 bg-white flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center"><Package className="w-6 h-6 text-emerald-600" /></div>
                    <div>
                        <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Total Units</p>
                        <p className="text-2xl font-black text-slate-950">{stock?.reduce((sum: number, s: any) => sum + (s.availableQuantity || 0) + (s.reservedQuantity || 0) + (s.transferredQuantity || 0), 0) || 0}</p>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60">
                <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                    <input type="text" placeholder="Search assets..." className="ent-input pl-11 h-12 bg-white border-transparent focus:border-primary-500 shadow-sm w-full" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
            </div>

            {/* Stock Table - Desktop */}
            <div className="hidden md:block ent-table-container overflow-x-auto border border-slate-200/60 shadow-2xl shadow-slate-200/50 bg-white">
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="px-4 md:px-8 py-5">Asset</th>
                            <th>Qty</th>
                            <th className="text-right px-4 md:px-8">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan={3} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" /></td></tr>
                        ) : !branchId ? (
                            <tr><td colSpan={3} className="text-center py-12 text-slate-500 font-bold text-sm">No branch assigned</td></tr>
                        ) : filteredStock?.length === 0 ? (
                            <tr><td colSpan={3} className="text-center py-12 text-slate-500 font-bold text-sm">No stock found</td></tr>
                        ) : (
                            filteredStock?.map((s: any) => (
                                <tr key={s.id || s.assetMasterId} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-4 md:px-8 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center"><Package className="w-4 h-4 text-primary-500" /></div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900">{s.assetName || s.assetMaster?.assetName}</p>
                                                <p className="text-[10px] font-bold text-slate-500 font-mono">{s.assetNumber || s.assetMaster?.assetNumber}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td><span className="text-sm font-black text-slate-900">{(s.availableQuantity || 0) + (s.reservedQuantity || 0) + (s.transferredQuantity || 0)}</span></td>
                                    <td className="px-4 md:px-8 text-right">
                                        <button
                                            onClick={() => navigate(`/branch/stock/${s.assetMasterId}`)}
                                            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl text-xs font-black uppercase tracking-widest transition-colors"
                                        >
                                            View <ArrowRight className="w-3.5 h-3.5" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Stock Cards - Mobile */}
            <div className="md:hidden space-y-3">
                {isLoading ? (
                    <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-slate-400" /></div>
                ) : !branchId ? (
                    <div className="ent-card p-6 text-center text-slate-500 font-bold text-sm">No branch assigned</div>
                ) : filteredStock?.length === 0 ? (
                    <div className="ent-card p-6 text-center text-slate-500 font-bold text-sm">No stock found</div>
                ) : (
                    filteredStock?.map((s: any) => (
                        <div key={s.id || s.assetMasterId} className="ent-card p-4 flex items-center justify-between gap-3" onClick={() => navigate(`/branch/stock/${s.assetMasterId}`)}>
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center shrink-0"><Package className="w-4 h-4 text-primary-500" /></div>
                                <div className="min-w-0">
                                    <p className="text-sm font-black text-slate-900 truncate">{s.assetName || s.assetMaster?.assetName}</p>
                                    <p className="text-[10px] font-bold text-slate-500 font-mono">{s.assetNumber || s.assetMaster?.assetNumber}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                                <span className="text-lg font-black text-slate-900">{(s.availableQuantity || 0) + (s.reservedQuantity || 0) + (s.transferredQuantity || 0)}</span>
                                <ArrowRight className="w-4 h-4 text-slate-400" />
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default BranchStock;
