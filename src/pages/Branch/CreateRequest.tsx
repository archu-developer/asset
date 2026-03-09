import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, Plus, Trash2, Loader2, Send } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useCreateRequestMutation } from '../../store/api/assetRequestApiSlice';
import { useGetPartCatalogQuery } from '../../store/api/inventoryApiSlice';

interface RequestItem {
    assetMasterId: number;
    requestedQuantity: number;
}

const CreateRequest = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { data: assets } = useGetPartCatalogQuery();
    const [createRequest, { isLoading }] = useCreateRequestMutation();

    const [priority, setPriority] = useState('NORMAL');
    const [notes, setNotes] = useState('');
    const [items, setItems] = useState<RequestItem[]>([{ assetMasterId: 0, requestedQuantity: 1 }]);

    const addItem = () => {
        setItems([...items, { assetMasterId: 0, requestedQuantity: 1 }]);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: keyof RequestItem, value: number) => {
        const updated = [...items];
        updated[index] = { ...updated[index], [field]: value };
        setItems(updated);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const validItems = items.filter((i) => i.assetMasterId > 0 && i.requestedQuantity > 0);
        if (validItems.length === 0) {
            addToast('Add at least one valid item', 'error');
            return;
        }

        try {
            await createRequest({ priority, notes: notes || undefined, items: validItems }).unwrap();
            addToast('Request created as draft', 'success');
            navigate('/branch/requests');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to create request', 'error');
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Create Request</h1>
                <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-primary-500" />
                    Request spare assets from head office
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Request Info */}
                <div className="ent-card bg-white p-8 space-y-6">
                    <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em]">Request Details</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-950 uppercase tracking-widest">Priority</label>
                            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="ent-input h-12 w-full">
                                <option value="NORMAL">Normal</option>
                                <option value="URGENT">Urgent</option>
                                <option value="CRITICAL">Critical</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-950 uppercase tracking-widest">Notes (Optional)</label>
                            <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className="ent-input h-12 w-full" placeholder="Any notes for admin..." />
                        </div>
                    </div>
                </div>

                {/* Items */}
                <div className="ent-card bg-white p-8 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em]">Requested Assets</h2>
                        <button type="button" onClick={addItem} className="flex items-center gap-2 px-4 h-9 bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-slate-200 transition-colors">
                            <Plus className="w-3.5 h-3.5" /> Add Asset
                        </button>
                    </div>

                    <div className="space-y-4">
                        {items.map((item, index) => (
                            <div key={index} className="flex items-end gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                                <div className="flex-1 space-y-2">
                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Asset</label>
                                    <select value={item.assetMasterId} onChange={(e) => updateItem(index, 'assetMasterId', Number(e.target.value))} className="ent-input h-10 w-full text-sm" required>
                                        <option value={0}>Select asset...</option>
                                        {assets?.map((p: any) => (
                                            <option key={p.id} value={p.id}>{p.assetNumber} — {p.assetName}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="w-32 space-y-2">
                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Quantity</label>
                                    <input type="number" min={1} value={item.requestedQuantity} onChange={(e) => updateItem(index, 'requestedQuantity', Number(e.target.value))} className="ent-input h-10 w-full text-sm" required />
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

                {/* Submit */}
                <div className="flex gap-4">
                    <button type="submit" disabled={isLoading} className="flex items-center gap-2 px-8 h-12 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-xl shadow-slate-900/10">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> Save as Draft</>}
                    </button>
                    <button type="button" onClick={() => navigate('/branch/requests')} className="px-8 h-12 border-2 border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest text-slate-950 hover:bg-slate-50 transition-colors">
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateRequest;
