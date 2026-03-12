import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard, Building2, Package, IndianRupee, Hash, Loader2, Camera, X } from 'lucide-react';
import { useCreateEmiScheduleMutation } from '../../store/api/emiApiSlice';
import { useGetAssetUnitsQuery, useUploadAssetUnitImagesMutation } from '../../store/api/assetLifecycleApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { useToast } from '../../context/ToastContext';

const CreateEmiSchedule = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { data: units } = useGetAssetUnitsQuery({ status: 'Available' });
    const { data: branches } = useGetBranchesQuery(undefined);
    const [createSchedule, { isLoading }] = useCreateEmiScheduleMutation();
    const [uploadImages] = useUploadAssetUnitImagesMutation();
    const [images, setImages] = useState<File[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [form, setForm] = useState({
        assetUnitId: '',
        branchId: '',
        totalInstallments: '',
        totalAmount: '',
    });

    const selectedUnit = units?.find((u: any) => u.id === Number(form.assetUnitId));
    const selectedBranch = branches?.find((b: any) => b.id === Number(form.branchId));
    const monthlyAmount = form.totalInstallments && form.totalAmount
        ? Number(form.totalAmount) / Number(form.totalInstallments)
        : 0;

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        setImages(prev => [...prev, ...files].slice(0, 5));
        e.target.value = '';
    };

    const removeImage = (index: number) => setImages(prev => prev.filter((_, i) => i !== index));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createSchedule({
                assetUnitId: Number(form.assetUnitId),
                branchId: Number(form.branchId),
                totalInstallments: Number(form.totalInstallments),
                totalAmount: Number(form.totalAmount),
            }).unwrap();
            if (images.length > 0) {
                try {
                    await uploadImages({ assetUnitId: Number(form.assetUnitId), files: images }).unwrap();
                } catch {
                    addToast('Schedule created but image upload failed', 'error');
                    navigate('/lifecycle/emi');
                    return;
                }
            }
            addToast('EMI schedule created successfully', 'success');
            navigate('/lifecycle/emi');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to create schedule', 'error');
        }
    };

    const subBranches = branches?.filter((b: any) =>
        b.organizationType?.toLowerCase() !== 'mainbranch' &&
        b.organizationType?.toLowerCase() !== 'main' &&
        b.organizationType?.toLowerCase() !== 'warehouse'
    ) || [];

    const isValid = form.assetUnitId && form.branchId && Number(form.totalInstallments) > 0 && Number(form.totalAmount) > 0;
    const fmtCurrency = (n: number) => n.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

    return (
        <div className="space-y-6 animate-fade-in pb-12 max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/lifecycle/emi')}
                    className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 shadow-sm">
                    <ArrowLeft className="w-4 h-4 text-slate-600" />
                </button>
                <div>
                    <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Create EMI Schedule</h1>
                    <p className="text-[10px] md:text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">
                        Set up installment payment plan for an asset
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Asset & Branch */}
                <div className="ent-card p-5 md:p-8 space-y-5">
                    <h2 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] border-b border-slate-100 pb-3 flex items-center gap-2">
                        <Package className="w-4 h-4 text-primary-500" /> Asset & Branch
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Asset Unit *</label>
                            <select value={form.assetUnitId} onChange={e => setForm(f => ({ ...f, assetUnitId: e.target.value }))}
                                className="ent-input w-full h-12">
                                <option value="">Select an asset unit</option>
                                {units?.map((u: any) => (
                                    <option key={u.id} value={u.id}>{u.serialNumber} — {u.assetName}</option>
                                ))}
                            </select>
                            {selectedUnit && (
                                <div className="p-3 bg-primary-50/50 rounded-lg border border-primary-100">
                                    <p className="text-[10px] font-bold text-primary-700">{selectedUnit.assetName}</p>
                                    <p className="text-[9px] font-mono text-primary-600">{selectedUnit.serialNumber} · {selectedUnit.branchName}</p>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Branch *</label>
                            <select value={form.branchId} onChange={e => setForm(f => ({ ...f, branchId: e.target.value }))}
                                className="ent-input w-full h-12">
                                <option value="">Select sub-branch</option>
                                {subBranches.map((b: any) => (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                ))}
                            </select>
                            {selectedBranch && (
                                <div className="p-3 bg-emerald-50/50 rounded-lg border border-emerald-100 flex items-center gap-2">
                                    <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                                    <p className="text-[10px] font-bold text-emerald-700">{selectedBranch.name}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* EMI Terms */}
                <div className="ent-card p-5 md:p-8 space-y-5">
                    <h2 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] border-b border-slate-100 pb-3 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-primary-500" /> EMI Terms
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Total Installments *</label>
                            <div className="relative">
                                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input type="number" value={form.totalInstallments}
                                    onChange={e => setForm(f => ({ ...f, totalInstallments: e.target.value }))}
                                    className="ent-input w-full h-12 pl-10" placeholder="12" min="1" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Total Amount (INR) *</label>
                            <div className="relative">
                                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input type="number" value={form.totalAmount}
                                    onChange={e => setForm(f => ({ ...f, totalAmount: e.target.value }))}
                                    className="ent-input w-full h-12 pl-10" placeholder="0.00" min="0" step="0.01" />
                            </div>
                        </div>
                    </div>

                    {/* Calculation Summary */}
                    {monthlyAmount > 0 && (
                        <div className="bg-slate-900 text-white rounded-xl p-5 mt-4">
                            <div className="grid grid-cols-3 gap-4 text-center">
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Total</p>
                                    <p className="text-lg font-black mt-1">{fmtCurrency(Number(form.totalAmount))}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Monthly EMI</p>
                                    <p className="text-lg font-black mt-1 text-primary-400">{fmtCurrency(monthlyAmount)}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Installments</p>
                                    <p className="text-lg font-black mt-1 text-emerald-400">{form.totalInstallments}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Condition Photos */}
                <div className="ent-card p-5 md:p-8 space-y-4">
                    <h2 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] border-b border-slate-100 pb-3 flex items-center gap-2">
                        <Camera className="w-4 h-4 text-primary-500" /> Asset Condition Photos <span className="text-slate-400 font-medium normal-case tracking-normal">(optional, max 5)</span>
                    </h2>
                    <div className="flex flex-wrap gap-3">
                        {images.map((file, i) => (
                            <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border border-slate-200 shadow-sm group">
                                <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                                <button type="button" onClick={() => removeImage(i)}
                                    className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                        {images.length < 5 && (
                            <button type="button" onClick={() => fileInputRef.current?.click()}
                                className="w-24 h-24 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center gap-1 hover:border-primary-400 hover:bg-primary-50/30 transition-colors text-slate-400 hover:text-primary-500">
                                <Camera className="w-5 h-5" />
                                <span className="text-[9px] font-bold uppercase tracking-widest">Add</span>
                            </button>
                        )}
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImageChange} />
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button type="button" onClick={() => navigate('/lifecycle/emi')}
                        className="btn-secondary flex-1 sm:flex-none">
                        Discard
                    </button>
                    <button type="submit" disabled={!isValid || isLoading}
                        className="btn-primary flex-1 sm:flex-none sm:min-w-[200px]">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Schedule'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateEmiSchedule;
