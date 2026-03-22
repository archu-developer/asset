import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Wrench, Plus, Trash2, Loader2, Send, Tag } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useCreateIntakeMutation } from '../../store/api/serviceIntakeApiSlice';
import { useGetBranchStockQuery } from '../../store/api/inventoryApiSlice';
import { useGetAssetUnitsQuery } from '../../store/api/assetLifecycleApiSlice';
import type { RootState } from '../../store';
import SearchableSelect from '../../components/common/SearchableSelect';

interface IntakeItem {
    assetMasterId: number;
    damagedAssetUnitId: number | null;
    damagedQuantity: number;
    failureCategory: string;
    damageDescription: string;
}

const failureCategories = [
    'AccidentalDamage',
    'ManufacturingDefect',
    'WearAndTear',
    'ElectricalFailure',
    'SoftwareIssue',
    'Other',
];

const UnitPicker = ({ assetMasterId, branchId, value, onChange }: { assetMasterId: number; branchId: number; value: number | null; onChange: (id: number | null) => void }) => {
    const { data: units } = useGetAssetUnitsQuery(
        { assetMasterId, branchId },
        { skip: !assetMasterId || !branchId }
    );
    const available = units?.filter((u: any) => ['Available', 'Assigned', 'Transferred'].includes(u.status)) || [];
    if (!assetMasterId || available.length === 0) return null;
    return (
        <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-1"><Tag className="w-3 h-3" /> Specific Unit (Serial)</label>
            <select
                value={value ?? ''}
                onChange={e => onChange(e.target.value ? Number(e.target.value) : null)}
                className="ent-input h-10 w-full text-sm"
            >
                <option value="">Select unit...</option>
                {available.map((u: any) => (
                    <option key={u.id} value={u.id}>{u.serialNumber}</option>
                ))}
            </select>
        </div>
    );
};

const CreateServiceIntake = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { user } = useSelector((state: RootState) => state.auth);
    const branchId = user?.branchId ?? 0;
    const { data: stock } = useGetBranchStockQuery(branchId, { skip: !branchId });
    const [createIntake, { isLoading }] = useCreateIntakeMutation();

    const [priority, setPriority] = useState('NORMAL');
    const [notes, setNotes] = useState('');
    const [items, setItems] = useState<IntakeItem[]>([{ assetMasterId: 0, damagedAssetUnitId: null, damagedQuantity: 1, failureCategory: 'Other', damageDescription: '' }]);

    const addItem = () => {
        setItems([...items, { assetMasterId: 0, damagedAssetUnitId: null, damagedQuantity: 1, failureCategory: 'Other', damageDescription: '' }]);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: keyof IntakeItem, value: string | number | null) => {
        const updated = [...items];
        // Reset unit selection when asset type changes
        if (field === 'assetMasterId') {
            updated[index] = { ...updated[index], [field]: value as number, damagedAssetUnitId: null };
        } else {
            updated[index] = { ...updated[index], [field]: value };
        }
        setItems(updated);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const validItems = items.filter((i) => i.assetMasterId > 0 && i.damagedQuantity > 0);
        if (validItems.length === 0) {
            addToast('Add at least one valid item', 'error');
            return;
        }

        try {
            await createIntake({
                priority,
                notes: notes || undefined,
                items: validItems.map(i => ({
                    assetMasterId: i.assetMasterId,
                    damagedAssetUnitId: i.damagedAssetUnitId || undefined,
                    damagedQuantity: i.damagedQuantity,
                    failureCategory: i.failureCategory,
                    damageDescription: i.damageDescription || undefined,
                })),
            }).unwrap();
            addToast('Service intake created as draft', 'success');
            navigate('/branch/service-intakes');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to create intake', 'error');
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Report Damaged Assets</h1>
                <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-primary-500" />
                    Create a service intake for damaged or defective assets
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Intake Info */}
                <div className="ent-card bg-white p-8 space-y-6">
                    <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em]">Intake Details</h2>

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
                            <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className="ent-input h-12 w-full" placeholder="Describe the damage situation..." />
                        </div>
                    </div>
                </div>

                {/* Items */}
                <div className="ent-card bg-white p-8 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em]">Damaged Assets</h2>
                        <button type="button" onClick={addItem} className="flex items-center gap-2 px-4 h-9 bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-slate-200 transition-colors">
                            <Plus className="w-3.5 h-3.5" /> Add Asset
                        </button>
                    </div>

                    <div className="space-y-4">
                        {items.map((item, index) => (
                            <div key={index} className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                                <div className="flex flex-col md:flex-row items-stretch md:items-end gap-4">
                                    <div className="flex-1">
                                        <SearchableSelect
                                            label="Asset"
                                            options={stock?.map((s: any) => ({
                                                id: s.assetMasterId,
                                                label: s.assetName || s.assetMaster?.assetName,
                                                subLabel: `${s.assetNumber || s.assetMaster?.assetNumber} (Avail: ${s.availableQuantity})`
                                            })) || []}
                                            value={item.assetMasterId || ''}
                                            onChange={(val) => updateItem(index, 'assetMasterId', Number(val))}
                                            placeholder="Select asset..."
                                        />
                                    </div>
                                    <div className="w-full md:w-32 space-y-2">
                                        <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest ml-1">Damaged Qty</label>
                                        <input type="number" min={1} value={item.damagedQuantity} onChange={(e) => updateItem(index, 'damagedQuantity', Number(e.target.value))} className="ent-input h-12 w-full text-base font-black px-4" required />
                                    </div>
                                    {items.length > 1 && (
                                        <button type="button" onClick={() => removeItem(index)} className="h-12 px-4 hover:bg-red-50 text-red-400 hover:text-red-600 border border-slate-200 rounded-xl transition-all flex items-center justify-center gap-2">
                                            <Trash2 className="w-4 h-4" />
                                            <span className="md:hidden text-[10px] font-black uppercase tracking-widest">Remove</span>
                                        </button>
                                    )}
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Failure Category</label>
                                        <select value={item.failureCategory} onChange={(e) => updateItem(index, 'failureCategory', e.target.value)} className="ent-input h-10 w-full text-sm">
                                            {failureCategories.map((cat) => (
                                                <option key={cat} value={cat}>{cat.replace(/([A-Z])/g, ' $1').trim()}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <UnitPicker
                                        assetMasterId={item.assetMasterId}
                                        branchId={branchId}
                                        value={item.damagedAssetUnitId}
                                        onChange={(id) => updateItem(index, 'damagedAssetUnitId', id)}
                                    />
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Description</label>
                                        <input type="text" value={item.damageDescription} onChange={(e) => updateItem(index, 'damageDescription', e.target.value)} className="ent-input h-10 w-full text-sm" placeholder="Describe the damage..." />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Submit */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <button type="submit" disabled={isLoading} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-10 h-14 bg-slate-900 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-primary-500 transition-all shadow-xl shadow-slate-900/10 active:scale-95">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> Save as Draft</>}
                    </button>
                    <button type="button" onClick={() => navigate('/branch/service-intakes')} className="flex-1 sm:flex-none px-10 h-14 border-2 border-slate-200 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] text-slate-950 hover:bg-slate-50 transition-colors">
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateServiceIntake;
