import React from 'react';
import {
    Wrench,
    AlertCircle,
    CheckCircle2,
    Clock,
    Plus,
    Search,
    ChevronRight,
    Calendar,
    Settings,
    XCircle,
    Car,
    Building2
} from 'lucide-react';
import {
    useGetJobCardsQuery,
    useCreateJobCardMutation,
    useResolveJobMutation,
    useGetCustomersQuery
} from '../../store/api/salesAndServiceApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { cn } from '../../utils/cn';

const ServiceJobsPage = () => {
    const { data: jobCards, isLoading } = useGetJobCardsQuery();
    const { data: customers } = useGetCustomersQuery();
    const { data: branches } = useGetBranchesQuery();
    const [createJobCard] = useCreateJobCardMutation();
    const [resolveJob] = useResolveJobMutation();

    const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
    const [newJob, setNewJob] = React.useState({
        branchId: '',
        customerId: '',
        vehicleId: '',
        complaint: '',
        diagnosis: ''
    });

    const getStatusColor = (status: string | number) => {
        const s = typeof status === 'number' ?
            (status === 0 ? 'REPORTED' : status === 1 ? 'INPROGRESS' : status === 3 ? 'COMPLETED' : 'CANCELLED') :
            status.toUpperCase();

        switch (s) {
            case 'REPORTED': return 'text-blue-600 bg-blue-50 border-blue-100';
            case 'INPROGRESS': return 'text-orange-600 bg-orange-50 border-orange-100';
            case 'COMPLETED': return 'text-green-600 bg-green-50 border-green-100';
            case 'CANCELLED': return 'text-slate-500 bg-slate-50 border-slate-100';
            default: return 'text-slate-500 bg-slate-50 border-slate-100';
        }
    };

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
            setIsCreateModalOpen(false);
            setNewJob({ branchId: '', customerId: '', vehicleId: '', complaint: '', diagnosis: '' });
        } catch (err) {
            console.error('Failed to create job card:', err);
        }
    };

    const selectedCustomer = customers?.find(c => c.id === parseInt(newJob.customerId));
    const customerVehicles = selectedCustomer?.vehicles || [];

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Action Hub */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Service Job Control</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Settings className="w-3.5 h-3.5 text-blue-600" />
                        Active Service Pipeline / Inter-Branch Job Dispatch
                    </p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="btn-primary h-11 shadow-blue-500/20 px-6 group"
                >
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                    Initiate Intake
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { label: 'Active Pipeline', count: jobCards?.filter((t: any) => t.status !== 3).length || 0, icon: AlertCircle, color: 'text-blue-600' },
                    { label: 'In Service', count: jobCards?.filter((t: any) => t.status === 1).length || 0, icon: Clock, color: 'text-orange-600' },
                    { label: 'Resolved (MTD)', count: jobCards?.filter((t: any) => t.status === 3).length || 0, icon: CheckCircle2, color: 'text-green-600' },
                    { label: 'Health Index', count: '98%', icon: Calendar, color: 'text-indigo-600' },
                ].map((stat, i) => (
                    <div key={i} className="ent-card p-6 flex items-center justify-between bg-white border-slate-200/60 shadow-sm">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">{stat.label}</p>
                            <h3 className="text-2xl font-black text-slate-900 leading-none">{stat.count}</h3>
                        </div>
                        <div className={cn("p-3 rounded-xl bg-slate-50 transition-colors group-hover:bg-blue-50", stat.color)}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Job Card Matrix */}
            <div className="ent-card overflow-hidden bg-white border-slate-200/60 shadow-sm">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center gap-4 flex-1">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search Job Protocols..."
                                className="w-full pl-10 pr-4 h-10 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="ent-table">
                        <thead>
                            <tr>
                                <th>Protocol ID</th>
                                <th>Identity & Unit</th>
                                <th>Operational Branch</th>
                                <th>State</th>
                                <th className="text-right px-8">Control</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={5} className="text-center py-12 text-[10px] font-black uppercase tracking-widest">Synchronizing Global Service Grid...</td></tr>
                            ) : jobCards?.map((job: any) => (
                                <tr key={job.id} className="hover:bg-slate-50 transition-colors group">
                                    <td>
                                        <span className="font-mono text-xs font-black text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-100 uppercase">
                                            JOB-{job.id.toString().padStart(5, '0')}
                                        </span>
                                    </td>
                                    <td>
                                        <div>
                                            <p className="text-sm font-black text-slate-900 leading-tight">{job.customer?.name || 'Retail Client'}</p>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight mt-1 flex items-center gap-1">
                                                <Car className="w-3 h-3" />
                                                {job.vehicle?.model} ({job.vehicle?.vehicleNumber})
                                            </p>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-2">
                                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                                            <span className="text-[11px] font-black text-slate-600 uppercase">Branch #{job.branchId}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className={cn("inline-flex items-center px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-wider border", getStatusColor(job.status))}>
                                            {job.status === 0 ? 'REPORTED' : job.status === 1 ? 'INPROGRESS' : job.status === 3 ? 'COMPLETED' : 'STATUS_' + job.status}
                                        </div>
                                    </td>
                                    <td className="px-8 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {job.status === 0 && (
                                                <button
                                                    onClick={() => resolveJob({ jobCardId: job.id, resolutionDetails: 'Technician assigned' })}
                                                    className="p-2 hover:bg-white hover:text-blue-600 rounded-lg transition-all border border-transparent hover:border-blue-100"
                                                >
                                                    <Wrench className="w-4 h-4" />
                                                </button>
                                            )}
                                            <button className="p-2 hover:bg-white rounded-lg transition-all border border-transparent hover:border-slate-200">
                                                <ChevronRight className="w-4 h-4 text-slate-400" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create Job Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="w-full max-w-lg bg-white rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 bg-white">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Open Job Protocol</h3>
                                <button onClick={() => setIsCreateModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                                    <XCircle className="w-6 h-6 text-slate-400" />
                                </button>
                            </div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Service Intake Configuration</p>
                        </div>
                        <form onSubmit={handleCreateJob} className="p-8 space-y-6">
                            <div className="grid grid-cols-1 gap-6">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Service Branch</label>
                                    <select
                                        className="w-full h-12 bg-slate-100 border-none rounded-xl px-4 text-sm font-bold appearance-none outline-none focus:ring-2 focus:ring-blue-500"
                                        value={newJob.branchId}
                                        onChange={(e) => setNewJob({ ...newJob, branchId: e.target.value })}
                                        required
                                    >
                                        <option value="">Select Branch...</option>
                                        {branches?.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Customer Record</label>
                                    <select
                                        className="w-full h-12 bg-slate-100 border-none rounded-xl px-4 text-sm font-bold appearance-none outline-none focus:ring-2 focus:ring-blue-500"
                                        value={newJob.customerId}
                                        onChange={(e) => setNewJob({ ...newJob, customerId: e.target.value, vehicleId: '' })}
                                        required
                                    >
                                        <option value="">Select Customer...</option>
                                        {customers?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Vehicle Unit</label>
                                    <select
                                        className="w-full h-12 bg-slate-100 border-none rounded-xl px-4 text-sm font-bold appearance-none outline-none focus:ring-2 focus:ring-blue-500"
                                        value={newJob.vehicleId}
                                        onChange={(e) => setNewJob({ ...newJob, vehicleId: e.target.value })}
                                        required
                                        disabled={!newJob.customerId}
                                    >
                                        <option value="">Select Vehicle...</option>
                                        {customerVehicles.map((v: any) => <option key={v.id} value={v.id}>{v.model} ({v.vehicleNumber})</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Complaint Log</label>
                                    <textarea
                                        className="w-full bg-slate-100 border-none rounded-xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500 h-24"
                                        placeholder="Describe technical observations..."
                                        value={newJob.complaint}
                                        onChange={(e) => setNewJob({ ...newJob, complaint: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <button type="submit" className="w-full h-14 rounded-2xl bg-slate-900 text-white text-xs font-black uppercase tracking-widest shadow-2xl shadow-slate-900/10 hover:bg-blue-600 transition-all">Submit Protocol</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ServiceJobsPage;
