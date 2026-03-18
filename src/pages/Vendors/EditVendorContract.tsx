import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, FileText } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useGetVendorContractQuery, useUpdateVendorContractMutation } from '../../store/api/vendorContractApiSlice';
import { useGetVendorsQuery } from '../../store/api/vendorApiSlice';

const BILLING_CYCLES = ['Monthly', 'Quarterly', 'HalfYearly', 'Yearly', 'Custom'];

const EditVendorContract = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { addToast } = useToast();
    const contractId = Number(id);

    const { data: contract, isLoading: isLoadingContract } = useGetVendorContractQuery(contractId);
    const { data: vendors } = useGetVendorsQuery(undefined);
    const [updateContract, { isLoading }] = useUpdateVendorContractMutation();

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

    useEffect(() => {
        if (contract) {
            setForm({
                vendorId: String(contract.vendorId),
                contractName: contract.contractName || '',
                contractStartDate: contract.contractStartDate ? new Date(contract.contractStartDate).toISOString().split('T')[0] : '',
                contractEndDate: contract.contractEndDate ? new Date(contract.contractEndDate).toISOString().split('T')[0] : '',
                contractAmount: String(contract.contractAmount || ''),
                billingCycle: contract.billingCycle || '',
                customIntervalDays: contract.customIntervalDays ? String(contract.customIntervalDays) : '',
                notes: contract.notes || '',
            });
        }
    }, [contract]);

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
            await updateContract({
                id: contractId,
                vendorId: Number(form.vendorId),
                contractName: form.contractName,
                contractStartDate: form.contractStartDate,
                contractEndDate: form.contractEndDate,
                contractAmount: Number(form.contractAmount),
                billingCycle: form.billingCycle,
                customIntervalDays: form.customIntervalDays ? Number(form.customIntervalDays) : undefined,
                notes: form.notes || undefined,
            }).unwrap();
            addToast('Contract updated successfully', 'success');
            navigate('/vendors/contracts');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to update contract', 'error');
        }
    };

    if (isLoadingContract) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pb-12">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/vendors/contracts')}
                    className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Edit Contract</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">Update vendor contract details</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="ent-card bg-white p-6 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">Contract Details</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Vendor *</label>
                        <select value={form.vendorId} onChange={e => setForm({ ...form, vendorId: e.target.value })} className="ent-input w-full">
                            <option value="">Select vendor</option>
                            {vendors?.map((v: any) => <option key={v.id} value={v.id}>{v.vendorName}</option>)}
                        </select>
                        {errors.vendorId && <p className="text-xs text-red-500">{errors.vendorId}</p>}
                    </div>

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

                <div className="flex items-center gap-3 pt-2">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex-1 h-11 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10"
                    >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Update Contract</>}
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

export default EditVendorContract;
