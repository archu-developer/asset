import React, { useState } from 'react';
import {
    ShoppingCart,
    ArrowLeft,
    CheckCircle2,
    Loader2,
    Package,
    DollarSign,
    Target
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCreateProcurementRequestMutation } from '../../store/api/procurementApiSlice';
import { useGetPartCatalogQuery } from '../../store/api/inventoryApiSlice';

const CreateRequisitionPage = () => {
    const navigate = useNavigate();
    const { data: parts } = useGetPartCatalogQuery();
    const [createRequest, { isLoading: isCreating }] = useCreateProcurementRequestMutation();

    const [form, setForm] = useState({
        partMasterId: '' as number | '',
        itemDescription: '',
        quantity: 1,
        estimatedCost: 0,
        departmentId: 1
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const part = parts?.find(p => p.id === form.partMasterId);
            await createRequest({
                ...form,
                partMasterId: form.partMasterId || null,
                itemDescription: form.itemDescription || part?.partName || 'Unknown Item',
                requestNumber: `REQ-${Date.now().toString().slice(-6)}`
            }).unwrap();
            navigate('/procurement');
        } catch (err) {
            console.error('Failed to create request:', err);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <button
                        onClick={() => navigate('/procurement')}
                        className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors font-bold text-xs uppercase tracking-widest mb-4"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Procurement
                    </button>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">New Sourcing Protocol</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <ShoppingCart className="w-4 h-4 text-blue-600" />
                        Supply Chain Inflow / Asset Acquisition
                    </p>
                </div>
            </div>

            <div className="max-w-4xl">
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
                    <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
                        <h2 className="text-xl font-black text-slate-900 tracking-tight">Requisition Specifications</h2>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Initiate formal procurement flow</p>
                    </div>

                    <form onSubmit={handleSubmit} className="p-8 space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Catalog Reference</label>
                                <div className="relative">
                                    <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <select
                                        className="w-full h-14 pl-12 pr-4 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none appearance-none"
                                        value={form.partMasterId}
                                        onChange={(e) => setForm({ ...form, partMasterId: Number(e.target.value) || '' })}
                                    >
                                        <option value="">Manual Entry (Ad-hoc Part)</option>
                                        {parts?.map(p => <option key={p.id} value={p.id}>{p.partName} ({p.partNumber})</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Quantity *</label>
                                <div className="relative">
                                    <Target className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        required
                                        type="number"
                                        min="1"
                                        value={form.quantity}
                                        onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) })}
                                        className="w-full h-14 pl-12 pr-4 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {!form.partMasterId && (
                            <div className="space-y-2 animate-in slide-in-from-top-4 duration-300">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Description (Required for Ad-hoc)</label>
                                <input
                                    required
                                    type="text"
                                    placeholder="Enter item description..."
                                    value={form.itemDescription}
                                    onChange={(e) => setForm({ ...form, itemDescription: e.target.value })}
                                    className="w-full h-14 px-4 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                />
                            </div>
                        )}

                        <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100">
                            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Financial Allocation</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Estimated Unit Cost (₹) *</label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
                                        <input
                                            required
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={form.estimatedCost}
                                            onChange={(e) => setForm({ ...form, estimatedCost: parseFloat(e.target.value) })}
                                            className="w-full h-14 pl-12 pr-4 bg-white border-2 border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none shadow-sm"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 w-full">
                                        <p className="text-[10px] font-black text-blue-900 uppercase tracking-widest">Total Valuation</p>
                                        <p className="text-2xl font-black text-blue-600 mt-1">₹{(form.quantity * form.estimatedCost).toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 flex items-center gap-4">
                            <button
                                type="button"
                                onClick={() => navigate('/procurement')}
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
                                        Transmitting Protocol...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                        Authorize Requisition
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

export default CreateRequisitionPage;
