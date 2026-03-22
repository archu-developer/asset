import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, TrendingDown } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useGetDepreciationQuery, useUpdateDepreciationMutation } from '../../store/api/depreciationApiSlice';
import { useGetAssetUnitsQuery } from '../../store/api/assetLifecycleApiSlice';
import SearchableSelect from '../../components/common/SearchableSelect';

const EditDepreciation = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { addToast } = useToast();

    const { data: record, isLoading: isLoadingRecord } = useGetDepreciationQuery(Number(id));
    const { data: assetUnits } = useGetAssetUnitsQuery(undefined);
    const [updateDepreciation, { isLoading }] = useUpdateDepreciationMutation();

    const [form, setForm] = useState({
        assetUnitId: '',
        purchaseValue: '',
        residualValue: '',
        usefulLifeYears: '',
        depreciationMethod: 'StraightLine',
        depreciationRate: '',
        notes: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (record) {
            setForm({
                assetUnitId: String(record.assetUnitId || ''),
                purchaseValue: String(record.purchaseValue ?? ''),
                residualValue: String(record.residualValue ?? ''),
                usefulLifeYears: String(record.usefulLifeYears ?? ''),
                depreciationMethod: record.depreciationMethod || 'StraightLine',
                depreciationRate: String(record.depreciationRate ?? ''),
                notes: record.notes || '',
            });
        }
    }, [record]);

    const validate = () => {
        const errs: Record<string, string> = {};
        if (!form.assetUnitId) errs.assetUnitId = 'Asset unit is required';
        if (!form.purchaseValue || Number(form.purchaseValue) <= 0) errs.purchaseValue = 'Purchase value is required';
        if (!form.residualValue && form.residualValue !== '0') errs.residualValue = 'Residual value is required';
        if (!form.usefulLifeYears || Number(form.usefulLifeYears) < 1) errs.usefulLifeYears = 'Useful life is required';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        try {
            await updateDepreciation({
                id: Number(id),
                assetUnitId: Number(form.assetUnitId),
                purchaseValue: Number(form.purchaseValue),
                residualValue: Number(form.residualValue),
                usefulLifeYears: Number(form.usefulLifeYears),
                depreciationMethod: form.depreciationMethod,
                depreciationRate: form.depreciationRate ? Number(form.depreciationRate) : 0,
                notes: form.notes || undefined,
            }).unwrap();
            addToast('Depreciation record updated', 'success');
            navigate('/depreciation');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to update depreciation record', 'error');
        }
    };

    const annualDepreciation = form.depreciationMethod === 'StraightLine' && form.purchaseValue && form.residualValue && form.usefulLifeYears
        ? ((Number(form.purchaseValue) - Number(form.residualValue)) / Number(form.usefulLifeYears)).toFixed(2)
        : null;

    if (isLoadingRecord) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pb-12">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/depreciation')} className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all">
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Edit Depreciation</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">Update asset depreciation schedule</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="ent-card bg-white p-6 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center">
                        <TrendingDown className="w-5 h-5 text-indigo-600" />
                    </div>
                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">Depreciation Details</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <SearchableSelect
                            label="Asset Unit *"
                            options={assetUnits?.map((u: any) => ({ id: u.id, label: `${u.assetName} — ${u.serialNumber}`, subLabel: u.status })) || []}
                            value={form.assetUnitId}
                            onChange={val => setForm({ ...form, assetUnitId: String(val) })}
                            placeholder="Select asset unit..."
                        />
                        {errors.assetUnitId && <p className="text-xs text-red-500 mt-1">{errors.assetUnitId}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Purchase Value (₹) *</label>
                        <input type="number" value={form.purchaseValue} onChange={e => setForm({ ...form, purchaseValue: e.target.value })} className="ent-input w-full" placeholder="0" min="0" />
                        {errors.purchaseValue && <p className="text-xs text-red-500">{errors.purchaseValue}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Residual Value (₹) *</label>
                        <input type="number" value={form.residualValue} onChange={e => setForm({ ...form, residualValue: e.target.value })} className="ent-input w-full" placeholder="0" min="0" />
                        {errors.residualValue && <p className="text-xs text-red-500">{errors.residualValue}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Useful Life (Years) *</label>
                        <input type="number" value={form.usefulLifeYears} onChange={e => setForm({ ...form, usefulLifeYears: e.target.value })} className="ent-input w-full" placeholder="e.g. 5" min="1" />
                        {errors.usefulLifeYears && <p className="text-xs text-red-500">{errors.usefulLifeYears}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Depreciation Method *</label>
                        <select value={form.depreciationMethod} onChange={e => setForm({ ...form, depreciationMethod: e.target.value })} className="ent-input w-full">
                            <option value="StraightLine">Straight Line</option>
                            <option value="DecliningBalance">Declining Balance</option>
                        </select>
                    </div>

                    {form.depreciationMethod === 'DecliningBalance' && (
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Depreciation Rate (%)</label>
                            <input type="number" value={form.depreciationRate} onChange={e => setForm({ ...form, depreciationRate: e.target.value })} className="ent-input w-full" placeholder="e.g. 20" min="0" max="100" step="0.01" />
                        </div>
                    )}

                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Notes</label>
                        <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="ent-input w-full min-h-[80px] resize-none" placeholder="Additional notes..." />
                    </div>

                    {annualDepreciation && (
                        <div className="md:col-span-2 bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3">
                            <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Estimated Annual Depreciation (Straight Line)</p>
                            <p className="text-lg font-black text-indigo-900 mt-1">
                                ₹{Number(annualDepreciation).toLocaleString('en-IN')} / year
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3 pt-2">
                    <button type="submit" disabled={isLoading} className="flex-1 h-11 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Update Record</>}
                    </button>
                    <button type="button" onClick={() => navigate('/depreciation')} className="flex-1 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">Cancel</button>
                </div>
            </form>
        </div>
    );
};

export default EditDepreciation;
