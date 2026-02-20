import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Users,
    FileText,
    TrendingUp,
    Plus,
    ArrowUpRight,
    Calendar,
    Clock,
    LayoutDashboard,
    IndianRupee,
    Edit,
    Trash2
} from 'lucide-react';
import { cn } from '../../utils/cn';
import {
    useGetCustomersQuery,
    useGetInvoicesQuery,
    useDeleteCustomerMutation
} from '../../store/api/salesAndServiceApiSlice';
import ConfirmationModal from '../../components/ConfirmationModal';
import { useToast } from '../../context/ToastContext';

const SalesHub: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'customers'>('overview');

    const { data: customers, isLoading: customersLoading } = useGetCustomersQuery();
    const { data: invoices, isLoading: invoicesLoading } = useGetInvoicesQuery();
    const [deleteCustomer] = useDeleteCustomerMutation();
    const { addToast } = useToast();

    // Modal State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);

    const confirmDelete = (id: string) => {
        setCustomerToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteCustomer = async () => {
        if (!customerToDelete) return;

        try {
            await deleteCustomer(customerToDelete).unwrap();
            addToast('Customer profile deleted successfully', 'success');
            setIsDeleteModalOpen(false);
            setCustomerToDelete(null);
        } catch (error: any) {
            console.error('Failed to delete customer:', error);
            const errorMessage = error?.data?.Message || 'Failed to delete customer';
            addToast(errorMessage, 'error');
            setIsDeleteModalOpen(false);
        }
    };

    const stats = [
        { label: 'Pending Invoices', value: invoices?.filter((i: any) => i.status === 'Unpaid').length || 0, icon: FileText, color: 'text-primary-500', bg: 'bg-primary-50' },
        { label: 'Total Revenue', value: '₹' + (invoices?.reduce((acc: number, curr: any) => acc + (curr.totalAmount || 0), 0) || 0).toLocaleString(), icon: IndianRupee, color: 'text-emerald-500', bg: 'bg-emerald-50' },
        { label: 'Active Customers', value: customers?.length || 0, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
        { label: 'Service Jobs', value: '12', icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50' },
    ];

    return (
        <div className="space-y-8 pb-20">
            {/* Delete Confirmation Modal */}
            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeleteCustomer}
                title="Delete Customer Profile?"
                message="This action cannot be undone. All associated data including service history and invoices will be archived."
                confirmText="Yes, Delete Profile"
                cancelText="Cancel"
                type="danger"
            />

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                        <span className="h-px w-6 md:w-8 bg-primary-500"></span>
                        <span className="text-[9px] md:text-[10px] font-black text-primary-500 uppercase tracking-[0.2em]">Sales Operations</span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">Sales & Invoicing Hub</h1>
                    <p className="text-slate-800 font-bold mt-1 max-w-xl text-sm md:text-base">Generate customer invoices, track payments, and manage sales records.</p>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                    <button
                        onClick={() => navigate('/sales/new-invoice')}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-xl text-sm font-black hover:bg-primary-600 transition-all shadow-lg shadow-primary-500/20 w-full sm:w-auto"
                    >
                        <Plus className="w-4 h-4" />
                        New Invoice
                    </button>
                    <button
                        onClick={() => navigate('/sales/new-customer')}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-slate-900 border border-slate-200 rounded-xl text-sm font-black hover:bg-slate-50 transition-all shadow-sm w-full sm:w-auto"
                    >
                        <Plus className="w-4 h-4" />
                        Add Customer
                    </button>
                </div>
            </div>

            {/* KPI Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {stats.map((stat) => (
                    <div key={stat.label} className="bg-white p-4 md:p-6 rounded-3xl border border-slate-200 shadow-sm relative group overflow-hidden">
                        <div className={cn("absolute top-0 right-0 w-20 md:w-24 h-20 md:h-24 -mr-6 md:-mr-8 -mt-6 md:-mt-8 rounded-full opacity-10 transition-transform group-hover:scale-110", stat.bg)} />
                        <div className="flex items-start justify-between mb-4">
                            <div className={cn("w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center", stat.bg)}>
                                <stat.icon className={cn("w-5 h-5 md:w-6 md:h-6", stat.color)} />
                            </div>
                            <span className="text-[9px] md:text-[10px] font-black text-emerald-500 bg-emerald-50 px-2 py-1 rounded-full flex items-center gap-1">
                                <TrendingUp className="w-2.5 h-2.5 md:w-3 md:h-3" /> +8%
                            </span>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[10px] md:text-[11px] font-black text-slate-700 uppercase tracking-widest">{stat.label}</p>
                            <h3 className="text-2xl md:text-3xl font-black text-slate-900 tabular-nums">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Hub Navigation */}
            <div className="flex items-center gap-2 p-1 bg-slate-200/50 rounded-2xl w-full sm:w-fit border border-slate-200 backdrop-blur-md overflow-x-auto scrollbar-hide">
                {[
                    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
                    { id: 'customers', label: 'Customers', icon: Users },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={cn(
                            "flex items-center gap-2 px-4 md:px-6 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-black transition-all whitespace-nowrap",
                            activeTab === tab.id
                                ? "bg-white text-primary-500 shadow-md shadow-slate-200/50"
                                : "text-slate-800 hover:text-slate-700"
                        )}
                    >
                        {/* @ts-ignore */}
                        <tab.icon className="w-3.5 h-3.5 md:w-4 md:h-4" />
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
                                    <Clock className="w-4 h-4 text-primary-500" />
                                    Recent Invoices
                                </h3>
                                <button
                                    onClick={() => setActiveTab('invoices' as any)}
                                    className="text-[11px] font-black text-primary-500 hover:underline px-3 py-1 bg-primary-50 rounded-lg"
                                >
                                    View All Invoices
                                </button>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {invoicesLoading ? (
                                    <div className="p-12 text-center text-slate-700 font-bold italic">Gathering invoice data...</div>
                                ) : invoices?.length === 0 ? (
                                    <div className="p-12 text-center text-slate-700 font-bold">No recent invoices.</div>
                                ) : (
                                    invoices?.slice(0, 5).map((invoice: any) => (
                                        <div
                                            key={invoice.id}
                                            onClick={() => navigate(`/sales/view/${invoice.id}`)}
                                            className="p-6 hover:bg-slate-50 transition-colors group cursor-pointer"
                                        >
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center font-black text-slate-800 group-hover:bg-primary-100 group-hover:text-primary-500 transition-colors">
                                                        INV
                                                    </div>
                                                    <div>
                                                        <h4 className="font-black text-slate-900 group-hover:text-primary-500 transition-colors">{invoice.invoiceNumber}</h4>
                                                        <div className="flex items-center gap-3 mt-1">
                                                            <span className="flex items-center gap-1 text-[11px] font-bold text-slate-800">
                                                                <Users className="w-3 h-3" /> {invoice.customer?.name}
                                                            </span>
                                                            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                                            <span className="flex items-center gap-1 text-[11px] font-bold text-slate-800">
                                                                <Calendar className="w-3 h-3" /> {new Date(invoice.invoiceDate).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-sm font-black text-slate-900">₹{invoice.totalAmount?.toLocaleString()}</div>
                                                    <div className="text-[10px] font-bold text-slate-700 uppercase tracking-widest mt-0.5">{invoice.status}</div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Snapshot Panel */}
                    <div className="space-y-6">
                        {/* Customer Snapshot */}
                        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                            <h4 className="text-[12px] font-black text-slate-700 uppercase tracking-widest mb-4">Top Customers</h4>
                            <div className="space-y-4">
                                {customersLoading ? (
                                    <div className="animate-pulse space-y-3">
                                        {[1, 2, 3].map(i => <div key={i} className="h-12 bg-slate-100 rounded-xl" />)}
                                    </div>
                                ) : (
                                    customers?.slice(0, 4).map((client: any) => (
                                        <div key={client.id} className="flex items-center justify-between group transition-all">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center font-bold text-slate-800 border border-slate-200 uppercase text-xs">
                                                    {client.name.substring(0, 2)}
                                                </div>
                                                <div>
                                                    <p className="text-[13px] font-black text-slate-900 group-hover:text-primary-500 transition-colors tracking-tight">{client.name}</p>
                                                    <p className="text-[10px] text-slate-700 font-bold uppercase tracking-widest">Type: B2B Client</p>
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

            {activeTab === 'invoices' && (
                <div className="ent-card overflow-hidden bg-white border-slate-200 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                                <FileText className="w-5 h-5 text-primary-500" />
                                Invoice Registry
                            </h3>
                            <p className="text-slate-800 text-xs font-bold mt-1 uppercase tracking-widest">Global Transaction Ledger</p>
                        </div>
                    </div>
                    <table className="ent-table">
                        <thead>
                            <tr>
                                <th>Invoice #</th>
                                <th>Customer</th>
                                <th>Date</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th className="text-right px-8">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoicesLoading ? (
                                <tr><td colSpan={6} className="text-center py-20 text-slate-700 font-bold italic">Synchronizing Transaction Nodes...</td></tr>
                            ) : invoices?.length === 0 ? (
                                <tr><td colSpan={6} className="text-center py-20 text-slate-700 font-bold uppercase tracking-widest">No transaction records found</td></tr>
                            ) : (
                                invoices?.map((invoice: any) => (
                                    <tr key={invoice.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="font-black text-slate-900">{invoice.invoiceNumber}</td>
                                        <td className="font-bold text-slate-950 italic">
                                            {invoice.customer?.name}
                                        </td>
                                        <td className="text-xs font-bold text-slate-800">
                                            {new Date(invoice.invoiceDate).toLocaleDateString()}
                                        </td>
                                        <td className="font-black text-slate-900">
                                            ₹{invoice.totalAmount?.toLocaleString()}
                                        </td>
                                        <td>
                                            <span className={cn(
                                                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                                invoice.status === 'Paid' ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                                            )}>
                                                {invoice.status}
                                            </span>
                                        </td>
                                        <td className="text-right px-8">
                                            <button
                                                onClick={() => navigate(`/sales/view/${invoice.id}`)}
                                                className="text-[10px] font-black text-primary-500 hover:text-primary-700 uppercase tracking-widest transition-colors flex items-center gap-1 ml-auto"
                                            >
                                                Details <ArrowUpRight className="w-3 h-3" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'customers' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {customersLoading ? (
                        <div className="col-span-full py-20 text-center text-slate-700 font-bold italic">Gathering Customer Intelligence...</div>
                    ) : customers?.length === 0 ? (
                        <div className="col-span-full py-20 text-center text-slate-700 font-bold uppercase tracking-widest border-2 border-dashed border-slate-200 rounded-[2rem]">No customers registered in node</div>
                    ) : (
                        customers?.map((customer: any) => (
                            <div key={customer.id} className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group shrink-0">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-14 h-14 bg-primary-500 rounded-2xl flex items-center justify-center font-black text-xl text-white shadow-lg shadow-primary-500/20 group-hover:scale-110 transition-all uppercase">
                                        {customer.name.substring(0, 2)}
                                    </div>
                                    <div>
                                        <h4 className="text-xl font-black text-slate-900 tracking-tight">{customer.name}</h4>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                            <span className="text-[11px] font-bold text-slate-800 uppercase tracking-widest">Active Client</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => navigate(`/sales/customer/edit/${customer.id}`)}
                                            className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-600 hover:text-primary-500"
                                            title="Edit Customer"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => confirmDelete(customer.id)}
                                            className="p-2 hover:bg-red-50 rounded-lg transition-colors text-slate-600 hover:text-red-500"
                                            title="Delete Customer"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-4 border-t border-slate-100 pt-6">
                                    <div>
                                        <p className="text-[10px] font-black text-slate-700 uppercase tracking-[0.2em] mb-1">Electronic ID</p>
                                        <p className="text-xs font-bold text-slate-700">{customer.email}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-700 uppercase tracking-[0.2em] mb-1">Communication Node</p>
                                        <p className="text-xs font-bold text-slate-700">{customer.phone}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-700 uppercase tracking-[0.2em] mb-1">Geo Location</p>
                                        <p className="text-xs font-bold text-slate-700 truncate">{customer.billingAddress || customer.address || 'Standard Registered Zone'}</p>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )
            }
        </div >
    );
};

export default SalesHub;
