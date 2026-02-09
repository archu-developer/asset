import React from 'react';
import {
    Wrench,
    AlertCircle,
    CheckCircle2,
    Clock,
    Plus,
    Search,
    Filter,
    ChevronRight,
    MessageSquare,
    Calendar,
    Settings,
    XCircle
} from 'lucide-react';
import {
    useGetMaintenanceTicketsQuery,
    useCreateMaintenanceTicketMutation,
    useUpdateMaintenanceTicketStatusMutation
} from '../../store/api/maintenanceApiSlice';
import { useGetAssetsQuery } from '../../store/api/assetApiSlice';

const MaintenancePage = () => {
    const { data: tickets, isLoading } = useGetMaintenanceTicketsQuery();
    const { data: assets } = useGetAssetsQuery();
    const [createTicket] = useCreateMaintenanceTicketMutation();
    const [updateStatus] = useUpdateMaintenanceTicketStatusMutation();

    const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
    const [newTicket, setNewTicket] = React.useState({
        assetId: '',
        issueDescription: '',
        priority: 'MEDIUM'
    });

    const getStatusColor = (status: string) => {
        switch (status.toUpperCase()) {
            case 'OPEN': return 'text-blue-600 bg-blue-50 border-blue-100';
            case 'INPROGRESS': return 'text-orange-600 bg-orange-50 border-orange-100';
            case 'COMPLETED': return 'text-green-600 bg-green-50 border-green-100';
            case 'CANCELLED': return 'text-slate-500 bg-slate-50 border-slate-100';
            default: return 'text-slate-500 bg-slate-50 border-slate-100';
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority.toUpperCase()) {
            case 'CRITICAL': return 'bg-red-500';
            case 'HIGH': return 'bg-orange-500';
            case 'MEDIUM': return 'bg-blue-500';
            case 'LOW': return 'bg-slate-400';
            default: return 'bg-slate-400';
        }
    };

    const handleCreateTicket = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createTicket({
                ...newTicket,
                assetId: parseInt(newTicket.assetId),
                reportedById: 1, // Current user id (mock)
                reportedDate: new Date().toISOString()
            }).unwrap();
            setIsCreateModalOpen(false);
            setNewTicket({ assetId: '', issueDescription: '', priority: 'MEDIUM' });
        } catch (err) {
            console.error('Failed to create ticket:', err);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Action Hub */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Maintenance Control</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Settings className="w-3.5 h-3.5 text-blue-600" />
                        Active Service Pipeline / Breakdown Management
                    </p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="btn-primary h-11 shadow-blue-500/20 px-6 group"
                >
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                    Report Breakdown
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { label: 'Active Tickets', count: tickets?.filter(t => t.status !== 'COMPLETED').length || 0, icon: AlertCircle, color: 'text-blue-600' },
                    { label: 'In Progress', count: tickets?.filter(t => t.status === 'INPROGRESS').length || 0, icon: Clock, color: 'text-orange-600' },
                    { label: 'Resolved (MTD)', count: tickets?.filter(t => t.status === 'COMPLETED').length || 0, icon: CheckCircle2, color: 'text-green-600' },
                    { label: 'Avg Downtime', count: '4.2h', icon: Calendar, color: 'text-indigo-600' },
                ].map((stat, i) => (
                    <div key={i} className="ent-card p-6 flex items-center justify-between group hover:border-blue-500 transition-all cursor-pointer bg-white">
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

            {/* Ticket Management Matrix */}
            <div className="ent-card overflow-hidden bg-white border-slate-200/60 shadow-sm">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center gap-4 flex-1">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search by Ticket ID or Asset Code..."
                                className="w-full pl-10 pr-4 h-10 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            />
                        </div>
                        <button className="flex items-center gap-2 h-10 px-4 bg-white border border-slate-200 rounded-lg text-xs font-black text-slate-600 uppercase tracking-widest">
                            <Filter className="w-3.5 h-3.5" /> Matrix Filters
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Ticket Node</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Asset Identity</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Issue Telemetry</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">State</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Priority</th>
                                <th className="px-6 py-4 text-right border-b border-slate-100"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {isLoading ? (
                                <tr><td colSpan={6} className="text-center py-12 text-slate-400 font-bold">Synchronizing Service Data...</td></tr>
                            ) : tickets?.map((ticket) => (
                                <tr key={ticket.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <span className="font-mono text-xs font-black text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-100 uppercase">
                                            TK-{ticket.id.toString().padStart(4, '0')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div>
                                            <p className="text-sm font-black text-slate-900 leading-tight">Asset #{ticket.assetId}</p>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight mt-1">{ticket.asset?.name || 'Unlinked Node'}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-start gap-2">
                                            <MessageSquare className="w-3.5 h-3.5 text-slate-300 mt-1 shrink-0" />
                                            <p className="text-[13px] text-slate-600 font-medium line-clamp-1">{ticket.issueDescription}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className={cn("inline-flex items-center px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-wider border", getStatusColor(ticket.status))}>
                                            {ticket.status}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className={cn("w-2 h-2 rounded-full", getPriorityColor(ticket.priority))} />
                                            <span className="text-[11px] font-black text-slate-700 uppercase">{ticket.priority}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {ticket.status === 'OPEN' && (
                                                <button
                                                    onClick={() => updateStatus({ id: ticket.id, status: 'INPROGRESS' })}
                                                    className="p-2 hover:bg-white hover:text-blue-600 rounded-lg transition-all active:scale-95 border border-transparent hover:border-blue-100 shadow-sm"
                                                    title="Assign Technician"
                                                >
                                                    <Wrench className="w-4 h-4" />
                                                </button>
                                            )}
                                            {ticket.status === 'INPROGRESS' && (
                                                <button
                                                    onClick={() => updateStatus({ id: ticket.id, status: 'COMPLETED' })}
                                                    className="p-2 hover:bg-white hover:text-green-600 rounded-lg transition-all active:scale-95 border border-transparent hover:border-green-100 shadow-sm"
                                                    title="Finalize Resolution"
                                                >
                                                    <CheckCircle2 className="w-4 h-4" />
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

            {/* Create Ticket Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 bg-slate-50">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-xl font-black text-slate-900 tracking-tight">Report Node Breakdown</h3>
                                <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Technician Service Request</p>
                        </div>
                        <form onSubmit={handleCreateTicket} className="p-8 space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Target Asset Node</label>
                                <select
                                    className="w-full h-12 bg-slate-50 border border-slate-200 rounded-xl px-4 text-sm font-bold appearance-none outline-none focus:ring-2 focus:ring-blue-500"
                                    value={newTicket.assetId}
                                    onChange={(e) => setNewTicket({ ...newTicket, assetId: e.target.value })}
                                    required
                                >
                                    <option value="">Select Asset Registry</option>
                                    {assets?.map(asset => (
                                        <option key={asset.id} value={asset.id}>{asset.assetCode} - {asset.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Service Priority</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].slice(0, 3).map(p => (
                                        <button
                                            key={p}
                                            type="button"
                                            onClick={() => setNewTicket({ ...newTicket, priority: p })}
                                            className={cn(
                                                "h-10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                                newTicket.priority === p
                                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                                                    : "bg-slate-50 text-slate-500 border border-slate-100 hover:bg-slate-100"
                                            )}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Breakdown Intelligence</label>
                                <textarea
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 h-32"
                                    placeholder="Describe the technical failure or symptomology..."
                                    value={newTicket.issueDescription}
                                    onChange={(e) => setNewTicket({ ...newTicket, issueDescription: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="flex-1 h-12 rounded-xl text-xs font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition-all">Cancel Request</button>
                                <button type="submit" className="flex-1 h-12 rounded-xl text-xs font-black uppercase tracking-widest bg-blue-600 text-white shadow-xl shadow-blue-500/10 hover:bg-blue-700 transition-all">Initiate Protocol</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// Simple utility for CN
function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ');
}

export default MaintenancePage;
