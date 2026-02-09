import React, { useState } from 'react';
import {
    Plus,
    Filter,
    Search,
    Download,
    Package,
    Settings,
    Shield,
    ChevronRight,
    X,
    QrCode,
    Activity,
    Wrench,
    Disc,
    DollarSign,
    Loader2,
    CheckCircle2
} from 'lucide-react';
import { useGetPartCatalogQuery, useGetInventoryHistoryQuery, useCreatePartMasterMutation } from '../../store/api/inventoryApiSlice';
import { useGetInventoryValuationQuery, useGetPartProfitMarginQuery } from '../../store/api/inventoryFinancialsApiSlice';

const InventoryCatalog = () => {
    const { data: parts, isLoading } = useGetPartCatalogQuery();
    const [selectedPart, setSelectedPart] = React.useState<any>(null);
    const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [createPartMaster, { isLoading: isCreating }] = useCreatePartMasterMutation();

    const [newPart, setNewPart] = useState({
        partNumber: '',
        partName: '',
        category: '',
        compatibleModel: '',
        weightedAverageCost: '',
        baseSellingPrice: ''
    });

    const { data: history } = useGetInventoryHistoryQuery({ partMasterId: selectedPart?.id }, {
        skip: !selectedPart || !isDrawerOpen
    });

    const { data: valuation } = useGetInventoryValuationQuery(selectedPart?.id, {
        skip: !selectedPart || !isDrawerOpen
    });

    const { data: margin } = useGetPartProfitMarginQuery(selectedPart?.id, {
        skip: !selectedPart || !isDrawerOpen
    });

    const getPartIcon = (category: string) => {
        const cat = category?.toLowerCase() || '';
        if (cat.includes('engine')) return <Settings className="w-5 h-5" />;
        if (cat.includes('wheel') || cat.includes('tire')) return <Disc className="w-5 h-5" />;
        if (cat.includes('brake')) return <Wrench className="w-5 h-5" />;
        return <Package className="w-5 h-5" />;
    };

    const handleCreatePart = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createPartMaster({
                partNumber: newPart.partNumber,
                partName: newPart.partName,
                category: newPart.category,
                compatibleModel: newPart.compatibleModel,
                weightedAverageCost: parseFloat(newPart.weightedAverageCost) || 0,
                baseSellingPrice: parseFloat(newPart.baseSellingPrice) || 0
            }).unwrap();
            setIsCreateModalOpen(false);
            setNewPart({
                partNumber: '',
                partName: '',
                category: '',
                compatibleModel: '',
                weightedAverageCost: '',
                baseSellingPrice: ''
            });
        } catch (err) {
            console.error('Failed to create part:', err);
        }
    };

    const handlePartClick = (part: any) => {
        setSelectedPart(part);
        setIsDrawerOpen(true);
    };

    return (
        <div className="space-y-8 animate-fade-in relative">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Global Parts Catalog</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-blue-600" />
                        Bajaj Genuine Parts / Master Resource Ledger
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="btn-secondary h-11 px-5 group">
                        <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                        Export Master Data
                    </button>
                    <button onClick={() => setIsCreateModalOpen(true)} className="btn-primary h-11 shadow-blue-500/20 px-6 group">
                        <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                        Define New Part
                    </button>
                </div>
            </div>

            {/* Matrix Filters */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by Part Number, Name, Model, or SKU..."
                        className="ent-input pl-11 h-12 bg-white border-transparent focus:border-blue-500 shadow-sm"
                    />
                </div>
                <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
                    <button className="flex items-center gap-2 h-12 px-4 bg-white border border-slate-200 rounded-lg text-xs font-black text-slate-600 uppercase tracking-widest hover:border-blue-500 transition-colors">
                        <Filter className="w-3.5 h-3.5" /> Filter Repository
                    </button>
                </div>
            </div>

            {/* List */}
            <div className="ent-table-container">
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="w-[180px]">Part Number</th>
                            <th>Description & Model</th>
                            <th>Category</th>
                            <th>WAC (Avg Cost)</th>
                            <th>MSRP (Selling)</th>
                            <th className="text-right px-8">Insights</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan={6} className="text-center py-12 text-[10px] font-black uppercase tracking-widest">Synchronizing Global Catalog...</td></tr>
                        ) : (
                            parts?.map((part: any) => (
                                <tr key={part.id} onClick={() => handlePartClick(part)} className="group cursor-pointer">
                                    <td>
                                        <span className="font-mono text-[12px] font-black text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100 uppercase tabular-nums">
                                            {part.partNumber}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 border border-slate-200 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                                {getPartIcon(part.category)}
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-950 text-[14px] leading-tight">{part.partName}</p>
                                                <p className="text-[11px] text-slate-500 font-bold uppercase tracking-tight mt-1">Compatible: {part.compatibleModel}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="text-[11px] font-black text-slate-600 uppercase tracking-wider">{part.category}</span>
                                    </td>
                                    <td>
                                        <div className="flex flex-col">
                                            <span className="text-[14px] font-black text-slate-900 tabular-nums">${part.weightedAverageCost?.toLocaleString() || '0.00'}</span>
                                            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-1">
                                                <Activity className="w-2.5 h-2.5" /> WAC
                                            </span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="flex flex-col">
                                            <span className="text-[14px] font-black text-slate-900 tabular-nums">${part.baseSellingPrice?.toLocaleString() || '0.00'}</span>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">MSRP</span>
                                        </div>
                                    </td>
                                    <td className="text-right px-8">
                                        <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                            <ChevronRight className="w-5 h-5 text-slate-400" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create Part Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
                        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div>
                                <h2 className="text-xl font-black text-slate-900 tracking-tight">Define New Part</h2>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Master Parts Catalog</p>
                            </div>
                            <button onClick={() => setIsCreateModalOpen(false)} className="p-2 hover:bg-slate-200/50 rounded-xl transition-colors text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreatePart} className="p-8 space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Part Number *</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="e.g., BJ-ENG-001"
                                        value={newPart.partNumber}
                                        onChange={(e) => setNewPart({ ...newPart, partNumber: e.target.value })}
                                        className="w-full h-12 px-4 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Part Name *</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="e.g., Engine Oil Filter"
                                        value={newPart.partName}
                                        onChange={(e) => setNewPart({ ...newPart, partName: e.target.value })}
                                        className="w-full h-12 px-4 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Category *</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="e.g., Engine Parts"
                                        value={newPart.category}
                                        onChange={(e) => setNewPart({ ...newPart, category: e.target.value })}
                                        className="w-full h-12 px-4 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Compatible Model *</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="e.g., Pulsar 150"
                                        value={newPart.compatibleModel}
                                        onChange={(e) => setNewPart({ ...newPart, compatibleModel: e.target.value })}
                                        className="w-full h-12 px-4 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">WAC (Avg Cost) *</label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            required
                                            type="number"
                                            step="0.01"
                                            placeholder="0.00"
                                            value={newPart.weightedAverageCost}
                                            onChange={(e) => setNewPart({ ...newPart, weightedAverageCost: e.target.value })}
                                            className="w-full h-12 pl-11 pr-4 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">MSRP (Selling Price) *</label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            required
                                            type="number"
                                            step="0.01"
                                            placeholder="0.00"
                                            value={newPart.baseSellingPrice}
                                            onChange={(e) => setNewPart({ ...newPart, baseSellingPrice: e.target.value })}
                                            className="w-full h-12 pl-11 pr-4 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateModalOpen(false)}
                                    className="flex-1 h-12 border border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    disabled={isCreating}
                                    type="submit"
                                    className="flex-3 h-12 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {isCreating ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Creating Part...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 className="w-4 h-4" />
                                            Create Part Master
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Part Intelligence Drawer */}
            {isDrawerOpen && (
                <>
                    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-[60] animate-in fade-in duration-300" onClick={() => setIsDrawerOpen(false)} />
                    <div className="fixed top-0 right-0 bottom-0 w-full max-w-2xl bg-white shadow-2xl z-[70] transform transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] animate-in slide-in-from-right overflow-y-auto">
                        <div className="h-full flex flex-col">
                            {/* Drawer Header */}
                            <div className="p-10 border-b border-slate-100 bg-[#020617] text-white relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
                                <div className="flex items-center justify-between relative z-10 mb-10">
                                    <div className="px-3 py-1 bg-blue-600 rounded text-[10px] font-black uppercase tracking-[0.2em]">Master Reference</div>
                                    <button onClick={() => setIsDrawerOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>
                                <div className="flex items-center gap-8 relative z-10">
                                    <div className="w-24 h-24 rounded-3xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-2xl">
                                        <QrCode className="w-12 h-12 text-white" />
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-black tracking-tight">{selectedPart?.partName}</h2>
                                        <div className="flex items-center gap-3 mt-2">
                                            <span className="text-blue-400 font-mono font-black uppercase tracking-[0.2em] text-[12px]">{selectedPart?.partNumber}</span>
                                            <div className="w-1 h-1 rounded-full bg-slate-700" />
                                            <span className="text-emerald-400 text-[10px] font-black uppercase tracking-widest">Financial Snapshots Active</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Drawer Body */}
                            <div className="p-10 flex-1 space-y-12 bg-white text-slate-900">
                                {/* Financial Intelligence */}
                                <section>
                                    <div className="flex items-center gap-2 mb-6">
                                        <DollarSign className="w-4 h-4 text-emerald-600" />
                                        <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Financial Intelligence</h3>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="ent-card p-6 bg-emerald-50/50 border-emerald-100">
                                            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-2">Network Valuation (Total)</p>
                                            <p className="text-2xl font-black text-slate-950 tabular-nums">${valuation?.inventoryValue?.toLocaleString() || '0.00'}</p>
                                            <p className="text-[10px] text-slate-500 mt-2 font-bold italic">Based on WAC x Global Quantity</p>
                                        </div>
                                        <div className="ent-card p-6 bg-blue-50/50 border-blue-100">
                                            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">Current Profit Margin</p>
                                            <p className="text-2xl font-black text-slate-950 tabular-nums">{margin?.profitMarginPercentage || '0'}%</p>
                                            <p className="text-[10px] text-slate-500 mt-2 font-bold italic">Spread between WAC & MSRP</p>
                                        </div>
                                    </div>
                                </section>

                                {/* Technical Info */}
                                <section>
                                    <div className="flex items-center gap-2 mb-6">
                                        <Settings className="w-4 h-4 text-blue-600" />
                                        <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Technical Data</h3>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="ent-card p-5 bg-slate-50/50 border-slate-100">
                                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Internal ID</div>
                                            <p className="text-sm font-black text-slate-900 font-mono leading-none">PM-{selectedPart?.id?.toString().padStart(5, '0')}</p>
                                        </div>
                                        <div className="ent-card p-5 bg-slate-50/50 border-slate-100">
                                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Reorder Point</div>
                                            <p className="text-sm font-black text-slate-900 leading-none">Automatic</p>
                                        </div>
                                        <div className="ent-card p-5 bg-slate-50/50 border-slate-100">
                                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Min. Stock</div>
                                            <p className="text-sm font-black text-slate-900 leading-none">10 Units</p>
                                        </div>
                                    </div>
                                </section>

                                {/* Movement History */}
                                <section>
                                    <div className="flex items-center gap-2 mb-8">
                                        <Activity className="w-4 h-4 text-blue-600" />
                                        <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Stock Transaction Ledger</h3>
                                    </div>
                                    <div className="space-y-8 relative before:absolute before:inset-y-0 before:left-3 before:w-px before:bg-slate-100">
                                        {(history?.length ?? 0) > 0 ? history?.map((log: any) => (
                                            <div key={log.id} className="relative flex gap-8 pl-10">
                                                <div className="absolute left-0 w-6 h-6 rounded-lg bg-white border-2 border-slate-200 flex items-center justify-center z-10">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-[13px] font-black text-slate-900 uppercase tracking-tight">{log.type}</span>
                                                        <span className="text-[10px] font-black text-slate-400 tabular-nums uppercase">{new Date(log.transactionDate).toLocaleDateString()}</span>
                                                    </div>
                                                    <p className="text-[12px] text-slate-500 font-bold mt-1 leading-snug">{log.remarks}</p>
                                                    <p className="text-[11px] text-blue-600 font-black mt-1 uppercase tracking-wider">Qty Delta: {log.quantity > 0 ? '+' : ''}{log.quantity}</p>
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="py-6 text-center text-slate-400 font-bold text-[11px] uppercase tracking-widest bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                                No Transaction History Indexed
                                            </div>
                                        )}
                                    </div>
                                </section>
                            </div>

                            {/* Drawer Footer */}
                            <div className="p-10 border-t border-slate-100 bg-slate-50 flex items-center gap-4">
                                <button className="flex-1 h-12 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-blue-600 transition-all shadow-xl shadow-slate-900/10">Manage stock</button>
                                <button className="flex-1 h-12 bg-white border border-slate-200 text-slate-900 text-xs font-black uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all">Update master</button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default InventoryCatalog;
