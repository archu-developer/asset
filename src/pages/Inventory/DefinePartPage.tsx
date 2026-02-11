import { useState } from 'react';
import {
    CheckCircle2,
    Loader2,
    Package,
    ArrowLeft,
    Shield,
    IndianRupee
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCreatePartMasterMutation } from '../../store/api/inventoryApiSlice';

const DefinePartPage = () => {
    const navigate = useNavigate();
    const [createPartMaster, { isLoading: isCreating }] = useCreatePartMasterMutation();

    const [newPart, setNewPart] = useState({
        partNumber: '',
        partName: '',
        category: '',
        compatibleModel: '',
        weightedAverageCost: '',
        baseSellingPrice: '',
        initialQuantity: ''
    });

    const handleCreatePart = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createPartMaster({
                partNumber: newPart.partNumber,
                partName: newPart.partName,
                categoryName: newPart.category,
                compatibleModels: newPart.compatibleModel,
                weightedAverageCost: parseFloat(newPart.weightedAverageCost) || 0,
                sellingPrice: parseFloat(newPart.baseSellingPrice) || 0,
                initialQuantity: parseInt(newPart.initialQuantity) || 0
            }).unwrap();
            navigate('/inventory');
        } catch (err) {
            console.error('Failed to create part:', err);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <button
                        onClick={() => navigate('/inventory')}
                        className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors font-bold text-xs uppercase tracking-widest mb-4"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Catalog
                    </button>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Define Master Part</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-blue-600" />
                        Master Resource Ledger / New Record Creation
                    </p>
                </div>
            </div>

            <div className="max-w-4xl">
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
                    <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
                        <h2 className="text-xl font-black text-slate-900 tracking-tight">Technical Specification</h2>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Configure global part metadata</p>
                    </div>

                    <form onSubmit={handleCreatePart} className="p-8 space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Part Number *</label>
                                <input
                                    required
                                    type="text"
                                    placeholder="e.g., BJ-ENG-001"
                                    value={newPart.partNumber}
                                    onChange={(e) => setNewPart({ ...newPart, partNumber: e.target.value })}
                                    className="w-full h-14 px-4 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                />
                                <p className="text-[10px] text-slate-400 italic px-1">Unique identifier in the global Bajaj SKU registry.</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Part Name *</label>
                                <input
                                    required
                                    type="text"
                                    placeholder="e.g., Engine Oil Filter"
                                    value={newPart.partName}
                                    onChange={(e) => setNewPart({ ...newPart, partName: e.target.value })}
                                    className="w-full h-14 px-4 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                />
                                <p className="text-[10px] text-slate-400 italic px-1">Standardized descriptive name for logistics.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Category *</label>
                                <div className="relative">
                                    <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        required
                                        type="text"
                                        placeholder="e.g., Engine Parts"
                                        value={newPart.category}
                                        onChange={(e) => setNewPart({ ...newPart, category: e.target.value })}
                                        className="w-full h-14 pl-12 pr-4 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Compatible Model *</label>
                                <input
                                    required
                                    type="text"
                                    placeholder="e.g., Pulsar 150 / AS 200"
                                    value={newPart.compatibleModel}
                                    onChange={(e) => setNewPart({ ...newPart, compatibleModel: e.target.value })}
                                    className="w-full h-14 px-4 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                />
                            </div>
                        </div>

                        <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100">
                            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Inventory & Financial Configuration</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">WAC (Avg Cost) *</label>
                                    <div className="relative">
                                        <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
                                        <input
                                            required
                                            type="number"
                                            step="0.01"
                                            placeholder="0.00"
                                            value={newPart.weightedAverageCost}
                                            onChange={(e) => setNewPart({ ...newPart, weightedAverageCost: e.target.value })}
                                            className="w-full h-14 pl-12 pr-4 bg-white border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none shadow-sm"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">MSRP (Selling Price) *</label>
                                    <div className="relative">
                                        <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-600" />
                                        <input
                                            required
                                            type="number"
                                            step="0.01"
                                            placeholder="0.00"
                                            value={newPart.baseSellingPrice}
                                            onChange={(e) => setNewPart({ ...newPart, baseSellingPrice: e.target.value })}
                                            className="w-full h-14 pl-12 pr-4 bg-white border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none shadow-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 pt-8 border-t border-slate-200/50">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Initial Stock Quantity</label>
                                        <div className="relative">
                                            <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            <input
                                                type="number"
                                                placeholder="0"
                                                value={newPart.initialQuantity}
                                                onChange={(e) => setNewPart({ ...newPart, initialQuantity: e.target.value })}
                                                className="w-full h-14 pl-12 pr-4 bg-white border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none shadow-sm"
                                            />
                                        </div>
                                        <p className="text-[10px] text-slate-400 italic px-1">Sets the opening balance in the default branch.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 flex items-center gap-4">
                            <button
                                type="button"
                                onClick={() => navigate('/inventory')}
                                className="h-14 px-8 border-2 border-slate-200 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all"
                            >
                                Discard
                            </button>
                            <button
                                disabled={isCreating}
                                type="submit"
                                className="flex-1 h-14 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-2xl shadow-slate-900/20 disabled:opacity-50 flex items-center justify-center gap-3 group"
                            >
                                {isCreating ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Committing Protocol...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                        Authorize Part Definition
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default DefinePartPage;
