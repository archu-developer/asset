import React from 'react';
import { useForm } from 'react-hook-form';
import { X, FileText, DollarSign } from 'lucide-react';
import { useCreateAgreementMutation, useGetClientsQuery } from '../../../store/api/leasingApiSlice';

interface NewContractModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const NewContractModal: React.FC<NewContractModalProps> = ({ isOpen, onClose }) => {
    const { register, handleSubmit, reset } = useForm();
    const [createAgreement, { isLoading }] = useCreateAgreementMutation();
    const { data: clients } = useGetClientsQuery();

    if (!isOpen) return null;

    const onSubmit = async (data: any) => {
        try {
            // Transform data if needed
            await createAgreement({
                ...data,
                startDate: new Date(data.startDate).toISOString(),
                endDate: data.endDate ? new Date(data.endDate).toISOString() : null,
                baseRentalRate: parseFloat(data.baseRentalRate),
                securityDeposit: parseFloat(data.securityDeposit)
            }).unwrap();
            reset();
            onClose();
        } catch (error) {
            console.error('Failed to create agreement:', error);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
            <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300">
                <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Draft Service Agreement</h2>
                        <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">Leasing & Maintenance Protocol</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-xl transition-colors">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-1">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Client Entity</label>
                            <select
                                {...register('clientId', { required: true })}
                                className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all appearance-none"
                            >
                                <option value="">--- CHOOSE CLIENT ---</option>
                                {clients?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Billing Cycle</label>
                            <select
                                {...register('billingCycle')}
                                className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all appearance-none"
                            >
                                <option value="Monthly">Monthly Cycle</option>
                                <option value="Quarterly">Quarterly Protocol</option>
                                <option value="Annual">Annual Master</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-1">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Commencement Date</label>
                            <input
                                {...register('startDate', { required: true })}
                                type="date"
                                className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Termination Date</label>
                            <input
                                {...register('endDate')}
                                type="date"
                                className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="space-y-1">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Base Rental Rate ($)</label>
                            <div className="relative">
                                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    {...register('baseRentalRate', { required: true })}
                                    type="number"
                                    className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none font-black focus:border-blue-500 transition-all"
                                    placeholder="0.00"
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Security Deposit ($)</label>
                            <div className="relative">
                                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    {...register('securityDeposit')}
                                    type="number"
                                    className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none font-black focus:border-blue-500 transition-all"
                                    placeholder="0.00"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-1">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">SLA: Response (Hours)</label>
                            <input
                                {...register('slA_ResponseHours')}
                                type="number"
                                className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all"
                                defaultValue={4}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">SLA: Resolution (Hours)</label>
                            <input
                                {...register('slA_ResolutionHours')}
                                type="number"
                                className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all"
                                defaultValue={24}
                            />
                        </div>
                    </div>

                    <div className="pt-4">
                        <button
                            disabled={isLoading}
                            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-black transition-all shadow-xl shadow-slate-900/20 disabled:opacity-50"
                        >
                            {isLoading ? 'Encrypting Agreement...' : (
                                <>
                                    <FileText className="w-5 h-5" />
                                    Finalize Service Agreement
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NewContractModal;
