import React, { useState } from 'react';
import {
    DollarSign,
    TrendingDown,
    History,
    Trash2,
    AlertCircle,
    BarChart3,
    Calculator,
    CheckCircle2,
    ArrowRight
} from 'lucide-react';
import {
    useGetPendingDepreciationQuery,
    useBookDepreciationMutation,
    useRecordDisposalMutation
} from '../../store/api/financialApiSlice';

const FinancialHub = () => {
    const { data: pendingDepreciation, isLoading } = useGetPendingDepreciationQuery();
    const [bookDepreciation] = useBookDepreciationMutation();
    const [recordDisposal] = useRecordDisposalMutation();

    const [isDisposalModalOpen, setIsDisposalModalOpen] = useState(false);
    const [disposalData, setDisposalData] = useState({ assetId: '', method: 'Scrap', saleValue: 0, comments: '' });

    const handleBook = async (id: number) => {
        try {
            await bookDepreciation(id).unwrap();
        } catch (err) {
            console.error(err);
        }
    };

    const handleDisposal = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await recordDisposal({
                ...disposalData,
                assetId: parseInt(disposalData.assetId)
            }).unwrap();
            setIsDisposalModalOpen(false);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in relative pb-12">
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Financial Command</h1>
                <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <DollarSign className="w-3.5 h-3.5 text-blue-600" />
                    Asset Valuation / Depreciation Ledger / Retirement Logic
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Metrics */}
                <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="ent-card p-6 bg-slate-950 text-white relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/10 blur-3xl rounded-full" />
                        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6">Master Portfolio Value</h4>
                        <div className="flex items-end justify-between">
                            <div>
                                <p className="text-4xl font-black tracking-tighter">$14.2M</p>
                                <p className="text-[10px] font-bold text-emerald-400 uppercase mt-2 flex items-center gap-1">
                                    <TrendingDown className="w-3 h-3 rotate-180" /> +2.4% vs Last Audit
                                </p>
                            </div>
                            <BarChart3 className="w-12 h-12 text-slate-800" />
                        </div>
                    </div>
                    <div className="ent-card p-6 bg-white border-slate-200">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6">YTD Depreciation</h4>
                        <div className="flex items-end justify-between">
                            <div>
                                <p className="text-4xl font-black tracking-tighter text-slate-900">$842k</p>
                                <p className="text-[10px] font-bold text-orange-400 uppercase mt-2 flex items-center gap-1">
                                    <Calculator className="w-3 h-3" /> Booked Value Adjustments
                                </p>
                            </div>
                            <TrendingDown className="w-12 h-12 text-slate-100" />
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="lg:col-span-4 space-y-4">
                    <button
                        onClick={() => setIsDisposalModalOpen(true)}
                        className="w-full btn-secondary h-16 rounded-2xl flex items-center gap-4 px-6 group border-red-100 hover:bg-red-50"
                    >
                        <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600 group-hover:scale-110 transition-transform">
                            <Trash2 className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                            <p className="text-[11px] font-black text-slate-900 uppercase">Authorize Disposal</p>
                            <p className="text-[10px] font-bold text-slate-400">Scrap, Auction, or Write-off</p>
                        </div>
                        <ArrowRight className="w-4 h-4 ml-auto text-slate-300" />
                    </button>
                    <button className="w-full btn-secondary h-16 rounded-2xl flex items-center gap-4 px-6 group">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                            <Calculator className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                            <p className="text-[11px] font-black text-slate-900 uppercase">Valuation Query</p>
                            <p className="text-[10px] font-bold text-slate-400">Calculate NBV via Serial</p>
                        </div>
                        <ArrowRight className="w-4 h-4 ml-auto text-slate-300" />
                    </button>
                </div>

                {/* Pending Depreciation Ledger */}
                <div className="lg:col-span-12">
                    <div className="ent-table-container">
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em] flex items-center gap-2">
                                <History className="w-4 h-4 text-blue-600" />
                                Pending Depreciation Booking
                            </h3>
                            <button className="text-[10px] font-black text-blue-600 uppercase hover:underline">View Historical Bookings</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="ent-table">
                                <thead>
                                    <tr>
                                        <th>Asset Signature</th>
                                        <th>Period</th>
                                        <th>Opening NBV</th>
                                        <th>Adjust. Amount</th>
                                        <th>Closing NBV</th>
                                        <th className="text-right px-6">Commit</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {isLoading ? (
                                        [1, 2, 3].map(i => <tr key={i} className="animate-pulse h-16 bg-slate-50/50" />)
                                    ) : (pendingDepreciation?.length || 0) === 0 ? (
                                        <tr><td colSpan={6} className="p-12 text-center text-slate-400 font-black uppercase tracking-widest">All Financial Periods Sealed</td></tr>
                                    ) : pendingDepreciation?.map((item: any) => (
                                        <tr key={item.id}>
                                            <td>
                                                <p className="font-mono text-[11px] font-black text-blue-600 uppercase">AST-{item.assetId}</p>
                                            </td>
                                            <td>
                                                <p className="text-[12px] font-black text-slate-900 uppercase">{new Date(item.year, item.month - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
                                            </td>
                                            <td className="font-mono text-[12px] text-slate-500">${item.openingBookValue?.toLocaleString()}</td>
                                            <td className="font-mono text-[12px] font-black text-red-600">-${item.depreciationAmount?.toLocaleString()}</td>
                                            <td className="font-mono text-[12px] font-black text-slate-900">${item.closingBookValue?.toLocaleString()}</td>
                                            <td className="text-right px-6">
                                                <button
                                                    onClick={() => handleBook(item.id)}
                                                    className="btn-primary h-8 px-4 text-[9px]"
                                                >
                                                    Book Amount
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Disposal Modal */}
            {isDisposalModalOpen && (
                <>
                    <div className="fixed inset-0 z-[100] bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsDisposalModalOpen(false)} />
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 pointer-events-none">
                        <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 pointer-events-auto">
                            <div className="px-8 py-6 bg-red-950 text-white flex items-center justify-between">
                                <div>
                                    <h2 className="text-sm font-black uppercase tracking-[0.3em]">Asset Retirement Protocol</h2>
                                    <p className="text-[10px] text-red-400 font-bold uppercase mt-1">Irreversible Ledger Adjustment</p>
                                </div>
                            </div>
                            <form onSubmit={handleDisposal} className="p-8 space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Asset Identifier (ID)</label>
                                    <input
                                        required
                                        type="number"
                                        className="ent-input h-14 bg-slate-50"
                                        value={disposalData.assetId}
                                        onChange={e => setDisposalData({ ...disposalData, assetId: e.target.value })}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Retirement Method</label>
                                        <select
                                            className="ent-input h-14 bg-slate-50"
                                            value={disposalData.method}
                                            onChange={e => setDisposalData({ ...disposalData, method: e.target.value })}
                                        >
                                            <option>Scrap</option>
                                            <option>Auction</option>
                                            <option>VendorReturn</option>
                                            <option>WriteOff</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Recovered Value ($)</label>
                                        <input
                                            required
                                            type="number"
                                            className="ent-input h-14 bg-slate-50"
                                            value={disposalData.saleValue}
                                            onChange={e => setDisposalData({ ...disposalData, saleValue: parseFloat(e.target.value) })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Authorization Comments</label>
                                    <textarea
                                        required
                                        className="ent-input min-h-[100px] p-4 bg-slate-50"
                                        value={disposalData.comments}
                                        onChange={e => setDisposalData({ ...disposalData, comments: e.target.value })}
                                    />
                                </div>
                                <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-4">
                                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-[11px] font-black text-amber-900 uppercase">Financial Warning</p>
                                        <p className="text-[10px] font-bold text-amber-700 leading-relaxed">Retiring this asset will book an immediate P&L impact of (Recovered Value - Current NBV). This action is immutable.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <button type="button" onClick={() => setIsDisposalModalOpen(false)} className="flex-1 btn-secondary h-14 font-black uppercase text-[11px]">Abort</button>
                                    <button type="submit" className="flex-2 bg-red-600 hover:bg-red-700 text-white rounded-2xl h-14 font-black uppercase text-[11px] tracking-widest transition-colors flex items-center justify-center gap-2 shadow-lg shadow-red-500/20">
                                        <CheckCircle2 className="w-4 h-4" /> Finalize Retirement
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default FinancialHub;
