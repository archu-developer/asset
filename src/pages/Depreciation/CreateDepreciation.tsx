import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, TrendingDown } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useCreateDepreciationMutation } from '../../store/api/depreciationApiSlice';
import { useGetAssetUnitsQuery } from '../../store/api/assetLifecycleApiSlice';

const CreateDepreciation = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();

    const { data: assetUnits } = useGetAssetUnitsQuery(undefined);
    const [createDepreciation, { isLoading }] = useCreateDepreciationMutation();

    const [form, setForm] = useState({
        assetUnitId: '',
        purchaseValue: '',
        residualValue: '',
        usefulLifeYears: '',
        depreciationMethod: 'StraightLine',
        depreciationRate: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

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
            await createDepreciation({
                ...form,
                assetUnitId: Number(form.assetUnitId),
                purchaseValue: Number(form.purchaseValue),
                residualValue: Number(form.residualValue),
                usefulLifeYears: Number(form.usefulLifeYears),
                depreciationRate: form.depreciationRate ? Number(form.depreciationRate) : undefined,
            }).unwrap();
            addToast('Depreciation record created', 'success');
            navigate('/depreciation');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to create depreciation record', 'error');
        }
    };

    const annualDepreciation = form.depreciationMethod === 'StraightLine' && form.purchaseValue && form.residualValue && form.usefulLifeYears
        ? ((Number(form.purchaseValue) - Number(form.residualValue)) / Number(form.usefulLifeYears)).toFixed(2)
        : null;

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pb-12">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/depreciation')} className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all">
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Add Depreciation</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">Set up asset depreciation schedule</p>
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
                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Asset Unit *</label>
                        <select value={form.assetUnitId} onChange={e => {
                            const selectedUnit = assetUnits?.find((u: any) => u.id === Number(e.target.value));
                            setForm(prev => ({
                                ...prev,
                                assetUnitId: e.target.value,
                                purchaseValue: selectedUnit?.unitCost ? String(selectedUnit.unitCost) : prev.purchaseValue,
                            }));
                        }} className="ent-input w-full">
                            <option value="">Select asset unit</option>
                            {assetUnits?.map((u: any) => (
                                <option key={u.id} value={u.id}>{u.assetName} — {u.serialNumber}</option>
                            ))}
                        </select>
                        {errors.assetUnitId && <p className="text-xs text-red-500">{errors.assetUnitId}</p>}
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
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Create Record</>}
                    </button>
                    <button type="button" onClick={() => navigate('/depreciation')} className="flex-1 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">Cancel</button>
                </div>
            </form>
        </div>
    );
};

export default CreateDepreciation;
