import React from 'react';
import { useForm } from 'react-hook-form';
import { X, CheckCircle, Truck, PackageCheck, Calendar } from 'lucide-react';
import { useGetPendingDispatchesQuery, useAcknowledgeDispatchMutation } from '../../../store/api/leasingApiSlice';

interface AcknowledgeDispatchModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const AcknowledgeDispatchModal: React.FC<AcknowledgeDispatchModalProps> = ({ isOpen, onClose }) => {
    const { register, handleSubmit, reset, watch } = useForm();
    const [acknowledgeDispatch, { isLoading: isSubmitting }] = useAcknowledgeDispatchMutation();
    const { data: pendingDispatches, isLoading: isLoadingDispatches } = useGetPendingDispatchesQuery();

    const selectedDispatchId = watch('dispatchId');

    if (!isOpen) return null;

    const onSubmit = async (data: any) => {
        try {
            await acknowledgeDispatch({
                dispatchId: parseInt(data.dispatchId),
                acknowledgedDate: data.acknowledgedDate
            }).unwrap();
            reset();
            onClose();
        } catch (error) {
            console.error('Acknowledgment failed:', error);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
            <div className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300">
                <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-[#020617] text-white">
                    <div>
                        <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                            <PackageCheck className="w-6 h-6 text-emerald-400" />
                            Confirm Receipt
                        </h2>
                        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Chain of Custody Handover</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-5">
                    <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Pending Shipments</label>
                        <div className="relative">
                            <Truck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <select
                                {...register('dispatchId', { required: true })}
                                className="w-full pl-10 pr-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all"
                            >
                                <option value="">Select Shipment to Acknowledge</option>
                                {pendingDispatches?.map((d: any) => (
                                    <option key={d.id} value={d.id}>
                                        Shipment #{d.id} - Asset {d.assetId} ({d.status})
                                    </option>
                                ))}
                            </select>
                        </div>
                        {isLoadingDispatches && <p className="text-xs text-slate-400 mt-1 ml-1">Loading pending shipments...</p>}
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Date of Receipt</label>
                        <div className="relative">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                {...register('acknowledgedDate', { required: true })}
                                type="date"
                                className="w-full pl-10 pr-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all"
                                defaultValue={new Date().toISOString().split('T')[0]}
                            />
                        </div>
                    </div>

                    <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex gap-4">
                        <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                            <CheckCircle className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-[11px] font-black text-emerald-900 uppercase tracking-tighter">Billing Trigger Warning</p>
                            <p className="text-[10px] text-emerald-700 font-bold leading-tight mt-0.5">
                                Acknowledging this shipment will immediately activate the lease billing cycle effectively from the Receipt Date.
                            </p>
                        </div>
                    </div>

                    <div className="pt-4">
                        <button
                            disabled={isSubmitting || !selectedDispatchId}
                            className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 disabled:opacity-50"
                        >
                            {isSubmitting ? 'Processing...' : (
                                <>
                                    <PackageCheck className="w-5 h-5" />
                                    Confirm Delivery & Start Lease
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AcknowledgeDispatchModal;
