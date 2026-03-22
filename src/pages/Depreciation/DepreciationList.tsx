import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, TrendingDown, RefreshCw, Loader2, Eye, Pencil, Trash2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import { useGetDepreciationsQuery, useCalculateDepreciationMutation, useDeleteDepreciationMutation } from '../../store/api/depreciationApiSlice';

const DepreciationList = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [search, setSearch] = useState('');
    const [recalcId, setRecalcId] = useState<number | null>(null);

    const { data: depreciations, isLoading } = useGetDepreciationsQuery(undefined);
    const [calculateDepreciation] = useCalculateDepreciationMutation();
    const [deleteDepreciation] = useDeleteDepreciationMutation();
    const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; name: string } | null>(null);

    const handleDelete = async () => {
        if (!deleteConfirm) return;
        try {
            await deleteDepreciation(deleteConfirm.id).unwrap();
            addToast('Depreciation record deleted', 'success');
        } catch {
            addToast('Failed to delete depreciation record', 'error');
        }
        setDeleteConfirm(null);
    };

    const filtered = depreciations?.filter((d: any) =>
        d.assetCode?.toLowerCase().includes(search.toLowerCase()) ||
        d.assetName?.toLowerCase().includes(search.toLowerCase()) ||
        d.serialNumber?.toLowerCase().includes(search.toLowerCase())
    ) || [];

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
    const fmtCurrency = (amount: number) => amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }) || '—';

    const handleRecalculate = async (id: number) => {
        setRecalcId(id);
        try {
            await calculateDepreciation(id).unwrap();
            addToast('Depreciation recalculated', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Recalculation failed', 'error');
        } finally {
            setRecalcId(null);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Asset Depreciation</h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                        <TrendingDown className="w-3.5 h-3.5 text-primary-500" />
                        {filtered.length} asset{filtered.length !== 1 ? 's' : ''} tracked
                    </p>
                </div>
                <button
                    onClick={() => navigate('/depreciation/create')}
                    className="flex items-center gap-2 px-5 h-10 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-lg shadow-slate-900/10"
                >
                    <Plus className="w-4 h-4" /> Add Depreciation
                </button>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search by asset code, name..."
                    className="ent-input pl-10 w-full"
                />
            </div>

            {/* Table */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <TrendingDown className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">No depreciation records found</p>
                </div>
            ) : (
                <>
                    <div className="ent-table-container hidden md:block">
                        <table className="ent-table">
                            <thead>
                                <tr>
                                    <th>Asset</th>
                                    <th className="text-right">Purchase Value</th>
                                    <th className="text-right">Residual Value</th>
                                    <th className="text-right">Useful Life</th>
                                    <th>Method</th>
                                    <th className="text-right">Book Value</th>
                                    <th className="text-right">Depr. Rate</th>
                                    <th>Last Calculated</th>
                                    <th className="text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((d: any) => (
                                    <tr key={d.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td>
                                            <p className="text-xs font-bold text-slate-900">{d.assetName}</p>
                                            <p className="text-[10px] font-mono text-slate-400">{d.assetCode}</p>
                                        </td>
                                        <td className="text-xs text-right text-slate-600">{fmtCurrency(d.purchaseValue)}</td>
                                        <td className="text-xs text-right text-slate-600">{fmtCurrency(d.residualValue)}</td>
                                        <td className="text-xs text-right text-slate-600">{d.usefulLifeYears} yrs</td>
                                        <td>
                                            <span className={cn('ent-badge', d.depreciationMethod === 'StraightLine' ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-purple-100 text-purple-700 border-purple-200')}>
                                                {d.depreciationMethod === 'StraightLine' ? 'SL' : 'DB'}
                                            </span>
                                        </td>
                                        <td className="text-xs text-right font-bold text-slate-800">{fmtCurrency(d.currentBookValue)}</td>
                                        <td className="text-xs text-right text-slate-600">{d.depreciationRate ? `${d.depreciationRate}%` : '—'}</td>
                                        <td className="text-xs text-slate-500">{fmtDate(d.lastCalculatedDate)}</td>
                                        <td className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <button onClick={() => navigate(`/depreciation/${d.id}`)} className="p-2 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-lg transition-colors" title="View">
                                                    <Eye className="w-3.5 h-3.5" />
                                                </button>
                                                <button onClick={() => navigate(`/depreciation/${d.id}/edit`)} className="p-2 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-lg transition-colors" title="Edit">
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </button>
                                                <button onClick={() => handleRecalculate(d.id)} disabled={recalcId === d.id} className="p-2 hover:bg-primary-50 text-slate-500 hover:text-primary-600 rounded-lg transition-colors" title="Recalculate">
                                                    {recalcId === d.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                                                </button>
                                                <button onClick={() => setDeleteConfirm({ id: d.id, name: d.assetName || d.assetCode })} className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-colors" title="Delete">
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden space-y-3">
                        {filtered.map((d: any) => (
                            <div key={d.id} className="ent-card p-4 cursor-pointer" onClick={() => navigate(`/depreciation/${d.id}`)}>
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">{d.assetName}</p>
                                        <p className="text-[10px] font-mono text-slate-400">{d.serialNumber}</p>
                                    </div>
                                    <span className={cn('ent-badge', d.depreciationMethod === 'StraightLine' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700')}>
                                        {d.depreciationMethod === 'StraightLine' ? 'Straight Line' : 'Declining Balance'}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-1 text-xs text-slate-600 mb-3">
                                    <p><span className="text-slate-400">Purchase: </span>{fmtCurrency(d.purchaseValue)}</p>
                                    <p><span className="text-slate-400">Book Value: </span><span className="font-bold text-slate-800">{fmtCurrency(d.currentBookValue)}</span></p>
                                    <p><span className="text-slate-400">Residual: </span>{fmtCurrency(d.residualValue)}</p>
                                    <p><span className="text-slate-400">Useful Life: </span>{d.usefulLifeYears} yrs</p>
                                </div>
                                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
                                    <button onClick={e => { e.stopPropagation(); navigate(`/depreciation/${d.id}/edit`); }} className="flex-1 flex items-center justify-center gap-1.5 px-3 h-8 bg-amber-50 text-amber-700 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-amber-100 transition-colors">
                                        <Pencil className="w-3 h-3" /> Edit
                                    </button>
                                    <button onClick={e => { e.stopPropagation(); handleRecalculate(d.id); }} disabled={recalcId === d.id} className="flex-1 flex items-center justify-center gap-1.5 px-3 h-8 bg-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-slate-200 transition-colors">
                                        {recalcId === d.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />} Recalc
                                    </button>
                                    <button onClick={e => { e.stopPropagation(); setDeleteConfirm({ id: d.id, name: d.assetName || d.assetCode }); }} className="flex-1 flex items-center justify-center gap-1.5 px-3 h-8 bg-red-50 text-red-700 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-red-100 transition-colors">
                                        <Trash2 className="w-3 h-3" /> Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {deleteConfirm && (
                <div className="fixed inset-0 bg-white/60 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-8 max-w-sm w-full space-y-5" onClick={e => e.stopPropagation()}>
                        <div className="text-center space-y-2">
                            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto">
                                <Trash2 className="w-5 h-5 text-red-600" />
                            </div>
                            <h3 className="text-lg font-black text-slate-900">Delete Depreciation</h3>
                            <p className="text-sm text-slate-500">Are you sure you want to delete the depreciation record for <strong>{deleteConfirm.name}</strong>?</p>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteConfirm(null)} className="flex-1 h-11 border-2 border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-colors">Cancel</button>
                            <button onClick={handleDelete} className="flex-1 h-11 bg-red-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-700 transition-colors">Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DepreciationList;
