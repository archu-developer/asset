import { useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, RotateCcw, ClipboardList, ImagePlus, X, Loader2 } from 'lucide-react';
import { useGetRentalByIdQuery, useRequestReturnRentalMutation, useUploadReturnImagesMutation } from '../../store/api/rentalApiSlice';
import { useToast } from '../../context/ToastContext';

const BranchRequestReturn = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { data: rental, isLoading: isLoadingRental } = useGetRentalByIdQuery(Number(id), { skip: !id });
    const [requestReturn, { isLoading: isSubmitting }] = useRequestReturnRentalMutation();
    const [uploadImages] = useUploadReturnImagesMutation();

    const [notes, setNotes] = useState('');
    const [images, setImages] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const fileRef = useRef<HTMLInputElement>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        const remaining = 5 - images.length;
        const toAdd = files.slice(0, remaining);
        setImages(prev => [...prev, ...toAdd]);
        setPreviews(prev => [...prev, ...toAdd.map(f => URL.createObjectURL(f))]);
        if (fileRef.current) fileRef.current.value = '';
    };

    const removeImage = (idx: number) => {
        setImages(prev => prev.filter((_, i) => i !== idx));
        setPreviews(prev => prev.filter((_, i) => i !== idx));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;
        try {
            const result = await requestReturn({ id: Number(id), returnRequestNotes: notes }).unwrap();
            if (images.length > 0) {
                await uploadImages({ id: result.id, files: images }).unwrap();
            }
            addToast('Return request submitted successfully', 'success');
            navigate('/lifecycle/rentals');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to submit return request', 'error');
        }
    };

    const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const fmtCurrency = (n: number) => n?.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

    if (isLoadingRental) {
        return (
            <div className="flex items-center justify-center py-32">
                <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in pb-12 max-w-3xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/lifecycle/rentals')}
                    className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 shadow-sm">
                    <ArrowLeft className="w-4 h-4 text-slate-600" />
                </button>
                <div>
                    <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Request Return</h1>
                    <p className="text-[10px] md:text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">
                        Submit rental return request to admin
                    </p>
                </div>
            </div>

            {/* Rental Info */}
            {rental && (
                <div className="ent-card p-5 md:p-8">
                    <h2 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
                        <RotateCcw className="w-4 h-4 text-primary-500" /> Rental Details
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Asset</p>
                            <p className="text-sm font-black text-slate-900 mt-1">{rental.assetName}</p>
                            <p className="text-[10px] font-mono text-slate-500">{rental.serialNumber}</p>
                        </div>
                        <div>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Branch</p>
                            <p className="text-sm font-bold text-slate-900 mt-1">{rental.branchName}</p>
                        </div>
                        <div>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Period</p>
                            <p className="text-xs font-bold text-slate-700 mt-1">{fmtDate(rental.rentalStartDate)} — {fmtDate(rental.rentalEndDate)}</p>
                        </div>
                        <div>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Monthly</p>
                            <p className="text-sm font-black text-primary-600 mt-1">{fmtCurrency(rental.monthlyAmount)}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Return Request Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="ent-card p-5 md:p-8 space-y-5">
                    <h2 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] border-b border-slate-100 pb-3 flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-primary-500" /> Return Request Details
                    </h2>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest">
                            Return Notes <span className="text-slate-400 normal-case font-bold">(optional)</span>
                        </label>
                        <textarea value={notes}
                            onChange={e => setNotes(e.target.value)}
                            className="ent-input w-full min-h-[100px] resize-y"
                            placeholder="Describe the asset condition, reason for return, or any notes for admin..." />
                    </div>

                    {/* Condition Photos */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest flex items-center gap-2">
                            <ImagePlus className="w-3.5 h-3.5" /> Condition Photos
                            <span className="text-slate-400 normal-case font-bold">({images.length}/5)</span>
                        </label>
                        <p className="text-[10px] text-slate-400 font-bold">
                            Upload up to 5 photos showing the current condition of the asset.
                        </p>
                        <div className="flex flex-wrap gap-3 mt-3">
                            {previews.map((src, idx) => (
                                <div key={idx} className="relative w-24 h-24 rounded-xl overflow-hidden border border-slate-200 group shadow-sm">
                                    <img src={src} alt="" className="w-full h-full object-cover" />
                                    <button type="button" onClick={() => removeImage(idx)}
                                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}
                            {images.length < 5 && (
                                <button type="button" onClick={() => fileRef.current?.click()}
                                    className="w-24 h-24 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center gap-1 hover:border-primary-400 hover:bg-primary-50 transition-colors text-slate-400 hover:text-primary-500">
                                    <ImagePlus className="w-5 h-5" />
                                    <span className="text-[9px] font-black uppercase tracking-widest">Add</span>
                                </button>
                            )}
                        </div>
                        <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={handleImageChange} />
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button type="button" onClick={() => navigate('/lifecycle/rentals')}
                        className="btn-secondary flex-1 sm:flex-none">
                        Cancel
                    </button>
                    <button type="submit" disabled={isSubmitting}
                        className="btn-primary flex-1 sm:flex-none sm:min-w-[220px]">
                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Return Request'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default BranchRequestReturn;
