import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    XCircle,
    User,
    Mail,
    Phone,
    MapPin,
    CheckCircle2,
    ArrowLeft,
    Users
} from 'lucide-react';
import { useCreateCustomerMutation } from '../../store/api/salesAndServiceApiSlice';

const NewCustomerPage: React.FC = () => {
    const navigate = useNavigate();
    const [createCustomer, { isLoading }] = useCreateCustomerMutation();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: ''
    });

    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        try {
            await createCustomer(formData).unwrap();
            setSuccess(true);
            setTimeout(() => navigate('/sales'), 2000);
        } catch (err) {
            console.error('Failed to create customer:', err);
            setError('Failed to create customer profile. Please check the information and try again.');
        }
    };

    if (success) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 animate-in fade-in zoom-in duration-500">
                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center border-4 border-emerald-50 shadow-xl shadow-emerald-500/20">
                    <CheckCircle2 className="w-12 h-12 text-emerald-600" />
                </div>
                <div className="text-center">
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Onboarding Complete</h2>
                    <p className="text-slate-800 font-bold mt-2 uppercase tracking-widest text-[10px]">Customer profile has been synchronized with the ledger</p>
                </div>
                <button
                    onClick={() => navigate('/sales')}
                    className="px-8 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-all"
                >
                    Return to Sales Hub
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-20 max-w-4xl mx-auto">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <button
                        onClick={() => navigate('/sales')}
                        className="group flex items-center gap-2 text-slate-700 hover:text-primary-500 transition-colors mb-4"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Back to Sales Hub</span>
                    </button>
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary-500 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/20">
                            <Users className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Onboard Customer</h1>
                            <p className="text-slate-800 font-bold mt-1 text-sm uppercase tracking-widest opacity-60">Bajaj Genuine Parts / CRM Protocol</p>
                        </div>
                    </div>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 animate-in shake duration-500">
                    <XCircle className="w-5 h-5 text-red-500" />
                    <p className="text-sm font-bold text-red-600">{error}</p>
                </div>
            )}

            <div className="grid grid-cols-1 gap-8">
                {/* Form Section */}
                <div className="col-span-full">
                    <form onSubmit={handleSubmit} className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="col-span-1 md:col-span-2">
                                <label className="block text-[10px] font-black text-slate-700 uppercase tracking-[0.2em] mb-4 ml-1">Legal Entity / Full Name</label>
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700 group-focus-within:text-primary-500 transition-colors" />
                                    <input
                                        type="text"
                                        required
                                        className="w-full h-14 bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 text-sm font-black outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all placeholder:text-slate-300 shadow-sm"
                                        placeholder="e.g. Bajaj Auto Authorized Center"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="col-span-1 md:col-span-2 h-px bg-slate-100 my-2"></div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-700 uppercase tracking-[0.2em] mb-4 ml-1">Primary Email</label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700 group-focus-within:text-primary-500 transition-colors" />
                                    <input
                                        type="email"
                                        required
                                        className="w-full h-14 bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 text-sm font-black outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all placeholder:text-slate-300 shadow-sm"
                                        placeholder="contact@example.com"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-700 uppercase tracking-[0.2em] mb-4 ml-1">Phone Number</label>
                                <div className="relative group">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700 group-focus-within:text-primary-500 transition-colors" />
                                    <input
                                        type="tel"
                                        className="w-full h-14 bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 text-sm font-black outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all placeholder:text-slate-300 shadow-sm"
                                        placeholder="+91 00000 00000"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="col-span-1 md:col-span-2">
                                <label className="block text-[10px] font-black text-slate-700 uppercase tracking-[0.2em] mb-4 ml-1">Billing Address</label>
                                <div className="relative group">
                                    <MapPin className="absolute left-4 top-5 w-4 h-4 text-slate-700 group-focus-within:text-primary-500 transition-colors" />
                                    <textarea
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-black outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all placeholder:text-slate-300 shadow-sm min-h-[120px] resize-none"
                                        placeholder="Full legal billing address..."
                                        value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 flex items-center gap-4">
                            <button
                                type="button"
                                onClick={() => navigate('/sales')}
                                className="flex-1 h-14 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-800 hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all"
                            >
                                Discard Changes
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="flex-[2] h-14 rounded-2xl text-[11px] font-black uppercase tracking-widest bg-primary-500 text-white shadow-2xl shadow-primary-500/30 hover:bg-primary-600 transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed group"
                            >
                                {isLoading ? (
                                    'Synchronizing...'
                                ) : (
                                    <>
                                        <CheckCircle2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                        Initialize Account Profile
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default NewCustomerPage;
