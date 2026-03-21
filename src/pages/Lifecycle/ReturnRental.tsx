import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, RotateCcw, ClipboardList, IndianRupee, Loader2, AlertTriangle, ImageIcon, MessageSquare } from 'lucide-react';
import { useGetRentalByIdQuery, useReturnRentalMutation } from '../../store/api/rentalApiSlice';
import { useToast } from '../../context/ToastContext';
import { getImageUrl } from '../../utils/imageUrl';

const ReturnRental = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { data: rental, isLoading: isLoadingRental } = useGetRentalByIdQuery(Number(id), { skip: !id });
    const [returnRental, { isLoading }] = useReturnRentalMutation();

    const [form, setForm] = useState({ inspectionNotes: '', penaltyAmount: '0' });
    const [lightboxImg, setLightboxImg] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;
        try {
            await returnRental({
                id: Number(id),
                inspectionNotes: form.inspectionNotes,
                penaltyAmount: Number(form.penaltyAmount),
            }).unwrap();
            addToast('Rental returned successfully', 'success');
            navigate('/lifecycle/rentals');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to return rental', 'error');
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

    const returnImages: any[] = rental?.returnImages ?? [];

    return (
        <div className="space-y-6 animate-fade-in pb-12 max-w-3xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/lifecycle/rentals')}
                    className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 shadow-sm">
                    <ArrowLeft className="w-4 h-4 text-slate-600" />
                </button>
                <div>
                    <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Process Return</h1>
                    <p className="text-[10px] md:text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">
                        Review branch return request and finalise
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

            {/* Branch Return Request Info */}
            {(rental?.returnRequestNotes || returnImages.length > 0) && (
                <div className="ent-card p-5 md:p-8 space-y-4 border-amber-200 bg-amber-50">
                    <h2 className="text-[10px] font-black text-amber-800 uppercase tracking-[0.2em] border-b border-amber-200 pb-3 flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-amber-600" /> Branch Return Request
                        {rental?.returnRequestedAt && (
                            <span className="ml-auto text-[9px] font-bold text-amber-600 normal-case">
                                {new Date(rental.returnRequestedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </span>
                        )}
                    </h2>

                    {rental?.returnRequestNotes && (
                        <div>
                            <p className="text-[9px] font-bold text-amber-700 uppercase tracking-widest mb-1">Notes from Branch</p>
                            <p className="text-sm text-amber-900 bg-amber-100 rounded-xl p-3 border border-amber-200 font-medium">
                                {rental.returnRequestNotes}
                            </p>
                        </div>
                    )}

                    {returnImages.length > 0 && (
                        <div>
                            <p className="text-[9px] font-bold text-amber-700 uppercase tracking-widest mb-2 flex items-center gap-1">
                                <ImageIcon className="w-3 h-3" /> Condition Photos ({returnImages.length})
                            </p>
                            <div className="flex flex-wrap gap-3">
                                {returnImages.map((img: any) => (
                                    <button key={img.id} type="button" onClick={() => setLightboxImg(getImageUrl(img.imageUrl))}
                                        className="w-24 h-24 rounded-xl overflow-hidden border-2 border-amber-200 hover:border-amber-400 transition-colors shadow-sm">
                                        <img src={getImageUrl(img.imageUrl)} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Admin Return Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="ent-card p-5 md:p-8 space-y-5">
                    <h2 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] border-b border-slate-100 pb-3 flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-primary-500" /> Admin Inspection & Decision
                    </h2>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Inspection Notes</label>
                        <textarea value={form.inspectionNotes}
                            onChange={e => setForm(f => ({ ...f, inspectionNotes: e.target.value }))}
                            className="ent-input w-full min-h-[120px] resize-y"
                            placeholder="Describe the asset condition on return — any damage, wear, missing parts..." />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest flex items-center gap-2">
                            Penalty Amount (INR)
                            {Number(form.penaltyAmount) > 0 && <AlertTriangle className="w-3 h-3 text-red-500" />}
                        </label>
                        <div className="relative">
                            <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input type="number" value={form.penaltyAmount}
                                onChange={e => setForm(f => ({ ...f, penaltyAmount: e.target.value }))}
                                className="ent-input w-full h-12 pl-10" placeholder="0.00" min="0" step="0.01" />
                        </div>
                        {Number(form.penaltyAmount) > 0 && (
                            <p className="text-[10px] font-bold text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                                A penalty of {Number(form.penaltyAmount).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })} will be applied to this rental return.
                            </p>
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button type="button" onClick={() => navigate('/lifecycle/rentals')}
                        className="btn-secondary flex-1 sm:flex-none">
                        Cancel
                    </button>
                    <button type="submit" disabled={isLoading}
                        className="btn-primary flex-1 sm:flex-none sm:min-w-[200px]">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Approve Return'}
                    </button>
                </div>
            </form>

            {/* Lightbox */}
            {lightboxImg && (
                <div className="fixed inset-0 bg-white/60 backdrop-blur-md z-50 flex items-center justify-center p-4"
                    onClick={() => setLightboxImg(null)}>
                    <img src={lightboxImg} alt="" className="max-w-full max-h-full rounded-xl shadow-2xl" onClick={e => e.stopPropagation()} />
                </div>
            )}
        </div>
    );
};

export default ReturnRental;
