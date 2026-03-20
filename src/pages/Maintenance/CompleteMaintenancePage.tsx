import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, CheckCircle } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useCompleteMaintenanceMutation, useGetScheduleQuery } from '../../store/api/maintenanceApiSlice';
import { useGetVendorsQuery } from '../../store/api/vendorApiSlice';

const CompleteMaintenancePage = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const { addToast } = useToast();

    const { data: schedule } = useGetScheduleQuery(Number(id));
    const { data: vendors } = useGetVendorsQuery({ status: 'Active' });
    const [completeMaintenance, { isLoading }] = useCompleteMaintenanceMutation();

    const [form, setForm] = useState({
        serviceDate: new Date().toISOString().split('T')[0],
        vendorId: '',
        technicianName: '',
        serviceType: 'Preventive',
        cost: '',
        remarks: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validate = () => {
        const errs: Record<string, string> = {};
        if (!form.serviceDate) errs.serviceDate = 'Service date is required';
        if (!form.technicianName.trim()) errs.technicianName = 'Technician name is required';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        try {
            await completeMaintenance({
                id: Number(id),
                ...form,
                vendorId: form.vendorId ? Number(form.vendorId) : undefined,
                cost: form.cost ? Number(form.cost) : undefined,
            }).unwrap();
            addToast('Maintenance completed. Next service date updated.', 'success');
            navigate('/maintenance/schedules');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to complete maintenance', 'error');
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pb-12">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/maintenance/schedules')} className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all">
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Complete Maintenance</h1>
                    {schedule && (
                        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">
                            {schedule.assetName} — {schedule.serialNumber || schedule.assetCode}
                        </p>
                    )}
                </div>
            </div>

            {schedule && (
                <div className="ent-card p-4 bg-blue-50 border-blue-200">
                    <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-blue-600 shrink-0" />
                        <div className="text-xs text-blue-700">
                            <p className="font-bold">Asset: {schedule.assetName}</p>
                            <p>Frequency: {schedule.maintenanceFrequency} · Next service will be auto-calculated after submission</p>
                        </div>
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="ent-card bg-white p-6 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                    </div>
                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">Service Record</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Service Date *</label>
                        <input type="date" value={form.serviceDate} onChange={e => setForm({ ...form, serviceDate: e.target.value })} className="ent-input w-full" />
                        {errors.serviceDate && <p className="text-xs text-red-500">{errors.serviceDate}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Service Type</label>
                        <select value={form.serviceType} onChange={e => setForm({ ...form, serviceType: e.target.value })} className="ent-input w-full">
                            <option value="Preventive">Preventive</option>
                            <option value="Corrective">Corrective</option>
                        </select>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Technician Name *</label>
                        <input type="text" value={form.technicianName} onChange={e => setForm({ ...form, technicianName: e.target.value })} className="ent-input w-full" placeholder="Technician name" />
                        {errors.technicianName && <p className="text-xs text-red-500">{errors.technicianName}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Vendor (Optional)</label>
                        <select value={form.vendorId} onChange={e => setForm({ ...form, vendorId: e.target.value })} className="ent-input w-full">
                            <option value="">Select vendor</option>
                            {vendors?.map((v: any) => <option key={v.id} value={v.id}>{v.vendorName}</option>)}
                        </select>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Service Cost (₹)</label>
                        <input type="number" value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value })} className="ent-input w-full" placeholder="0" min="0" />
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Remarks</label>
                        <textarea value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} className="ent-input w-full min-h-[80px] resize-none" placeholder="Service remarks..." />
                    </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                    <button type="submit" disabled={isLoading} className="flex-1 h-11 bg-emerald-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle className="w-4 h-4" /> Mark as Completed</>}
                    </button>
                    <button type="button" onClick={() => navigate('/maintenance/schedules')} className="flex-1 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">Cancel</button>
                </div>
            </form>
        </div>
    );
};

export default CompleteMaintenancePage;
