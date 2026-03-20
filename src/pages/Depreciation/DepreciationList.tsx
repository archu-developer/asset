import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, TrendingDown, RefreshCw, Loader2, Eye } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import { useGetDepreciationsQuery, useCalculateDepreciationMutation } from '../../store/api/depreciationApiSlice';

const DepreciationList = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [search, setSearch] = useState('');
    const [recalcId, setRecalcId] = useState<number | null>(null);

    const { data: depreciations, isLoading } = useGetDepreciationsQuery(undefined);
    const [calculateDepreciation] = useCalculateDepreciationMutation();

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
                                                <button
                                                    onClick={() => navigate(`/depreciation/${d.id}`)}
                                                    className="p-2 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-lg transition-colors"
                                                    title="View Detail"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => handleRecalculate(d.id)}
                                                    disabled={recalcId === d.id}
                                                    className="p-2 hover:bg-primary-50 text-slate-500 hover:text-primary-600 rounded-lg transition-colors"
                                                    title="Recalculate"
                                                >
                                                    {recalcId === d.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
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
                                <button onClick={e => { e.stopPropagation(); handleRecalculate(d.id); }} disabled={recalcId === d.id} className="w-full py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-2">
                                    {recalcId === d.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                                    Recalculate
                                </button>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default DepreciationList;
