import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Wrench,
    ArrowLeft,
    Building2,
    Users,
    Car,
    FileText,
    Zap
} from 'lucide-react';
import {
    useCreateJobCardMutation,
    useGetCustomersQuery
} from '../../store/api/salesAndServiceApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';


const IntakeJobPage = () => {
    const navigate = useNavigate();
    const { data: customers } = useGetCustomersQuery();
    const { data: branches } = useGetBranchesQuery();
    const [createJobCard, { isLoading: isCreating }] = useCreateJobCardMutation();

    const [newJob, setNewJob] = React.useState({
        branchId: '',
        customerId: '',
        vehicleId: '',
        complaint: '',
        diagnosis: ''
    });

    const handleCreateJob = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createJobCard({
                branchId: parseInt(newJob.branchId),
                customerId: parseInt(newJob.customerId),
                vehicleId: parseInt(newJob.vehicleId),
                complaint: newJob.complaint,
                diagnosis: newJob.diagnosis,
                reportedDate: new Date().toISOString(),
                status: 0 // Reported
            }).unwrap();
            navigate('/service-jobs');
        } catch (err) {
            console.error('Failed to create job card:', err);
        }
    };

    const selectedCustomer = customers?.find(c => c.id === parseInt(newJob.customerId));
    const customerVehicles = selectedCustomer?.vehicles || [];

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/service-jobs')}
                        className="p-3 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-950 rounded-2xl shadow-sm border border-slate-200 transition-all active:scale-95"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Initiate Service Intake</h1>
                        <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1 flex items-center gap-2">
                            <Wrench className="w-3.5 h-3.5 text-primary-500" />
                            Security Protocol / Job Card Deployment
                        </p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleCreateJob} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Configuration Panel */}
                <div className="lg:col-span-12">
                    <div className="ent-card overflow-hidden bg-white border-slate-200 shadow-xl shadow-slate-200/50">
                        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                            <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Job Metadata Configuration</h3>
                        </div>

                        <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1">
                                    <Building2 className="w-3.5 h-3.5 text-primary-500" />
                                    Operational Branch
                                </label>
                                <select
                                    className="w-full h-12 bg-slate-50 border border-slate-200 rounded-xl px-4 text-sm font-bold appearance-none outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                    value={newJob.branchId}
                                    onChange={(e) => setNewJob({ ...newJob, branchId: e.target.value })}
                                    required
                                >
                                    <option value="">Select Branch...</option>
                                    {branches?.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </div>

                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1">
                                    <Users className="w-3.5 h-3.5 text-primary-500" />
                                    Retail Client
                                </label>
                                <select
                                    className="w-full h-12 bg-slate-50 border border-slate-200 rounded-xl px-4 text-sm font-bold appearance-none outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                    value={newJob.customerId}
                                    onChange={(e) => setNewJob({ ...newJob, customerId: e.target.value, vehicleId: '' })}
                                    required
                                >
                                    <option value="">Select Customer...</option>
                                    {customers?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>

                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1">
                                    <Car className="w-3.5 h-3.5 text-primary-500" />
                                    Active Vehicle Unit
                                </label>
                                <select
                                    className="w-full h-12 bg-slate-50 border border-slate-200 rounded-xl px-4 text-sm font-bold appearance-none outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all disabled:opacity-50"
                                    value={newJob.vehicleId}
                                    onChange={(e) => setNewJob({ ...newJob, vehicleId: e.target.value })}
                                    required
                                    disabled={!newJob.customerId}
                                >
                                    <option value="">Select Vehicle...</option>
                                    {customerVehicles.map((v: any) => <option key={v.id} value={v.id}>{v.model} ({v.vehicleNumber})</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="p-8 space-y-8 bg-slate-50/30 border-t border-slate-100">
                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1">
                                    <FileText className="w-3.5 h-3.5 text-primary-500" />
                                    Primary Complaint Observations
                                </label>
                                <textarea
                                    className="w-full bg-white border border-slate-200 rounded-2xl p-6 text-sm font-bold outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 h-32 transition-all placeholder:text-slate-300 shadow-inner"
                                    placeholder="Execute deep technical diagnosis description..."
                                    value={newJob.complaint}
                                    onChange={(e) => setNewJob({ ...newJob, complaint: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="flex justify-end gap-4">
                                <button
                                    type="button"
                                    onClick={() => navigate('/service-jobs')}
                                    className="px-8 h-14 rounded-2xl bg-white text-slate-800 text-xs font-black uppercase tracking-widest border border-slate-200 hover:bg-slate-50 transition-all"
                                >
                                    De-prioritize
                                </button>
                                <button
                                    type="submit"
                                    disabled={isCreating}
                                    className="px-12 h-14 rounded-2xl bg-slate-900 text-white text-xs font-black uppercase tracking-widest shadow-2xl shadow-slate-900/10 hover:bg-primary-500 transition-all flex items-center gap-3 active:scale-95 disabled:opacity-70"
                                >
                                    {isCreating ? <Zap className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                                    Authorize Service Protocol
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default IntakeJobPage;
