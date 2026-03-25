import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, ShoppingCart, Info, Upload, X, FileText, Image } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useCreateProcurementMutation } from '../../store/api/assetProcurementApiSlice';
import { useGetVendorsQuery, useGetVendorAssetsQuery } from '../../store/api/vendorApiSlice';
import { useUploadDocumentMutation } from '../../store/api/documentApiSlice';
import SearchableSelect from '../../components/common/SearchableSelect';

const CreateAssetProcurement = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();

    const { data: vendors } = useGetVendorsQuery(undefined);
    const [createProcurement, { isLoading }] = useCreateProcurementMutation();
    const [uploadDocument] = useUploadDocumentMutation();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [attachedFiles, setAttachedFiles] = useState<File[]>([]);

    const [form, setForm] = useState({
        vendorId: '',
        assetMasterId: '',
        quantity: '1',
        unitPrice: '',
        paymentStatus: 'PendingPayment',
        paidAmount: '',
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
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleAddFiles = (files: FileList | null) => {
        if (!files) return;
        const valid: File[] = [];
        Array.from(files).forEach(f => {
            const ext = f.name.split('.').pop()?.toLowerCase();
            if (!['pdf', 'jpg', 'jpeg', 'png'].includes(ext || '')) {
                addToast(`${f.name}: Only PDF, JPG, PNG allowed`, 'warning');
                return;
            }
            if (f.size > 5 * 1024 * 1024) {
                addToast(`${f.name}: Max 5MB`, 'warning');
                return;
            }
            valid.push(f);
        });
        setAttachedFiles(prev => [...prev, ...valid]);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        try {
            const result = await createProcurement({
                vendorId: Number(form.vendorId),
                assetMasterId: Number(form.assetMasterId),
                quantity: Number(form.quantity),
                unitPrice: Number(form.unitPrice),
                totalAmount,
                paymentStatus: form.paymentStatus,
                paidAmount: form.paidAmount ? Number(form.paidAmount) : undefined,
                notes: form.notes || undefined,
            }).unwrap();

            // Upload attached documents linked to procurement
            if (attachedFiles.length > 0 && result?.id) {
                for (const file of attachedFiles) {
                    const fd = new FormData();
                    fd.append('File', file);
                    fd.append('DocumentType', 'Asset Purchase Bill');
                    fd.append('RelatedEntityType', 'Procurement');
                    fd.append('RelatedEntityId', String(result.id));
                    try { await uploadDocument(fd).unwrap(); } catch { /* silent */ }
                }
            }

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
                    <div>
                        <SearchableSelect
                            label="Vendor *"
                            options={vendors?.map((v: any) => ({ id: v.id, label: v.vendorName, subLabel: v.contactEmail })) || []}
                            value={form.vendorId}
                            onChange={val => setForm({ ...form, vendorId: String(val), assetMasterId: '' })}
                            placeholder="Select vendor..."
                        />
                        {errors.vendorId && <p className="text-xs text-red-500 mt-1">{errors.vendorId}</p>}
                    </div>

                    {/* Asset */}
                    <div>
                        <SearchableSelect
                            label="Asset *"
                            options={vendorAssets?.map((a: any) => ({ id: a.assetMasterId, label: a.assetName })) || []}
                            value={form.assetMasterId}
                            onChange={val => {
                                const selected = vendorAssets?.find((a: any) => a.assetMasterId === Number(val));
                                setForm({
                                    ...form,
                                    assetMasterId: String(val),
                                    unitPrice: selected?.unitPrice != null ? String(selected.unitPrice) : form.unitPrice,
                                });
                            }}
                            placeholder={form.vendorId ? 'Select asset...' : 'Select vendor first'}
                            disabled={!form.vendorId}
                        />
                        {errors.assetMasterId && <p className="text-xs text-red-500 mt-1">{errors.assetMasterId}</p>}
                        {form.vendorId && vendorAssets?.length === 0 && (
                            <p className="text-xs text-amber-600 mt-1">No assets linked to this vendor. Add assets in Vendor Management first.</p>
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

                    {/* Invoice Number - auto-generated */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Invoice Number</label>
                        <div className="ent-input w-full font-mono flex items-center gap-2 bg-slate-50 text-slate-500 cursor-not-allowed select-none">
                            <Info className="w-3.5 h-3.5 text-primary-400 shrink-0" />
                            <span className="text-[11px]">Auto-generated on save (INV{new Date().getFullYear()}{String(new Date().getMonth()+1).padStart(2,'0')}XXXX)</span>
                        </div>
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

                {/* Document Upload */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Attach Documents</label>
                        <span className="text-[10px] text-slate-400">PDF, JPG, PNG - Max 5MB each</span>
                    </div>
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center cursor-pointer hover:border-blue-300 hover:bg-slate-50 transition-colors"
                    >
                        <input ref={fileInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png" multiple className="hidden" onChange={(e) => handleAddFiles(e.target.files)} />
                        <Upload size={20} className="mx-auto text-slate-300 mb-1" />
                        <p className="text-xs font-bold text-slate-500">Click to attach invoices or bills</p>
                    </div>
                    {attachedFiles.length > 0 && (
                        <div className="space-y-2">
                            {attachedFiles.map((f, i) => (
                                <div key={i} className="flex items-center gap-3 bg-slate-50 rounded-lg px-3 py-2">
                                    {f.name.match(/\.(jpg|jpeg|png)$/i) ? <Image size={14} className="text-blue-500" /> : <FileText size={14} className="text-red-500" />}
                                    <span className="text-xs font-semibold text-slate-600 flex-1 truncate">{f.name}</span>
                                    <span className="text-[10px] text-slate-400">{(f.size / 1024).toFixed(0)} KB</span>
                                    <button type="button" onClick={() => setAttachedFiles(prev => prev.filter((_, j) => j !== i))} className="p-0.5 rounded hover:bg-red-50">
                                        <X size={12} className="text-red-400" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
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
