import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Package, Plus, Trash2, Loader2, Truck } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useCreateTransferMutation } from '../../store/api/transferApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { useGetPartCatalogQuery } from '../../store/api/inventoryApiSlice';

interface TransferItem {
    partMasterId: number;
    quantity: number;
}

const CreateTransfer = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { data: branches } = useGetBranchesQuery();
    const { data: parts } = useGetPartCatalogQuery();
    const [createTransfer, { isLoading }] = useCreateTransferMutation();

    const [sourceBranchId, setSourceBranchId] = useState<number>(0);
    const [targetBranchId, setTargetBranchId] = useState<number>(0);
    const [remarks, setRemarks] = useState('');
    const [items, setItems] = useState<TransferItem[]>([{ partMasterId: 0, quantity: 1 }]);

    const addItem = () => {
        setItems([...items, { partMasterId: 0, quantity: 1 }]);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: keyof TransferItem, value: number) => {
        const updated = [...items];
        updated[index] = { ...updated[index], [field]: value };
        setItems(updated);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!sourceBranchId || !targetBranchId) {
            addToast('Select both source and target branches', 'error');
            return;
        }
        if (sourceBranchId === targetBranchId) {
            addToast('Source and target cannot be the same branch', 'error');
            return;
        }
        const validItems = items.filter((i) => i.partMasterId > 0 && i.quantity > 0);
        if (validItems.length === 0) {
            addToast('Add at least one valid item', 'error');
            return;
        }

        try {
            await createTransfer({
                sourceBranchId,
                targetBranchId,
                remarks: remarks || undefined,
                items: validItems,
            }).unwrap();
            addToast('Transfer created and dispatched', 'success');
            navigate('/admin/transfers');
        } catch (err: any) {
            addToast(err?.data?.message || err?.data || 'Transfer failed', 'error');
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Create Transfer</h1>
                <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-primary-500" />
                    Admin-initiated stock allocation
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Branch Selection */}
                <div className="ent-card bg-white p-8 space-y-6">
                    <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em]">Transfer Route</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-950 uppercase tracking-widest">Source Branch</label>
                            <select value={sourceBranchId} onChange={(e) => setSourceBranchId(Number(e.target.value))} className="ent-input h-12 w-full" required>
                                <option value={0}>Select source...</option>
                                {branches?.map((b: any) => (
                                    <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                                ))}
                            </select>
                        </div>

                        <div className="hidden md:flex items-center justify-center pb-2">
                            <ArrowRight className="w-6 h-6 text-primary-500" />
                        </div>

                        <div className="space-y-2 md:col-start-2 md:-mt-8">
                            <label className="text-xs font-bold text-slate-950 uppercase tracking-widest">Target Branch</label>
                            <select value={targetBranchId} onChange={(e) => setTargetBranchId(Number(e.target.value))} className="ent-input h-12 w-full" required>
                                <option value={0}>Select target...</option>
                                {branches?.filter((b: any) => b.id !== sourceBranchId).map((b: any) => (
                                    <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-950 uppercase tracking-widest">Remarks (Optional)</label>
                        <input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)} className="ent-input h-11 w-full" placeholder="Reason for transfer..." />
                    </div>
                </div>

                {/* Items */}
                <div className="ent-card bg-white p-8 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em]">Transfer Items</h2>
                        <button type="button" onClick={addItem} className="flex items-center gap-2 px-4 h-9 bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-slate-200 transition-colors">
                            <Plus className="w-3.5 h-3.5" /> Add Item
                        </button>
                    </div>

                    <div className="space-y-4">
                        {items.map((item, index) => (
                            <div key={index} className="flex items-end gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                                <div className="flex-1 space-y-2">
                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Part</label>
                                    <select value={item.partMasterId} onChange={(e) => updateItem(index, 'partMasterId', Number(e.target.value))} className="ent-input h-10 w-full text-sm" required>
                                        <option value={0}>Select part...</option>
                                        {parts?.map((p: any) => (
                                            <option key={p.id} value={p.id}>{p.partNumber} — {p.partName}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="w-32 space-y-2">
                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Quantity</label>
                                    <input type="number" min={1} value={item.quantity} onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))} className="ent-input h-10 w-full text-sm" required />
                                </div>
                                {items.length > 1 && (
                                    <button type="button" onClick={() => removeItem(index)} className="p-2 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-lg transition-colors mb-0.5">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Summary */}
                <div className="flex items-center justify-between bg-slate-900 text-white p-6 rounded-2xl">
                    <div className="flex items-center gap-3">
                        <Package className="w-5 h-5 text-primary-400" />
                        <span className="text-sm font-bold">{items.filter((i) => i.partMasterId > 0).length} item(s) ready to transfer</span>
                    </div>
                    <button type="submit" disabled={isLoading} className="flex items-center gap-2 px-8 h-11 bg-primary-500 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-600 transition-colors">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Truck className="w-4 h-4" /> Create & Dispatch</>}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateTransfer;
