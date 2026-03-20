import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, ShieldCheck } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useGetAMCContractQuery, useUpdateAMCContractMutation } from '../../store/api/amcApiSlice';
import { useGetVendorsQuery } from '../../store/api/vendorApiSlice';
import { useGetAssetUnitsQuery } from '../../store/api/assetLifecycleApiSlice';

const toDateInput = (d: string | null | undefined) => {
    if (!d) return '';
    return new Date(d).toISOString().split('T')[0];
};

const EditAMC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { addToast } = useToast();

    const { data: amc, isLoading: isFetching } = useGetAMCContractQuery(Number(id));
    const { data: vendors } = useGetVendorsQuery({ status: 'Active' });
    const { data: assetUnits } = useGetAssetUnitsQuery(undefined);
    const [updateAMC, { isLoading }] = useUpdateAMCContractMutation();

    const [form, setForm] = useState({
        assetUnitId: '',
        vendorId: '',
        amcStartDate: '',
        amcEndDate: '',
        amcAmount: '',
        notes: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (amc) {
            setForm({
                assetUnitId: String(amc.assetUnitId),
                vendorId: String(amc.vendorId),
                amcStartDate: toDateInput(amc.amcStartDate),
                amcEndDate: toDateInput(amc.amcEndDate),
                amcAmount: String(amc.amcAmount),
                notes: amc.notes || '',
            });
        }
    }, [amc]);

    const validate = () => {
        const errs: Record<string, string> = {};
        if (!form.assetUnitId) errs.assetUnitId = 'Asset unit is required';
        if (!form.vendorId) errs.vendorId = 'Vendor is required';
        if (!form.amcStartDate) errs.amcStartDate = 'Start date is required';
        if (!form.amcEndDate) errs.amcEndDate = 'End date is required';
        if (!form.amcAmount || Number(form.amcAmount) <= 0) errs.amcAmount = 'AMC amount is required';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        try {
            await updateAMC({
                id: Number(id),
                assetUnitId: Number(form.assetUnitId),
                vendorId: Number(form.vendorId),
                amcStartDate: form.amcStartDate,
                amcEndDate: form.amcEndDate,
                amcAmount: Number(form.amcAmount),
                notes: form.notes || null,
            }).unwrap();
            addToast('AMC contract updated successfully', 'success');
            navigate(`/maintenance/amc/${id}`);
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to update AMC contract', 'error');
        }
    };

    if (isFetching) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pb-12">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate(`/maintenance/amc/${id}`)} className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all">
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Edit AMC Contract</h1>
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">{amc?.amcNumber}</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="ent-card bg-white p-6 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    </div>
                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">AMC Details</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Asset Unit *</label>
                        <select value={form.assetUnitId} onChange={e => setForm({ ...form, assetUnitId: e.target.value })} className="ent-input w-full">
                            <option value="">Select asset unit</option>
                            {assetUnits?.map((u: any) => (
                                <option key={u.id} value={u.id}>{u.assetName} — {u.serialNumber}</option>
                            ))}
                        </select>
                        {errors.assetUnitId && <p className="text-xs text-red-500">{errors.assetUnitId}</p>}
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Vendor *</label>
                        <select value={form.vendorId} onChange={e => setForm({ ...form, vendorId: e.target.value })} className="ent-input w-full">
                            <option value="">Select vendor</option>
                            {vendors?.map((v: any) => <option key={v.id} value={v.id}>{v.vendorName}</option>)}
                        </select>
                        {errors.vendorId && <p className="text-xs text-red-500">{errors.vendorId}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">AMC Start Date *</label>
                        <input type="date" value={form.amcStartDate} onChange={e => setForm({ ...form, amcStartDate: e.target.value })} className="ent-input w-full" />
                        {errors.amcStartDate && <p className="text-xs text-red-500">{errors.amcStartDate}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">AMC End Date *</label>
                        <input type="date" value={form.amcEndDate} onChange={e => setForm({ ...form, amcEndDate: e.target.value })} className="ent-input w-full" />
                        {errors.amcEndDate && <p className="text-xs text-red-500">{errors.amcEndDate}</p>}
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">AMC Amount (₹) *</label>
                        <input type="number" value={form.amcAmount} onChange={e => setForm({ ...form, amcAmount: e.target.value })} className="ent-input w-full" placeholder="0" min="0" />
                        {errors.amcAmount && <p className="text-xs text-red-500">{errors.amcAmount}</p>}
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Notes</label>
                        <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="ent-input w-full min-h-[70px] resize-none" placeholder="Additional notes..." />
                    </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                    <button type="submit" disabled={isLoading} className="flex-1 h-11 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Save Changes</>}
                    </button>
                    <button type="button" onClick={() => navigate(`/maintenance/amc/${id}`)} className="flex-1 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">Cancel</button>
                </div>
            </form>
        </div>
    );
};

export default EditAMC;
