import React from 'react';
import { useForm } from 'react-hook-form';
import { X, Truck, MapPin, Hash } from 'lucide-react';
import { useDispatchAssetMutation, useGetAgreementsQuery } from '../../../store/api/leasingApiSlice';

interface DispatchModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const DispatchModal: React.FC<DispatchModalProps> = ({ isOpen, onClose }) => {
    const { register, handleSubmit, reset, watch } = useForm();
    const [dispatchAsset, { isLoading }] = useDispatchAssetMutation();
    const { data: agreements } = useGetAgreementsQuery();

    // We would typically fetch available/reserved assets here
    // For this implementation, we'll assume the user provides an Asset ID or we fetch it based on category

    if (!isOpen) return null;

    const onSubmit = async (data: any) => {
        try {
            await dispatchAsset({
                assetId: parseInt(data.assetId),
                agreementId: parseInt(data.agreementId),
                siteId: data.siteId ? parseInt(data.siteId) : undefined
            }).unwrap();
            reset();
            onClose();
        } catch (error) {
            console.error('Dispatch failed:', error);
        }
    };

    const selectedAgreementId = watch('agreementId');
    const selectedAgreement = agreements?.find(a => a.id === parseInt(selectedAgreementId));

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
            <div className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300">
                <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-[#020617] text-white">
                    <div>
                        <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                            <Truck className="w-6 h-6 text-blue-400" />
                            Initiate Dispatch
                        </h2>
                        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Logistics & Chain of Custody</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-5">
                    <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Service Agreement</label>
                        <select
                            {...register('agreementId', { required: true })}
                            className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all"
                        >
                            <option value="">Select Target Agreement</option>
                            {agreements?.map(a => (
                                <option key={a.id} value={a.id}>{a.contractNumber} - {a.client?.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Asset Serial / ID</label>
                        <div className="relative">
                            <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                {...register('assetId', { required: true })}
                                type="number"
                                className="w-full pl-10 pr-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-black focus:border-blue-500 transition-all"
                                placeholder="Enter Asset ID"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Destination Site</label>
                        <div className="relative">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <select
                                {...register('siteId')}
                                className="w-full pl-10 pr-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all"
                            >
                                <option value="">Global Headquarters / Default</option>
                                {selectedAgreement?.client?.sites?.map((s: any) => (
                                    <option key={s.id} value={s.id}>{s.siteName}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl flex gap-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                            <Truck className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-[11px] font-black text-blue-900 uppercase tracking-tighter">Pre-Dispatch Checklist</p>
                            <p className="text-[10px] text-blue-700 font-bold leading-tight mt-0.5">
                                Ensure hardware is sanitized, updated, and tagged before handover to courier.
                            </p>
                        </div>
                    </div>

                    <div className="pt-4">
                        <button
                            disabled={isLoading}
                            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 disabled:opacity-50"
                        >
                            {isLoading ? 'Orchestrating...' : (
                                <>
                                    <Truck className="w-5 h-5" />
                                    Authorize Shipment
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DispatchModal;
