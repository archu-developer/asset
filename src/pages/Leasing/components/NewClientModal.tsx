import React from 'react';
import { useForm } from 'react-hook-form';
import { X, Send } from 'lucide-react';
import { useCreateClientMutation } from '../../../store/api/leasingApiSlice';

interface NewClientModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const NewClientModal: React.FC<NewClientModalProps> = ({ isOpen, onClose }) => {
    const { register, handleSubmit, reset } = useForm();
    const [createClient, { isLoading }] = useCreateClientMutation();

    if (!isOpen) return null;

    const onSubmit = async (data: any) => {
        try {
            await createClient(data).unwrap();
            reset();
            onClose();
        } catch (error) {
            console.error('Failed to create client:', error);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
            <div className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300">
                <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Onboard New Client</h2>
                        <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">Enterprise Registration</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-xl transition-colors">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-5">
                    <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Legal Entity Name</label>
                        <input
                            {...register('name', { required: true })}
                            className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-bold transition-all"
                            placeholder="e.g. Global Tech Solutions Inc."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Industry</label>
                            <input
                                {...register('industry')}
                                className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all"
                                placeholder="Technology"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Tax / Registration ID</label>
                            <input
                                {...register('taxId')}
                                className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all"
                                placeholder="TX-992211"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Primary Contact Email</label>
                        <input
                            {...register('email')}
                            type="email"
                            className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all"
                            placeholder="procurement@client.com"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Billing Headquarters</label>
                        <textarea
                            {...register('billingAddress')}
                            className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-blue-500 transition-all h-24 resize-none"
                            placeholder="Full physical address..."
                        />
                    </div>

                    <div className="pt-4">
                        <button
                            disabled={isLoading}
                            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 disabled:opacity-50"
                        >
                            {isLoading ? 'Processing...' : (
                                <>
                                    <Send className="w-5 h-5" />
                                    Register Client Entity
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NewClientModal;
