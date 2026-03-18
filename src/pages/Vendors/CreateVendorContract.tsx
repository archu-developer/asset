import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, FileText } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useCreateVendorContractMutation } from '../../store/api/vendorContractApiSlice';
import { useGetVendorsQuery } from '../../store/api/vendorApiSlice';
import SearchableSelect from '../../components/common/SearchableSelect';

const BILLING_CYCLES = ['Monthly', 'Quarterly', 'HalfYearly', 'Yearly', 'Custom'];

const CreateVendorContract = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();

    const { data: vendors } = useGetVendorsQuery(undefined);
    const [createContract, { isLoading }] = useCreateVendorContractMutation();

    const [form, setForm] = useState({
        vendorId: '',
        contractName: '',
        contractStartDate: '',
        contractEndDate: '',
        contractAmount: '',
        billingCycle: '',
        customIntervalDays: '',
        notes: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validate = () => {
        const errs: Record<string, string> = {};
        if (!form.vendorId) errs.vendorId = 'Vendor is required';
        if (!form.contractName.trim()) errs.contractName = 'Contract name is required';
        if (!form.contractStartDate) errs.contractStartDate = 'Start date is required';
        if (!form.contractEndDate) errs.contractEndDate = 'End date is required';
        if (!form.contractAmount) errs.contractAmount = 'Amount is required';
        if (!form.billingCycle) errs.billingCycle = 'Billing cycle is required';
        if (form.billingCycle === 'Custom' && !form.customIntervalDays) errs.customIntervalDays = 'Custom interval days required';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        try {
            await createContract({
                ...form,
                vendorId: Number(form.vendorId),
                contractAmount: Number(form.contractAmount),
                customIntervalDays: form.customIntervalDays ? Number(form.customIntervalDays) : undefined,
            }).unwrap();
            addToast('Contract created successfully', 'success');
            navigate('/vendors/contracts');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to create contract', 'error');
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/vendors/contracts')}
                    className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">New Vendor Contract</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">Create a new vendor contract</p>
                </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="ent-card bg-white p-6 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">Contract Details</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Vendor */}
                    <div className="md:col-span-2">
                        <SearchableSelect
                            label="Vendor *"
                            options={vendors?.map((v: any) => ({ id: v.id, label: v.vendorName, subLabel: v.contactEmail })) || []}
                            value={form.vendorId}
                            onChange={val => setForm({ ...form, vendorId: String(val) })}
                            placeholder="Select vendor..."
                        />
                        {errors.vendorId && <p className="text-xs text-red-500 mt-1">{errors.vendorId}</p>}
                    </div>

                    {/* Contract Name */}
                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Contract Name *</label>
                        <input
                            type="text"
                            value={form.contractName}
                            onChange={e => setForm({ ...form, contractName: e.target.value })}
                            className="ent-input w-full"
                            placeholder="e.g. Annual IT Support Contract"
                        />
                        {errors.contractName && <p className="text-xs text-red-500">{errors.contractName}</p>}
                    </div>

                    {/* Start Date */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Start Date *</label>
                        <input
                            type="date"
                            value={form.contractStartDate}
                            onChange={e => setForm({ ...form, contractStartDate: e.target.value })}
                            className="ent-input w-full"
                        />
                        {errors.contractStartDate && <p className="text-xs text-red-500">{errors.contractStartDate}</p>}
                    </div>

                    {/* End Date */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">End Date *</label>
                        <input
                            type="date"
                            value={form.contractEndDate}
                            onChange={e => setForm({ ...form, contractEndDate: e.target.value })}
                            className="ent-input w-full"
                        />
                        {errors.contractEndDate && <p className="text-xs text-red-500">{errors.contractEndDate}</p>}
                    </div>

                    {/* Amount */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Contract Amount (₹) *</label>
                        <input
                            type="number"
                            value={form.contractAmount}
                            onChange={e => setForm({ ...form, contractAmount: e.target.value })}
                            className="ent-input w-full"
                            placeholder="0"
                            min="0"
                        />
                        {errors.contractAmount && <p className="text-xs text-red-500">{errors.contractAmount}</p>}
                    </div>

                    {/* Billing Cycle */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Billing Cycle *</label>
                        <select
                            value={form.billingCycle}
                            onChange={e => setForm({ ...form, billingCycle: e.target.value, customIntervalDays: '' })}
                            className="ent-input w-full"
                        >
                            <option value="">Select cycle</option>
                            {BILLING_CYCLES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        {errors.billingCycle && <p className="text-xs text-red-500">{errors.billingCycle}</p>}
                    </div>

                    {/* Custom Interval Days */}
                    {form.billingCycle === 'Custom' && (
                        <div className="md:col-span-2 space-y-1.5">
                            <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Custom Interval (Days) *</label>
                            <input
                                type="number"
                                value={form.customIntervalDays}
                                onChange={e => setForm({ ...form, customIntervalDays: e.target.value })}
                                className="ent-input w-full"
                                placeholder="e.g. 45"
                                min="1"
                            />
                            {errors.customIntervalDays && <p className="text-xs text-red-500">{errors.customIntervalDays}</p>}
                        </div>
                    )}

                    {/* Notes */}
                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Notes</label>
                        <textarea
                            value={form.notes}
                            onChange={e => setForm({ ...form, notes: e.target.value })}
                            className="ent-input w-full min-h-[80px] resize-none"
                            placeholder="Additional notes..."
                        />
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 pt-2">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex-1 h-11 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10"
                    >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Create Contract</>}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/vendors/contracts')}
                        className="flex-1 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateVendorContract;
