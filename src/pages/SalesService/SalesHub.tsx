import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Users,
    FileText,
    TrendingUp,
    Plus,
    Filter,
    ArrowUpRight,
    Calendar,
    Clock,
    LayoutDashboard,
    ShoppingCart,
    CreditCard,
    IndianRupee
} from 'lucide-react';
import { cn } from '../../utils/cn';
import {
    useGetCustomersQuery,
    useGetInvoicesQuery
} from '../../store/api/salesAndServiceApiSlice';
import NewCustomerModal from './components/NewCustomerModal';

const SalesHub: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'customers' | 'service' | 'financial'>('overview');

    const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);

    const { data: customers, isLoading: customersLoading } = useGetCustomersQuery();
    const { data: invoices, isLoading: invoicesLoading } = useGetInvoicesQuery();

    const stats = [
        { label: 'Open Invoices', value: invoices?.filter((i: any) => i.status === 'Unpaid').length || 0, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Parts Sold (MTD)', value: '1,240', icon: ShoppingCart, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Customer Base', value: customers?.length || 0, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
        { label: 'Revenue (MTD)', value: '₹45.2k', icon: IndianRupee, color: 'text-orange-600', bg: 'bg-orange-50' },
    ];

    return (
        <div className="space-y-8 pb-12">
            {/* Context Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className="h-px w-8 bg-blue-600"></span>
                        <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">Spare Parts Retail</span>
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Sales & Retail Center</h1>
                    <p className="text-slate-500 font-bold mt-1 max-w-xl">Master orchestration of sales invoices, customer relationships, and retail transactions.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm">
                        <Filter className="w-4 h-4" />
                        Configure View
                    </button>
                    <button
                        onClick={() => navigate('/sales/new-invoice')}
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
                    >
                        <Plus className="w-4 h-4" />
                        New Sales Invoice
                    </button>
                </div>
            </div>

            {/* KPI Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div key={stat.label} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative group overflow-hidden">
                        <div className={cn("absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-10 transition-transform group-hover:scale-110", stat.bg)} />
                        <div className="flex items-start justify-between mb-4">
                            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", stat.bg)}>
                                <stat.icon className={cn("w-6 h-6", stat.color)} />
                            </div>
                            <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-2 py-1 rounded-full flex items-center gap-1">
                                <TrendingUp className="w-3 h-3" /> +8%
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
                    { id: 'overview', label: 'Sales Dashboard', icon: LayoutDashboard },
                    { id: 'invoices', label: 'Invoices', icon: FileText },
                    { id: 'customers', label: 'Customers', icon: Users },
                    { id: 'financial', label: 'Financials', icon: TrendingUp },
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
                    {/* Recent Invoices Feed */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                                <h3 className="font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-blue-600" />
                                    Recent Transactions
                                </h3>
                                <button className="text-[11px] font-black text-blue-600 hover:underline px-3 py-1 bg-blue-50 rounded-lg">View All Invoices</button>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {invoicesLoading ? (
                                    <div className="p-12 text-center text-slate-400 font-bold italic">Gathering retail data...</div>
                                ) : invoices?.length === 0 ? (
                                    <div className="p-12 text-center text-slate-400 font-bold">No recent sales transactions.</div>
                                ) : (
                                    invoices?.map((invoice: any) => (
                                        <div
                                            key={invoice.id}
                                            onClick={() => navigate(`/sales/view/${invoice.id}`)}
                                            className="p-6 hover:bg-slate-50 transition-colors group cursor-pointer"
                                        >
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center font-black text-slate-500 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                                                        INV
                                                    </div>
                                                    <div>
                                                        <h4 className="font-black text-slate-900 group-hover:text-blue-600 transition-colors">{invoice.invoiceNumber}</h4>
                                                        <div className="flex items-center gap-3 mt-1">
                                                            <span className="flex items-center gap-1 text-[11px] font-bold text-slate-500">
                                                                <Users className="w-3 h-3" /> {invoice.customer?.name}
                                                            </span>
                                                            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                                            <span className="flex items-center gap-1 text-[11px] font-bold text-slate-500">
                                                                <Calendar className="w-3 h-3" /> {new Date(invoice.invoiceDate).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-sm font-black text-slate-900">₹{invoice.totalAmount?.toLocaleString()}</div>
                                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{invoice.status}</div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions Panel */}
                    <div className="space-y-6">
                        <div className="bg-[#020617] text-white p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/20 blur-3xl -mr-16 -mt-16" />
                            <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                                <CreditCard className="w-5 h-5 text-blue-400" />
                                Retail Actions
                            </h3>
                            <div className="space-y-4">
                                <button
                                    onClick={() => navigate('/sales/new-invoice')}
                                    className="w-full p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex items-center justify-between group transition-all"
                                >
                                    <div className="flex items-center gap-4 text-left">
                                        <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <ShoppingCart className="w-5 h-5 text-blue-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black uppercase tracking-tight">Direct Sale</p>
                                            <p className="text-[10px] text-slate-400 font-bold">Process over-the-counter sale</p>
                                        </div>
                                    </div>
                                    <ArrowUpRight className="w-4 h-4 text-slate-500" />
                                </button>
                                <button
                                    onClick={() => setIsCustomerModalOpen(true)}
                                    className="w-full p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex items-center justify-between group transition-all"
                                >
                                    <div className="flex items-center gap-4 text-left">
                                        <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <Users className="w-5 h-5 text-purple-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black uppercase tracking-tight">New Customer</p>
                                            <p className="text-[10px] text-slate-400 font-bold">Register new client profile</p>
                                        </div>
                                    </div>
                                    <Plus className="w-4 h-4 text-slate-500" />
                                </button>
                            </div>
                        </div>

                        {/* Customer Snapshot */}
                        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                            <h4 className="text-[12px] font-black text-slate-400 uppercase tracking-widest mb-4">Recent Customers</h4>
                            <div className="space-y-4">
                                {customersLoading ? (
                                    <div className="animate-pulse space-y-3">
                                        {[1, 2, 3].map(i => <div key={i} className="h-12 bg-slate-100 rounded-xl" />)}
                                    </div>
                                ) : (
                                    customers?.slice(0, 4).map((client: any) => (
                                        <div key={client.id} className="flex items-center justify-between group transition-all">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center font-bold text-slate-500 border border-slate-200 uppercase text-xs">
                                                    {client.name.substring(0, 2)}
                                                </div>
                                                <div>
                                                    <p className="text-[13px] font-black text-slate-900 group-hover:text-blue-600 transition-colors tracking-tight">{client.name}</p>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">LOYALTY: STANDARD</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modals */}
            <NewCustomerModal isOpen={isCustomerModalOpen} onClose={() => setIsCustomerModalOpen(false)} />

        </div>
    );
};

export default SalesHub;
