import React from 'react';
import { useForm } from 'react-hook-form';
import { X, RotateCcw, AlertCircle, MessageSquare } from 'lucide-react';
import { useAcknowledgeReturnMutation } from '../../../store/api/leasingApiSlice';

interface ReturnModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ReturnModal: React.FC<ReturnModalProps> = ({ isOpen, onClose }) => {
    const { register, handleSubmit, reset } = useForm();
    const [acknowledgeReturn, { isLoading }] = useAcknowledgeReturnMutation();

    if (!isOpen) return null;

    const onSubmit = async (data: any) => {
        try {
            await acknowledgeReturn({
                assetId: parseInt(data.assetId),
                condition: parseInt(data.condition),
                comments: data.comments
            }).unwrap();
            reset();
            onClose();
        } catch (error) {
            console.error('Return failed:', error);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
            <div className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300">
                <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-emerald-950 text-white">
                    <div>
                        <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                            <RotateCcw className="w-6 h-6 text-emerald-400" />
                            Return Protocol
                        </h2>
                        <p className="text-emerald-400/60 font-bold text-xs uppercase tracking-widest mt-1">Audit & Condition Assessment</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-5">
                    <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Asset Serial / ID</label>
                        <input
                            {...register('assetId', { required: true })}
                            type="number"
                            className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-black focus:border-emerald-500 transition-all"
                            placeholder="Enter Asset ID being returned"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Received Condition</label>
                        <select
                            {...register('condition', { required: true })}
                            className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-emerald-500 transition-all"
                        >
                            <option value="0">New (Unused/Boxed)</option>
                            <option value="1">Good (Minor Wear)</option>
                            <option value="2">Usable (Visible Wear)</option>
                            <option value="3">Repair Needed (Damage)</option>
                            <option value="4">Scrap (Non-Functional)</option>
                        </select>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Inspection Notes</label>
                        <div className="relative">
                            <MessageSquare className="absolute left-4 top-4 w-4 h-4 text-slate-400" />
                            <textarea
                                {...register('comments')}
                                className="w-full pl-11 pr-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-emerald-500 transition-all h-24 resize-none"
                                placeholder="Details regarding physical state, missing parts, or usage damage..."
                            />
                        </div>
                    </div>

                    <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex gap-4">
                        <AlertCircle className="w-6 h-6 text-emerald-600 shrink-0" />
                        <div>
                            <p className="text-[11px] font-black text-emerald-900 uppercase tracking-tighter">Chain of Custody Update</p>
                            <p className="text-[10px] text-emerald-700 font-bold leading-tight mt-0.5">
                                Submitting this form will automatically calculate any damage penalties and mark the asset for refurbishment.
                            </p>
                        </div>
                    </div>

                    <div className="pt-4">
                        <button
                            disabled={isLoading}
                            className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 disabled:opacity-50"
                        >
                            {isLoading ? 'Processing Intake...' : (
                                <>
                                    <RotateCcw className="w-5 h-5" />
                                    Acknowledge Hardware Return
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ReturnModal;
