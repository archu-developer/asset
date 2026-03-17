import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, Store } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useCreateVendorMutation, useUpdateVendorMutation, useGetVendorQuery } from '../../store/api/vendorApiSlice';

const CATEGORIES = [
    'Electronics',
    'Electricals',
    'IT Equipment',
    'Furniture',
    'Steel & Metals',
    'Papers & Stationery',
    'Office Supplies',
    'Vehicles',
    'Accessories',
    'Maintenance',
    'Other',
];

const CreateVendor = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id?: string }>();
    const isEdit = !!id;
    const { addToast } = useToast();

    const { data: existing, isLoading: isLoadingExisting } = useGetVendorQuery(Number(id), { skip: !id });
    const [createVendor, { isLoading: isCreating }] = useCreateVendorMutation();
    const [updateVendor, { isLoading: isUpdating }] = useUpdateVendorMutation();
    const isLoading = isCreating || isUpdating;

    const [form, setForm] = useState({
        vendorName: '',
        vendorCategory: '',
        contactPerson: '',
        phone: '',
        email: '',
        address: '',
        gstNumber: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (existing) {
            setForm({
                vendorName: existing.vendorName || '',
                vendorCategory: existing.vendorCategory || '',
                contactPerson: existing.contactPerson || '',
                phone: existing.phone || '',
                email: existing.email || '',
                address: existing.address || '',
                gstNumber: existing.gstNumber || '',
            });
        }
    }, [existing]);

    const validate = () => {
        const errs: Record<string, string> = {};
        if (!form.vendorName.trim()) errs.vendorName = 'Vendor name is required';
        if (!form.vendorCategory) errs.vendorCategory = 'Category is required';
        if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email format';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        try {
            if (isEdit) {
                await updateVendor({ id: Number(id), ...form }).unwrap();
                addToast('Vendor updated successfully', 'success');
                navigate('/vendors');
            } else {
                const newVendor = await createVendor(form).unwrap();
                addToast('Vendor created! Now add assets for this vendor.', 'success');
                navigate(`/vendors/${newVendor.id}/assets`);
            }
        } catch (err: any) {
            addToast(err?.data?.message || 'Operation failed', 'error');
        }
    };

    if (isEdit && isLoadingExisting) {
        return (
            <div className="flex items-center justify-center py-16">
                <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/vendors')}
                    className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">{isEdit ? 'Edit Vendor' : 'Add Vendor'}</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">
                        {isEdit ? 'Update vendor information' : 'Register a new vendor'}
                    </p>
                </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="ent-card bg-white p-6 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center">
                        <Store className="w-5 h-5 text-primary-600" />
                    </div>
                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">Vendor Details</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Vendor Name */}
                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Vendor Name *</label>
                        <input
                            type="text"
                            value={form.vendorName}
                            onChange={e => setForm({ ...form, vendorName: e.target.value })}
                            className="ent-input w-full"
                            placeholder="Enter vendor name"
                        />
                        {errors.vendorName && <p className="text-xs text-red-500">{errors.vendorName}</p>}
                    </div>

                    {/* Category */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Category *</label>
                        <select
                            value={form.vendorCategory}
                            onChange={e => setForm({ ...form, vendorCategory: e.target.value })}
                            className="ent-input w-full"
                        >
                            <option value="">Select category</option>
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        {errors.vendorCategory && <p className="text-xs text-red-500">{errors.vendorCategory}</p>}
                    </div>

                    {/* Contact Person */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Contact Person</label>
                        <input
                            type="text"
                            value={form.contactPerson}
                            onChange={e => setForm({ ...form, contactPerson: e.target.value })}
                            className="ent-input w-full"
                            placeholder="Contact name"
                        />
                    </div>

                    {/* Phone */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Phone</label>
                        <input
                            type="tel"
                            value={form.phone}
                            onChange={e => setForm({ ...form, phone: e.target.value })}
                            className="ent-input w-full"
                            placeholder="+91 XXXXX XXXXX"
                        />
                    </div>

                    {/* Email */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Email</label>
                        <input
                            type="email"
                            value={form.email}
                            onChange={e => setForm({ ...form, email: e.target.value })}
                            className="ent-input w-full"
                            placeholder="vendor@example.com"
                        />
                        {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                    </div>

                    {/* GST Number */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">GST Number</label>
                        <input
                            type="text"
                            value={form.gstNumber}
                            onChange={e => setForm({ ...form, gstNumber: e.target.value })}
                            className="ent-input w-full font-mono"
                            placeholder="22AAAAA0000A1Z5"
                        />
                    </div>

                    {/* Address */}
                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Address</label>
                        <textarea
                            value={form.address}
                            onChange={e => setForm({ ...form, address: e.target.value })}
                            className="ent-input w-full min-h-[80px] resize-none"
                            placeholder="Full address..."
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
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> {isEdit ? 'Update Vendor' : 'Create Vendor'}</>}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/vendors')}
                        className="flex-1 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateVendor;
