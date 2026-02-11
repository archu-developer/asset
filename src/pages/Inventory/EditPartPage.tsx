import { useState, useEffect } from 'react';
import {
    CheckCircle2,
    Loader2,
    Package,
    ArrowLeft,
    Shield,
    AlertCircle,
    IndianRupee
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGetPartByIdQuery, useUpdatePartMasterMutation } from '../../store/api/inventoryApiSlice';

const EditPartPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data: part, isLoading: isFetching, error } = useGetPartByIdQuery(Number(id));
    const [updatePartMaster, { isLoading: isUpdating }] = useUpdatePartMasterMutation();

    const [form, setForm] = useState({
        partNumber: '',
        partName: '',
        category: '',
        compatibleModel: '',
        weightedAverageCost: '',
        baseSellingPrice: '',
        description: '',
        initialQuantity: '0'
    });

    useEffect(() => {
        if (part) {
            setForm({
                partNumber: part.partNumber || '',
                partName: part.partName || '',
                category: (part.category?.name || part.Category?.Name || ''),
                compatibleModel: (part.compatibleModels || part.CompatibleModels || ''),
                weightedAverageCost: (part.weightedAverageCost?.toString() || part.WeightedAverageCost?.toString() || '0'),
                baseSellingPrice: (part.sellingPrice?.toString() || part.SellingPrice?.toString() || '0'),
                description: (part.description || part.Description || ''),
                initialQuantity: ((part.branchStocks || part.BranchStocks)?.reduce((acc: number, s: any) => acc + (s.availableQuantity ?? s.AvailableQuantity ?? 0), 0) || 0).toString()
            });
        }
    }, [part]);

    const handleUpdatePart = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await updatePartMaster({
                id: Number(id),
                partNumber: form.partNumber,
                partName: form.partName,
                categoryName: form.category,
                compatibleModels: form.compatibleModel,
                weightedAverageCost: parseFloat(form.weightedAverageCost) || 0,
                sellingPrice: parseFloat(form.baseSellingPrice) || 0,
                description: form.description,
                initialQuantity: parseInt(form.initialQuantity) || 0
            }).unwrap();
            navigate('/inventory');
        } catch (err) {
            console.error('Failed to update part:', err);
        }
    };

    if (isFetching) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Retrieving Master Record...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-red-500">
                <AlertCircle className="w-12 h-12 mb-4" />
                <p className="text-sm font-black uppercase tracking-widest">Failed to load part master</p>
            </div>
        );
    }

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
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Edit Master Part</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-emerald-600" />
                        Record Modification Protocol / SKU: {part?.partNumber}
                    </p>
                </div>
            </div>

            <div className="max-w-4xl">
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
                    <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
                        <h2 className="text-xl font-black text-slate-900 tracking-tight">Modify Specifications</h2>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Update global part metadata and pricing</p>
                    </div>

                    <form onSubmit={handleUpdatePart} className="p-8 space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Part Number *</label>
                                <input
                                    required
                                    type="text"
                                    value={form.partNumber}
                                    onChange={(e) => setForm({ ...form, partNumber: e.target.value })}
                                    className="w-full h-14 px-4 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Part Name *</label>
                                <input
                                    required
                                    type="text"
                                    value={form.partName}
                                    onChange={(e) => setForm({ ...form, partName: e.target.value })}
                                    className="w-full h-14 px-4 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                />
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
                                        value={form.category}
                                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                                        className="w-full h-14 pl-12 pr-4 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Compatible Model *</label>
                                <input
                                    required
                                    type="text"
                                    value={form.compatibleModel}
                                    onChange={(e) => setForm({ ...form, compatibleModel: e.target.value })}
                                    className="w-full h-14 px-4 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Description</label>
                            <textarea
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                className="w-full h-32 p-4 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none resize-none"
                                placeholder="Enter part description..."
                            />
                        </div>

                        <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100">
                            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Financial Intelligence Adjustments</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">WAC (Avg Cost) *</label>
                                    <div className="relative">
                                        <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
                                        <input
                                            required
                                            type="number"
                                            step="0.01"
                                            value={form.weightedAverageCost}
                                            onChange={(e) => setForm({ ...form, weightedAverageCost: e.target.value })}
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
                                            value={form.baseSellingPrice}
                                            onChange={(e) => setForm({ ...form, baseSellingPrice: e.target.value })}
                                            className="w-full h-14 pl-12 pr-4 bg-white border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none shadow-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-blue-50/50 rounded-[2rem] p-8 border border-blue-100">
                            <h3 className="text-[11px] font-black text-blue-400 uppercase tracking-[0.2em] mb-6">Inventory Status</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Current Stock Quantity</label>
                                    <div className="relative">
                                        <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-600" />
                                        <input
                                            type="number"
                                            value={form.initialQuantity}
                                            onChange={(e) => setForm({ ...form, initialQuantity: e.target.value })}
                                            className="w-full h-14 pl-12 pr-4 bg-white border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none shadow-sm"
                                        />
                                    </div>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider ml-1 mt-1.5">Note: Updating this will create a Stock Adjustment transaction.</p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 flex items-center gap-4">
                            <button
                                type="button"
                                onClick={() => navigate('/inventory')}
                                className="h-14 px-8 border-2 border-slate-200 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                disabled={isUpdating}
                                type="submit"
                                className="flex-1 h-14 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-2xl shadow-slate-900/20 disabled:opacity-50 flex items-center justify-center gap-3 group"
                            >
                                {isUpdating ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Updating Record...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                        Save Modifications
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

export default EditPartPage;
