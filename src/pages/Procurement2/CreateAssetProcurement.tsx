import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, ShoppingCart } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useCreateProcurementMutation } from '../../store/api/assetProcurementApiSlice';
import { useGetVendorsQuery, useGetVendorAssetsQuery } from '../../store/api/vendorApiSlice';

const CreateAssetProcurement = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();

    const { data: vendors } = useGetVendorsQuery(undefined);
    const [createProcurement, { isLoading }] = useCreateProcurementMutation();

    const [form, setForm] = useState({
        vendorId: '',
        assetMasterId: '',
        quantity: '1',
        unitPrice: '',
        paymentStatus: 'PendingPayment',
        paidAmount: '',
        purchaseDate: '',
        invoiceNumber: '',
        notes: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const { data: vendorAssets } = useGetVendorAssetsQuery(Number(form.vendorId), { skip: !form.vendorId });

    const totalAmount = Number(form.quantity || 0) * Number(form.unitPrice || 0);

    const validate = () => {
        const errs: Record<string, string> = {};
        if (!form.vendorId) errs.vendorId = 'Vendor is required';
        if (!form.assetMasterId) errs.assetMasterId = 'Asset is required';
        if (!form.quantity || Number(form.quantity) < 1) errs.quantity = 'Quantity must be at least 1';
        if (!form.unitPrice || Number(form.unitPrice) <= 0) errs.unitPrice = 'Unit price is required';
        if (!form.purchaseDate) errs.purchaseDate = 'Purchase date is required';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        try {
            await createProcurement({
                ...form,
                vendorId: Number(form.vendorId),
                assetMasterId: Number(form.assetMasterId),
                quantity: Number(form.quantity),
                unitPrice: Number(form.unitPrice),
                totalAmount,
                paidAmount: form.paidAmount ? Number(form.paidAmount) : undefined,
            }).unwrap();
            addToast('Procurement created successfully', 'success');
            navigate('/procurement/asset');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to create procurement', 'error');
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/procurement/asset')}
                    className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">New Asset Procurement</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">Record a new asset purchase</p>
                </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="ent-card bg-white p-6 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
                        <ShoppingCart className="w-5 h-5 text-amber-600" />
                    </div>
                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">Procurement Details</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Vendor */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Vendor *</label>
                        <select value={form.vendorId} onChange={e => setForm({ ...form, vendorId: e.target.value, assetMasterId: '' })} className="ent-input w-full">
                            <option value="">Select vendor</option>
                            {vendors?.map((v: any) => <option key={v.id} value={v.id}>{v.vendorName}</option>)}
                        </select>
                        {errors.vendorId && <p className="text-xs text-red-500">{errors.vendorId}</p>}
                    </div>

                    {/* Asset */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Asset *</label>
                        <select
                            value={form.assetMasterId}
                            onChange={e => {
                                const selected = vendorAssets?.find((a: any) => String(a.assetMasterId) === e.target.value);
                                setForm({
                                    ...form,
                                    assetMasterId: e.target.value,
                                    unitPrice: selected?.unitPrice != null ? String(selected.unitPrice) : form.unitPrice,
                                });
                            }}
                            className="ent-input w-full"
                            disabled={!form.vendorId}
                        >
                            <option value="">{form.vendorId ? 'Select asset' : 'Select vendor first'}</option>
                            {vendorAssets?.map((a: any) => (
                                <option key={a.assetMasterId} value={a.assetMasterId}>{a.assetName}</option>
                            ))}
                        </select>
                        {errors.assetMasterId && <p className="text-xs text-red-500">{errors.assetMasterId}</p>}
                        {form.vendorId && vendorAssets?.length === 0 && (
                            <p className="text-xs text-amber-600">No assets linked to this vendor. Add assets in Vendor Management first.</p>
                        )}
                    </div>

                    {/* Quantity */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Quantity *</label>
                        <input
                            type="number"
                            value={form.quantity}
                            onChange={e => setForm({ ...form, quantity: e.target.value })}
                            className="ent-input w-full"
                            min="1"
                        />
                        {errors.quantity && <p className="text-xs text-red-500">{errors.quantity}</p>}
                    </div>

                    {/* Unit Price */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Unit Price (₹) *</label>
                        <input
                            type="number"
                            value={form.unitPrice}
                            onChange={e => setForm({ ...form, unitPrice: e.target.value })}
                            className="ent-input w-full"
                            placeholder="0"
                            min="0"
                        />
                        {errors.unitPrice && <p className="text-xs text-red-500">{errors.unitPrice}</p>}
                    </div>

                    {/* Total Amount (computed) */}
                    <div className="md:col-span-2">
                        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Amount</span>
                            <span className="text-lg font-black text-slate-900">
                                {totalAmount.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}
                            </span>
                        </div>
                    </div>

                    {/* Payment Status */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Payment Status</label>
                        <select value={form.paymentStatus} onChange={e => setForm({ ...form, paymentStatus: e.target.value })} className="ent-input w-full">
                            <option value="PendingPayment">Pending Payment</option>
                            <option value="PartiallyPaid">Partially Paid</option>
                            <option value="FullyPaid">Fully Paid</option>
                            <option value="OnHold">On Hold</option>
                        </select>
                    </div>

                    {/* Paid Amount */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Paid Amount (₹)</label>
                        <input
                            type="number"
                            value={form.paidAmount}
                            onChange={e => setForm({ ...form, paidAmount: e.target.value })}
                            className="ent-input w-full"
                            placeholder="0"
                            min="0"
                        />
                    </div>

                    {/* Purchase Date */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Purchase Date *</label>
                        <input
                            type="date"
                            value={form.purchaseDate}
                            onChange={e => setForm({ ...form, purchaseDate: e.target.value })}
                            className="ent-input w-full"
                        />
                        {errors.purchaseDate && <p className="text-xs text-red-500">{errors.purchaseDate}</p>}
                    </div>

                    {/* Invoice Number */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Invoice Number</label>
                        <input
                            type="text"
                            value={form.invoiceNumber}
                            onChange={e => setForm({ ...form, invoiceNumber: e.target.value })}
                            className="ent-input w-full font-mono"
                            placeholder="INV-2024-001"
                        />
                    </div>

                    {/* Notes */}
                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Notes</label>
                        <textarea
                            value={form.notes}
                            onChange={e => setForm({ ...form, notes: e.target.value })}
                            className="ent-input w-full min-h-[70px] resize-none"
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
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Create Procurement</>}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/procurement/asset')}
                        className="flex-1 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateAssetProcurement;
