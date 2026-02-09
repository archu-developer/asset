import React, { useState } from 'react';
import {
    Users,
    FileText,
    Truck,
    RotateCcw,
    TrendingUp,
    ShieldCheck,
    Plus,
    Filter,
    ArrowUpRight,
    MapPin,
    Calendar,
    Clock,
    Cpu,
    LayoutDashboard
} from 'lucide-react';
import { cn } from '../../utils/cn';
import {
    useGetClientsQuery,
    useGetAgreementsQuery
} from '../../store/api/leasingApiSlice';
import NewClientModal from './components/NewClientModal';
import NewContractModal from './components/NewContractModal';
import DispatchModal from './components/DispatchModal';
import ReturnModal from './components/ReturnModal';
import ServiceTicketModal from './components/ServiceTicketModal';
import AcknowledgeDispatchModal from './components/AcknowledgeDispatchModal';

const LeasingHub: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'overview' | 'contracts' | 'clients' | 'service' | 'billing'>('overview');
    const [isClientModalOpen, setIsClientModalOpen] = useState(false);
    const [isContractModalOpen, setIsContractModalOpen] = useState(false);
    const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
    const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
    const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
    const [isAckDispatchModalOpen, setIsAckDispatchModalOpen] = useState(false);

    const { data: clients, isLoading: clientsLoading } = useGetClientsQuery();
    const { data: agreements, isLoading: agreementsLoading } = useGetAgreementsQuery();

    const stats = [
        { label: 'Active Leases', value: agreements?.filter(a => a.status === 1).length || 0, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Deployed Assets', value: '412', icon: Truck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Client Base', value: clients?.length || 0, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
        { label: 'SLA Adherence', value: '98.4%', icon: ShieldCheck, color: 'text-orange-600', bg: 'bg-orange-50' },
    ];

    return (
        <div className="space-y-8 pb-12">
            {/* Context Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className="h-px w-8 bg-blue-600"></span>
                        <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">Hardware-as-a-Service</span>
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Leasing Portal</h1>
                    <p className="text-slate-500 font-bold mt-1 max-w-xl">Master orchestration of service agreements, client deployments, and asset lifecycle logistics.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm">
                        <Filter className="w-4 h-4" />
                        Configure View
                    </button>
                    <button
                        onClick={() => setIsContractModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
                    >
                        <Plus className="w-4 h-4" />
                        New Service Agreement
                    </button>
                </div>
            </div>

            {/* KPI Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div key={stat.label} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative group overflow-hidden">
                        <div className={cn("absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-10 transition-transform group-hover:scale-110", stat.bg.replace('bg-', 'bg-'))} />
                        <div className="flex items-start justify-between mb-4">
                            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", stat.bg)}>
                                <stat.icon className={cn("w-6 h-6", stat.color)} />
                            </div>
                            <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-2 py-1 rounded-full flex items-center gap-1">
                                <TrendingUp className="w-3 h-3" /> +12%
                            </span>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                            <h3 className="text-3xl font-black text-slate-900">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Hub Navigation */}
            <div className="flex items-center gap-2 p-1.5 bg-slate-200/50 rounded-2xl w-fit border border-slate-200 backdrop-blur-md">
                {[
                    { id: 'overview', label: 'Fleet Overview', icon: LayoutDashboard },
                    { id: 'contracts', label: 'Service Agreements', icon: FileText },
                    { id: 'clients', label: 'Client Portfolio', icon: Users },
                    { id: 'service', label: 'Service & Support', icon: ShieldCheck },
                    { id: 'billing', label: 'Financial Center', icon: TrendingUp },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={cn(
                            "flex items-center gap-2.5 px-6 py-2.5 rounded-xl text-sm font-black transition-all",
                            activeTab === tab.id
                                ? "bg-white text-blue-600 shadow-md shadow-slate-200/50"
                                : "text-slate-500 hover:text-slate-700"
                        )}
                    >
                        {/* @ts-ignore */}
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Dynamic Content Core */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {/* Active Agreements Feed */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                                <h3 className="font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-blue-600" />
                                    Active Deployments
                                </h3>
                                <button className="text-[11px] font-black text-blue-600 hover:underline px-3 py-1 bg-blue-50 rounded-lg">View Master Ledger</button>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {agreementsLoading ? (
                                    <div className="p-12 text-center text-slate-400 font-bold italic">Intelligently retrieving contract data...</div>
                                ) : agreements?.length === 0 ? (
                                    <div className="p-12 text-center text-slate-400 font-bold">No active service agreements found.</div>
                                ) : (
                                    agreements?.map((agreement) => (
                                        <div key={agreement.id} className="p-6 hover:bg-slate-50 transition-colors group cursor-pointer">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center font-black text-slate-500 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                                                        {agreement.contractNumber.substring(0, 2)}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-black text-slate-900 group-hover:text-blue-600 transition-colors">{agreement.contractNumber}</h4>
                                                        <div className="flex items-center gap-3 mt-1">
                                                            <span className="flex items-center gap-1 text-[11px] font-bold text-slate-500">
                                                                <MapPin className="w-3 h-3" /> {agreement.client?.name || 'External Client'}
                                                            </span>
                                                            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                                            <span className="flex items-center gap-1 text-[11px] font-bold text-slate-500">
                                                                <Calendar className="w-3 h-3" /> Exp: {new Date(agreement.endDate).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-sm font-black text-slate-900">${agreement.baseRentalRate.toLocaleString()}</div>
                                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Monthly Yield</div>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex -space-x-2">
                                                    {[1, 2, 3, 4].map(i => (
                                                        <div key={i} className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                                                            <Cpu className="w-3.5 h-3.5 text-slate-400" />
                                                        </div>
                                                    ))}
                                                    <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[10px] font-black text-blue-600 shadow-sm">
                                                        +8
                                                    </div>
                                                </div>
                                                <button className="flex items-center gap-2 text-[10px] font-black text-slate-400 group-hover:text-blue-600 transition-colors uppercase tracking-widest">
                                                    Provisioning Pipeline <ArrowUpRight className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Logistics Control Hub */}
                    <div className="space-y-6">
                        <div className="bg-[#020617] text-white p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/20 blur-3xl -mr-16 -mt-16" />
                            <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                                <Truck className="w-5 h-5 text-blue-400" />
                                Logistics Core
                            </h3>
                            <div className="space-y-4">
                                <button
                                    onClick={() => setIsDispatchModalOpen(true)}
                                    className="w-full p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex items-center justify-between group transition-all"
                                >
                                    <div className="flex items-center gap-4 text-left">
                                        <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <Truck className="w-5 h-5 text-blue-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black uppercase tracking-tight">Initiate Dispatch</p>
                                            <p className="text-[10px] text-slate-400 font-bold">Deploy assets to client site</p>
                                        </div>
                                    </div>
                                    <ArrowUpRight className="w-4 h-4 text-slate-500" />
                                </button>
                                <button
                                    onClick={() => setIsReturnModalOpen(true)}
                                    className="w-full p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex items-center justify-between group transition-all"
                                >
                                    <div className="flex items-center gap-4 text-left">
                                        <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <RotateCcw className="w-5 h-5 text-emerald-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black uppercase tracking-tight">Return Protocol</p>
                                            <p className="text-[10px] text-slate-400 font-bold">Close lease & audit hardware</p>
                                        </div>
                                    </div>
                                    <ArrowUpRight className="w-4 h-4 text-slate-500" />
                                </button>
                                <button
                                    onClick={() => setIsAckDispatchModalOpen(true)}
                                    className="w-full p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex items-center justify-between group transition-all"
                                >
                                    <div className="flex items-center gap-4 text-left">
                                        <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <ShieldCheck className="w-5 h-5 text-emerald-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black uppercase tracking-tight">Confirm Receipt</p>
                                            <p className="text-[10px] text-slate-400 font-bold">Acknowledge dispatch & start billing</p>
                                        </div>
                                    </div>
                                    <ArrowUpRight className="w-4 h-4 text-slate-500" />
                                </button>
                            </div>
                        </div>

                        {/* Client Snapshot */}
                        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                            <h4 className="text-[12px] font-black text-slate-400 uppercase tracking-widest mb-4">Strategic Clients</h4>
                            <div className="space-y-4">
                                {clientsLoading ? (
                                    <div className="animate-pulse space-y-3">
                                        {[1, 2, 3].map(i => <div key={i} className="h-12 bg-slate-100 rounded-xl" />)}
                                    </div>
                                ) : (
                                    clients?.slice(0, 4).map((client) => (
                                        <div key={client.id} className="flex items-center justify-between group transition-all">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center font-bold text-slate-500 border border-slate-200 uppercase text-xs">
                                                    {client.name.substring(0, 2)}
                                                </div>
                                                <div>
                                                    <p className="text-[13px] font-black text-slate-900 group-hover:text-blue-600 transition-colors tracking-tight">{client.name}</p>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Enterprise Tier</p>
                                                </div>
                                            </div>
                                            <div className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">Level A</div>
                                        </div>
                                    ))
                                )}
                            </div>
                            <button
                                onClick={() => setActiveTab('clients')}
                                className="w-full mt-6 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-black text-slate-500 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all uppercase tracking-widest"
                            >
                                Manager Portfolio
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'clients' && (
                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500 text-slate-800">
                    <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">Client Portfolio</h3>
                            <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-0.5">Strategic Enterprise Partners</p>
                        </div>
                        <button
                            onClick={() => setIsClientModalOpen(true)}
                            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-[11px] font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 uppercase tracking-widest"
                        >
                            <Plus className="w-4 h-4" />
                            Onboard New Client
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Legal Name</th>
                                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Industry</th>
                                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Contact Point</th>
                                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Active Nodes</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {clients?.map(client => (
                                    <tr key={client.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer group">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center font-black text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                                                    {client.name.substring(0, 2)}
                                                </div>
                                                <span className="font-black text-slate-900 tracking-tight">{client.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="text-sm font-bold text-slate-500">{client.industry || 'General Sector'}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="text-sm font-bold text-slate-500">{client.email || 'N/A'}</span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className="inline-block px-3 py-1 bg-slate-100 rounded-lg text-xs font-black text-slate-600">0 Items Deployed</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'service' && (
                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">Support Tickets</h3>
                            <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-0.5">SLA-Backed Service Management</p>
                        </div>
                        <button
                            onClick={() => setIsServiceModalOpen(true)}
                            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-[11px] font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 uppercase tracking-widest"
                        >
                            <Plus className="w-4 h-4" />
                            Log Support Request
                        </button>
                    </div>
                    <div className="p-12 text-center">
                        <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <ShieldCheck className="w-10 h-10 text-slate-300" />
                        </div>
                        <h4 className="text-lg font-black text-slate-900">No Active Service Tickets</h4>
                        <p className="text-slate-500 font-bold max-w-sm mx-auto mt-2">All client hardware is currently within SLA operating parameters.</p>
                    </div>
                </div>
            )}

            {activeTab === 'billing' && (
                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">Financial Center</h3>
                            <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-0.5">Lease Invoicing & Revenue Management</p>
                        </div>
                        <button className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-[11px] font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/20 uppercase tracking-widest">
                            <TrendingUp className="w-4 h-4" />
                            Run Billing Cycle
                        </button>
                    </div>
                    <div className="p-12 text-center text-slate-400 font-bold italic">
                        Invoicing engine ready for next monthly cycle.
                    </div>
                </div>
            )}

            {/* Modals */}
            <NewClientModal isOpen={isClientModalOpen} onClose={() => setIsClientModalOpen(false)} />
            <NewContractModal isOpen={isContractModalOpen} onClose={() => setIsContractModalOpen(false)} />
            <DispatchModal isOpen={isDispatchModalOpen} onClose={() => setIsDispatchModalOpen(false)} />
            <AcknowledgeDispatchModal isOpen={isAckDispatchModalOpen} onClose={() => setIsAckDispatchModalOpen(false)} />
            <ReturnModal isOpen={isReturnModalOpen} onClose={() => setIsReturnModalOpen(false)} />
            <ServiceTicketModal isOpen={isServiceModalOpen} onClose={() => setIsServiceModalOpen(false)} />
        </div>
    );
};

export default LeasingHub;
