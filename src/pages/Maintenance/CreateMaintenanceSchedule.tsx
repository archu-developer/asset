import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, Wrench } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useCreateScheduleMutation } from '../../store/api/maintenanceApiSlice';
import { useGetVendorsQuery } from '../../store/api/vendorApiSlice';
import { useGetAssetUnitsQuery } from '../../store/api/assetLifecycleApiSlice';
import SearchableSelect from '../../components/common/SearchableSelect';

const FREQUENCIES = ['Monthly', 'Every2Months', 'Every3Months', 'Every6Months', 'Yearly', 'Custom'];

const CreateMaintenanceSchedule = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();

    const { data: vendors } = useGetVendorsQuery({ status: 'Active' });
    const { data: assetUnits } = useGetAssetUnitsQuery(undefined);
    const [createSchedule, { isLoading }] = useCreateScheduleMutation();

    const [form, setForm] = useState({
        assetUnitId: '',
        maintenanceFrequency: '',
        customIntervalDays: '',
        lastServiceDate: '',
        nextServiceDate: '',
        vendorId: '',
        assignedTechnician: '',
        serviceCost: '',
        notes: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validate = () => {
        const errs: Record<string, string> = {};
        if (!form.assetUnitId) errs.assetUnitId = 'Asset unit is required';
        if (!form.maintenanceFrequency) errs.maintenanceFrequency = 'Frequency is required';
        if (form.maintenanceFrequency === 'Custom' && !form.customIntervalDays) errs.customIntervalDays = 'Custom interval days required';
        if (!form.lastServiceDate) errs.lastServiceDate = 'Last service date is required';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        try {
            await createSchedule({
                ...form,
                assetUnitId: Number(form.assetUnitId),
                vendorId: form.vendorId ? Number(form.vendorId) : undefined,
                customIntervalDays: form.customIntervalDays ? Number(form.customIntervalDays) : undefined,
                serviceCost: form.serviceCost ? Number(form.serviceCost) : 0,
                nextServiceDate: form.nextServiceDate || undefined,
            }).unwrap();
            addToast('Maintenance schedule created', 'success');
            navigate('/maintenance/schedules');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to create schedule', 'error');
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pb-12">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/maintenance/schedules')} className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all">
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">New Maintenance Schedule</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">Set up preventive maintenance</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="ent-card bg-white p-6 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center">
                        <Wrench className="w-5 h-5 text-orange-600" />
                    </div>
                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">Schedule Details</h2>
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
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Maintenance Frequency *</label>
                        <select value={form.maintenanceFrequency} onChange={e => setForm({ ...form, maintenanceFrequency: e.target.value, customIntervalDays: '' })} className="ent-input w-full">
                            <option value="">Select frequency</option>
                            {FREQUENCIES.map(f => <option key={f} value={f}>{f.replace(/([A-Z])/g, ' $1').trim()}</option>)}
                        </select>
                        {errors.maintenanceFrequency && <p className="text-xs text-red-500">{errors.maintenanceFrequency}</p>}
                    </div>

                    {form.maintenanceFrequency === 'Custom' && (
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Custom Interval (Days) *</label>
                            <input type="number" value={form.customIntervalDays} onChange={e => setForm({ ...form, customIntervalDays: e.target.value })} className="ent-input w-full" placeholder="e.g. 45" min="1" />
                            {errors.customIntervalDays && <p className="text-xs text-red-500">{errors.customIntervalDays}</p>}
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Last Service Date *</label>
                        <input type="date" value={form.lastServiceDate} onChange={e => setForm({ ...form, lastServiceDate: e.target.value })} className="ent-input w-full" />
                        {errors.lastServiceDate && <p className="text-xs text-red-500">{errors.lastServiceDate}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Next Service Date</label>
                        <input type="date" value={form.nextServiceDate} onChange={e => setForm({ ...form, nextServiceDate: e.target.value })} className="ent-input w-full" />
                        <p className="text-[10px] text-slate-400">Leave blank to auto-calculate from last service date + frequency</p>
                    </div>

                    <div>
                        <SearchableSelect
                            label="Vendor (Optional)"
                            options={vendors?.map((v: any) => ({ id: v.id, label: v.vendorName })) || []}
                            value={form.vendorId}
                            onChange={val => setForm({ ...form, vendorId: String(val) })}
                            placeholder="Select vendor..."
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Assigned Technician</label>
                        <input type="text" value={form.assignedTechnician} onChange={e => setForm({ ...form, assignedTechnician: e.target.value })} className="ent-input w-full" placeholder="Technician name" />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Service Cost (₹)</label>
                        <input type="number" value={form.serviceCost} onChange={e => setForm({ ...form, serviceCost: e.target.value })} className="ent-input w-full" placeholder="e.g. 5000" min="0" step="0.01" />
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Notes</label>
                        <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="ent-input w-full min-h-[70px] resize-none" placeholder="Additional notes..." />
                    </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                    <button type="submit" disabled={isLoading} className="flex-1 h-11 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Create Schedule</>}
                    </button>
                    <button type="button" onClick={() => navigate('/maintenance/schedules')} className="flex-1 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">Cancel</button>
                </div>
            </form>
        </div>
    );
};

export default CreateMaintenanceSchedule;
