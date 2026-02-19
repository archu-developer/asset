import { useNavigate } from 'react-router-dom';
import {
    AlertCircle,
    CheckCircle2,
    Clock,
    Plus,
    Search,
    ChevronRight,
    Settings,
    Car,
    Building2,
    Zap
} from 'lucide-react';
import { useGetPipelineQuery } from '../../store/services/serviceJobService';
import { cn } from '../../utils/cn';

const ServiceJobsPage = () => {
    const navigate = useNavigate();
    const { data: pipeline, isLoading } = useGetPipelineQuery();

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Requested': return 'text-slate-600 bg-slate-100 border-slate-200';
            case 'Received': return 'text-primary-600 bg-primary-50 border-primary-100';
            case 'Inspecting': return 'text-orange-600 bg-orange-50 border-orange-100';
            case 'Approved': return 'text-blue-600 bg-blue-50 border-blue-100';
            case 'Rejected': return 'text-red-600 bg-red-50 border-red-100';
            case 'Replaced': return 'text-purple-600 bg-purple-50 border-purple-100';
            case 'Scrapped': return 'text-gray-600 bg-gray-50 border-gray-100';
            case 'Returned': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
            case 'Completed': return 'text-green-600 bg-green-50 border-green-100';
            default: return 'text-slate-800 bg-slate-50 border-slate-100';
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Action Hub */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Service Job Control</h1>
                    <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Settings className="w-3.5 h-3.5 text-primary-500" />
                        Active Service Pipeline / Inter-Branch Job Dispatch
                    </p>
                </div>
                <button
                    onClick={() => navigate('/service-jobs/intake')}
                    className="btn-primary h-11 shadow-primary-500/20 px-6 group"
                >
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                    Initiate Intake
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { label: 'Active Pipeline', count: pipeline?.filter(j => j.status !== 'Completed' && j.status !== 'Returned').length || 0, icon: AlertCircle, color: 'text-primary-500' },
                    { label: 'Inspecting', count: pipeline?.filter(j => j.status === 'Inspecting').length || 0, icon: Search, color: 'text-orange-600' },
                    { label: 'Pending Action', count: pipeline?.filter(j => j.status === 'Requested' || j.status === 'Received').length || 0, icon: Clock, color: 'text-red-600' },
                    { label: 'Completed (MTD)', count: pipeline?.filter(j => j.status === 'Completed').length || 0, icon: CheckCircle2, color: 'text-green-600' },
                ].map((stat, i) => (
                    <div key={i} className="ent-card p-6 flex items-center justify-between bg-white border-slate-200/60 shadow-sm">
                        <div>
                            <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest leading-none mb-2">{stat.label}</p>
                            <h3 className="text-2xl font-black text-slate-900 leading-none">{stat.count}</h3>
                        </div>
                        <div className={cn("p-3 rounded-xl bg-slate-50 transition-colors group-hover:bg-primary-50", stat.color)}>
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
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                            <input
                                type="text"
                                placeholder="Search Job Protocols..."
                                className="w-full pl-10 pr-4 h-10 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                            />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="ent-table">
                        <thead>
                            <tr>
                                <th>Protocol ID</th>
                                <th>Identity & Defect</th>
                                <th>Operational Branch</th>
                                <th>State</th>
                                <th className="text-right px-8">Control</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={5} className="text-center py-12 text-[10px] font-black uppercase tracking-widest">Synchronizing Global Service Grid...</td></tr>
                            ) : pipeline?.map((job) => (
                                <tr key={job.id} className="hover:bg-slate-50 transition-colors group">
                                    <td>
                                        <span className="font-mono text-xs font-black text-primary-600 bg-primary-50 px-2.5 py-1 rounded border border-primary-100 uppercase">
                                            {job.protocolNumber}
                                        </span>
                                    </td>
                                    <td>
                                        <div>
                                            <p className="text-sm font-black text-slate-900 leading-tight">{job.customerName}</p>
                                            <p className="text-[10px] text-slate-800 font-bold uppercase tracking-tight mt-1 flex items-center gap-1">
                                                <Car className="w-3 h-3" />
                                                {job.vehicleNumber}
                                            </p>
                                            {job.assetName && (
                                                <p className="text-[10px] text-rose-700 font-bold uppercase tracking-tight mt-0.5 flex items-center gap-1">
                                                    <Zap className="w-3 h-3" />
                                                    {job.serialNumber} ({job.assetName})
                                                </p>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-2">
                                            <Building2 className="w-3.5 h-3.5 text-slate-700" />
                                            <span className="text-[11px] font-black text-slate-950 uppercase">{job.branchName}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className={cn("inline-flex items-center px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-wider border", getStatusColor(job.status))}>
                                            {job.status}
                                        </div>
                                    </td>
                                    <td className="px-8 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => navigate(`/service-jobs/${job.id}`)} className="p-2 hover:bg-white rounded-lg transition-all border border-transparent hover:border-slate-200">
                                                <ChevronRight className="w-4 h-4 text-slate-700" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal removed as it’s now a separate page */}
        </div>
    );
};

export default ServiceJobsPage;
