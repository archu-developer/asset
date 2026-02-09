import React from 'react';
import { useForm } from 'react-hook-form';
import { X, ShieldCheck, Info } from 'lucide-react';
import { useCreateServiceTicketMutation, useGetAgreementsQuery } from '../../../store/api/leasingApiSlice';

interface ServiceTicketModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ServiceTicketModal: React.FC<ServiceTicketModalProps> = ({ isOpen, onClose }) => {
    const { register, handleSubmit, reset } = useForm();
    const [createTicket, { isLoading }] = useCreateServiceTicketMutation();
    const { data: agreements } = useGetAgreementsQuery();

    if (!isOpen) return null;

    const onSubmit = async (data: any) => {
        try {
            // Find client ID from selected agreement
            const agreement = agreements?.find(a => a.id === parseInt(data.serviceAgreementId));

            await createTicket({
                serviceAgreementId: parseInt(data.serviceAgreementId),
                assetId: parseInt(data.assetId),
                clientId: agreement?.clientId,
                issueDescription: data.issueDescription,
                severity: data.severity,
            }).unwrap();

            reset();
            onClose();
        } catch (error) {
            console.error('Failed to create ticket:', error);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
            <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300 border border-slate-200">
                <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-blue-950 text-white">
                    <div>
                        <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                            <ShieldCheck className="w-6 h-6 text-blue-400" />
                            Log support Request
                        </h2>
                        <p className="text-blue-400/60 font-bold text-xs uppercase tracking-widest mt-1">SLA-Backed Incident Management</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-5">
                    <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Active Contract</label>
                        <select
                            {...register('serviceAgreementId', { required: true })}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all"
                        >
                            <option value="">Select Agreement Node</option>
                            {agreements?.map(a => (
                                <option key={a.id} value={a.id}>{a.contractNumber} - {a.client?.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Asset Serial / ID</label>
                            <input
                                {...register('assetId', { required: true })}
                                type="number"
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none font-black focus:border-blue-500 transition-all"
                                placeholder="ID"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Severity Tier</label>
                            <select
                                {...register('severity', { required: true })}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all"
                            >
                                <option value="Low">Tier 3 (Low)</option>
                                <option value="Medium">Tier 2 (Medium)</option>
                                <option value="High">Tier 1 (High)</option>
                                <option value="Critical">Emergency (Critical)</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Issue Anatomy</label>
                        <textarea
                            {...register('issueDescription', { required: true })}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all h-28 resize-none"
                            placeholder="Describe the failure or degradation in detail..."
                        />
                    </div>

                    <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl flex gap-4">
                        <Info className="w-6 h-6 text-blue-600 shrink-0" />
                        <div>
                            <p className="text-[11px] font-black text-blue-900 uppercase tracking-tighter">SLA Orchestration</p>
                            <p className="text-[10px] text-blue-700 font-bold leading-tight mt-0.5">
                                Critical tickets trigger an immediate hot-swap protocol. Response timer starts upon submission.
                            </p>
                        </div>
                    </div>

                    <div className="pt-4">
                        <button
                            disabled={isLoading}
                            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 disabled:opacity-50"
                        >
                            {isLoading ? 'Notifying Response Team...' : (
                                <>
                                    <ShieldCheck className="w-5 h-5" />
                                    Submit Ticket
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ServiceTicketModal;
