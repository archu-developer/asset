import React, { useState } from 'react';
import {
    ArrowRight,
    Package,
    IndianRupee,
    TrendingDown,
    Trash2,
    BarChart3,
    Calculator
} from 'lucide-react';
import {
    useGetInventoryFinancialDashboardQuery,
    useRecordScrappingMutation
} from '../../store/api/inventoryFinancialsApiSlice';
import { useGetPartCatalogQuery } from '../../store/api/inventoryApiSlice';

const FinancialHub = () => {
    const { data: dashboard, isLoading } = useGetInventoryFinancialDashboardQuery();
    const { data: parts } = useGetPartCatalogQuery();
    const [recordScrap] = useRecordScrappingMutation();

    const [isScrapModalOpen, setIsScrapModalOpen] = useState(false);
    const [scrapData, setScrapData] = useState({ partMasterId: '', branchId: '', quantity: 1, reason: 'Technical Failure' });

    const handleScrap = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await recordScrap({
                ...scrapData,
                partMasterId: parseInt(scrapData.partMasterId),
                branchId: parseInt(scrapData.branchId),
                scrappedDate: new Date().toISOString()
            }).unwrap();
            setIsScrapModalOpen(false);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Financial Intelligence</h1>
                <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <IndianRupee className="w-3.5 h-3.5 text-blue-600" />
                    Asset Valuation / Loss Mitigation
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Master Valuation Card */}
                <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="ent-card p-6 md:p-8 bg-[#020617] text-white relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-3xl rounded-full" />
                        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-8">Asset Liquidity Index</h4>
                        <div className="flex items-end justify-between relative z-10">
                            <div>
                                <p className="text-3xl md:text-5xl font-black tracking-tighter">₹{(dashboard?.totalCapitalEngaged || 14200000).toLocaleString()}</p>
                                <p className="text-[11px] font-bold text-emerald-400 uppercase mt-4 flex items-center gap-2">
                                    <TrendingDown className="w-4 h-4 rotate-180" /> Fiscal Delta
                                </p>
                            </div>
                            <BarChart3 className="w-12 h-12 md:w-16 md:h-16 text-slate-800" />
                        </div>
                    </div>

                    <div className="ent-card p-6 md:p-8 bg-white border-slate-200 shadow-sm">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-8">Weighted Avg Cost (Avg)</h4>
                        <div className="flex items-end justify-between">
                            <div>
                                <p className="text-3xl md:text-4xl font-black tracking-tighter text-slate-900">₹842.15</p>
                                <p className="text-[11px] font-bold text-blue-600 uppercase mt-4 flex items-center gap-2">
                                    <Calculator className="w-4 h-4" /> Market Index
                                </p>
                            </div>
                            <TrendingDown className="w-12 h-12 md:w-16 md:h-16 text-slate-50" />
                        </div>
                    </div>
                </div>

                {/* Control Hub */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                    <button
                        onClick={() => setIsScrapModalOpen(true)}
                        className="btn-secondary h-20 rounded-2xl flex items-center gap-4 px-6 border-red-100 hover:bg-red-50 group transition-all"
                    >
                        <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center text-red-600 group-hover:scale-110 transition-transform">
                            <Trash2 className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                            <p className="text-xs font-black text-slate-900 uppercase tracking-tight">Authorize Write-off</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase">Stock Retirement</p>
                        </div>
                        <ArrowRight className="w-4 h-4 ml-auto text-slate-300" />
                    </button>
                </div>
            </div>

            {/* Performance Matrix */}
            <div className="ent-card overflow-hidden bg-white border-slate-200/60 shadow-sm mt-8">
                <div className="px-6 py-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                    <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                        <Package className="w-4 h-4 text-blue-600" />
                        Unit Economics Ledger
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="ent-table">
                        <thead>
                            <tr>
                                <th>Protocol Identity</th>
                                <th>Stock Level</th>
                                <th className="hidden sm:table-cell">Avg Cost</th>
                                <th>Total Capital</th>
                                <th className="text-right px-8">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={5} className="p-12 text-center text-[10px] font-black uppercase tracking-widest text-slate-400">Synchronizing Fiscal Layers...</td></tr>
                            ) : parts?.slice(0, 10).map((part: any) => (
                                <tr key={part.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="font-black text-slate-900 uppercase text-xs">{part.partName}</td>
                                    <td className="font-mono text-[11px] font-black text-blue-600">{part.totalQuantity} Units</td>
                                    <td className="font-mono text-[11px] text-slate-500 hidden sm:table-cell">₹{part.weightedAverageCost?.toFixed(2)}</td>
                                    <td className="font-mono text-[11px] font-black text-slate-900">₹{(part.totalQuantity * (part.weightedAverageCost || 0)).toLocaleString()}</td>
                                    <td className="text-right px-8">
                                        <button className="p-2 hover:bg-white rounded-lg transition-all border border-transparent hover:border-slate-200">
                                            <ArrowRight className="w-4 h-4 text-slate-400" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Decommission Modal */}
            {isScrapModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
                    <div className="w-full max-w-lg bg-white rounded-[2rem] shadow-2xl overflow-hidden p-6 md:p-8 max-h-[90vh] overflow-y-auto">
                        <h3 className="text-2xl font-black text-red-600 tracking-tight mb-8 uppercase">Retirement Logic</h3>
                        <form onSubmit={handleScrap} className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Part Reference</label>
                                <select className="w-full h-12 bg-slate-100 rounded-xl px-4 text-sm font-bold outline-none appearance-none" value={scrapData.partMasterId} onChange={e => setScrapData({ ...scrapData, partMasterId: e.target.value })} required>
                                    <option value="">Select Unit...</option>
                                    {parts?.map(p => <option key={p.id} value={p.id}>{p.partName}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Quantity</label>
                                    <input type="number" className="w-full h-12 bg-slate-100 rounded-xl px-4 text-sm font-bold outline-none" value={scrapData.quantity} onChange={e => setScrapData({ ...scrapData, quantity: parseInt(e.target.value) })} required />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Branch Node</label>
                                    <input type="number" className="w-full h-12 bg-slate-100 rounded-xl px-4 text-sm font-bold outline-none" value={scrapData.branchId} onChange={e => setScrapData({ ...scrapData, branchId: e.target.value })} required />
                                </div>
                            </div>
                            <button className="w-full h-14 bg-red-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest mt-4 shadow-xl shadow-red-500/20">Authorize Disposal</button>
                            <button type="button" onClick={() => setIsScrapModalOpen(false)} className="w-full text-[10px] font-black uppercase text-slate-400 hover:text-slate-600">Cancel Protocol</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FinancialHub;
