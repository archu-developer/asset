import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, ClipboardCheck } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import { useGetAuditRecordQuery, useUpdateAuditRecordMutation } from '../../store/api/auditApiSlice';
import { useGetAssetUnitsQuery } from '../../store/api/assetLifecycleApiSlice';
import SearchableSelect from '../../components/common/SearchableSelect';

const CONDITIONS = ['Good', 'Fair', 'Poor', 'Damaged', 'Missing'];

const EditAuditRecord = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { addToast } = useToast();

    const { data: record, isLoading: isLoadingRecord } = useGetAuditRecordQuery(Number(id));
    const { data: assetUnits } = useGetAssetUnitsQuery(undefined);
    const [updateAudit, { isLoading }] = useUpdateAuditRecordMutation();

    const [form, setForm] = useState({
        assetUnitId: '',
        auditDate: '',
        verifiedBy: '',
        conditionStatus: 'Good',
        remarks: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (record) {
            setForm({
                assetUnitId: String(record.assetUnitId || ''),
                auditDate: record.auditDate ? new Date(record.auditDate).toISOString().split('T')[0] : '',
                verifiedBy: record.verifiedBy || '',
                conditionStatus: record.conditionStatus || 'Good',
                remarks: record.remarks || '',
            });
        }
    }, [record]);

    const validate = () => {
        const errs: Record<string, string> = {};
        if (!form.assetUnitId) errs.assetUnitId = 'Asset unit is required';
        if (!form.auditDate) errs.auditDate = 'Audit date is required';
        if (!form.verifiedBy.trim()) errs.verifiedBy = 'Verified by is required';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        try {
            await updateAudit({
                id: Number(id),
                ...form,
                assetUnitId: Number(form.assetUnitId),
            }).unwrap();
            addToast('Audit record updated', 'success');
            navigate('/audit');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to update audit record', 'error');
        }
    };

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
                <button onClick={() => navigate('/audit')} className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all">
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Edit Audit Record</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">Update asset audit findings</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="ent-card bg-white p-6 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center">
                        <ClipboardCheck className="w-5 h-5 text-teal-600" />
                    </div>
                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">Audit Details</h2>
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
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Audit Date *</label>
                        <input type="date" value={form.auditDate} onChange={e => setForm({ ...form, auditDate: e.target.value })} className="ent-input w-full" />
                        {errors.auditDate && <p className="text-xs text-red-500">{errors.auditDate}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Verified By *</label>
                        <input type="text" value={form.verifiedBy} onChange={e => setForm({ ...form, verifiedBy: e.target.value })} className="ent-input w-full" placeholder="Name of auditor" />
                        {errors.verifiedBy && <p className="text-xs text-red-500">{errors.verifiedBy}</p>}
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Condition Status *</label>
                        <div className="flex flex-wrap gap-2">
                            {CONDITIONS.map(c => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setForm({ ...form, conditionStatus: c })}
                                    className={cn(
                                        'px-4 py-2 rounded-lg text-xs font-black border-2 transition-all',
                                        form.conditionStatus === c
                                            ? 'bg-slate-900 text-white border-slate-900'
                                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                    )}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Remarks</label>
                        <textarea value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} className="ent-input w-full min-h-[100px] resize-none" placeholder="Audit observations and remarks..." />
                    </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                    <button type="submit" disabled={isLoading} className="flex-1 h-11 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Update Audit Record</>}
                    </button>
                    <button type="button" onClick={() => navigate('/audit')} className="flex-1 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">Cancel</button>
                </div>
            </form>
        </div>
    );
};

export default EditAuditRecord;
