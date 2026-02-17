import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Calendar,
    Users,
    Building2,
    ShoppingCart,
    Clock,
    CheckCircle2,
    AlertCircle
} from 'lucide-react';
import { useGetInvoiceQuery } from '../../store/api/salesAndServiceApiSlice';
import { cn } from '../../utils/cn';

const InvoiceDetailsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { data: invoice, isLoading, error } = useGetInvoiceQuery(Number(id), {
        refetchOnFocus: true,
        refetchOnReconnect: true
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-slate-800 font-bold italic">Retrieving transfer data...</p>
                </div>
            </div>
        );
    }

    if (error || !invoice) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
                    <AlertCircle className="w-10 h-10 text-red-600" />
                </div>
                <div className="text-center">
                    <h2 className="text-2xl font-black text-slate-900">Transfer Not Found</h2>
                    <p className="text-slate-800 font-bold mt-2 text-sm uppercase tracking-widest">Protocol Search Failure</p>
                </div>
                <button
                    onClick={() => navigate('/sales')}
                    className="px-6 py-3 bg-slate-900 text-white rounded-xl font-black hover:bg-slate-800 transition-all"
                >
                    Return to Transfer Center
                </button>
            </div>
        );
    }

    const statusColors: Record<string, string> = {
        'Paid': 'bg-emerald-100 text-emerald-600 border-emerald-200',
        'Unpaid': 'bg-amber-100 text-amber-600 border-amber-200',
        'Partial': 'bg-primary-100 text-primary-500 border-primary-200',
        'Cancelled': 'bg-rose-100 text-rose-600 border-rose-200',
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                    <button
                        onClick={() => navigate('/sales')}
                        className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all text-slate-950 shadow-sm group"
                    >
                        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-4xl font-black text-slate-900 tracking-tight">{invoice.invoiceNumber}</h1>
                            <span className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                                statusColors[invoice.status] || "bg-slate-100 text-slate-950"
                            )}>
                                {invoice.status}
                            </span>
                        </div>
                        <p className="text-slate-800 font-bold flex items-center gap-2 uppercase text-[10px] tracking-widest">
                            <Clock className="w-3 h-3 text-primary-500" />
                            Stock Transfer Record
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Total Transaction Value</p>
                        <p className="text-3xl font-black text-primary-500">₹{invoice.totalAmount?.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Information Sidebar */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8">
                        {/* Customer Info */}
                        <div className="space-y-4">
                            <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest flex items-center gap-2 opacity-60">
                                <Users className="w-4 h-4" />
                                Destination Info
                            </h3>
                            <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100">
                                <p className="font-black text-slate-900 text-lg tracking-tight">{invoice.customer?.name}</p>
                                <p className="text-xs font-bold text-slate-800 mt-1 uppercase tracking-widest">
                                    Recipient ID: {invoice.customerId}
                                </p>
                            </div>
                        </div>

                        {/* Transaction Context */}
                        <div className="space-y-4">
                            <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest flex items-center gap-2 opacity-60">
                                <Calendar className="w-4 h-4" />
                                Transfer Timeline
                            </h3>
                            <div className="grid grid-cols-1 gap-4">
                                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <span className="text-[11px] font-black text-slate-700 uppercase">Transfer Date</span>
                                    <span className="text-sm font-black text-slate-700">{new Date(invoice.invoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                                </div>
                                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <span className="text-[11px] font-black text-slate-700 uppercase">Dispatch Source</span>
                                    <span className="text-sm font-black text-slate-700 flex items-center gap-2">
                                        <Building2 className="w-3.5 h-3.5" />
                                        {invoice.branch?.name || 'Main Hub'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Settlement Status */}
                        <div className="pt-6 border-t border-slate-100">
                            <div className="bg-primary-500 p-6 rounded-3xl text-white shadow-lg shadow-primary-500/20">
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-1">Settlement Mode</p>
                                <p className="text-lg font-black uppercase tracking-tight">Inter-Branch Settlement</p>
                                <div className="mt-4 flex items-center gap-2 text-[10px] font-black bg-white/10 px-3 py-2 rounded-xl">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-primary-200" />
                                    TRANSFER AUTHORIZED
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Line Items Main View */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden auto-rows-min h-fit">
                        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                            <h3 className="font-black text-slate-900 uppercase text-sm tracking-tight flex items-center gap-2">
                                <ShoppingCart className="w-4 h-4 text-emerald-500" />
                                Transfer Manifest
                            </h3>
                            <span className="text-[10px] font-black bg-primary-50 text-primary-500 px-3 py-1 rounded-full uppercase tracking-widest">
                                {invoice.lineItems?.length || 0} Entries
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#020617] text-white">
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Specification</th>
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] opacity-80 text-right">Unit Price</th>
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] opacity-80 text-right">Quantity</th>
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] opacity-80 text-right">Subtotal</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {invoice.lineItems?.map((item: any, idx: number) => (
                                        <tr key={idx} className="hover:bg-slate-50/80 transition-colors group">
                                            <td className="px-8 py-6">
                                                <p className="font-black text-slate-900 tracking-tight text-sm uppercase">{item.partMaster?.partName || 'Unknown Part'}</p>
                                                <p className="text-[10px] font-black text-primary-500 mt-1 uppercase tracking-widest">{item.partMaster?.partNumber}</p>
                                            </td>
                                            <td className="px-8 py-6 text-right font-black text-slate-700 tabular-nums text-sm">₹{item.unitPrice.toLocaleString()}</td>
                                            <td className="px-8 py-6 text-right font-black text-slate-700 tabular-nums text-sm">
                                                <span className="bg-slate-100 px-3 py-1 rounded-lg">{item.quantity}</span>
                                            </td>
                                            <td className="px-8 py-6 text-right font-black text-slate-900 tabular-nums text-sm">₹{item.totalLineAmount.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr className="bg-slate-900 text-white">
                                        <td colSpan={3} className="px-8 py-8 text-right text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Grand Total Valuation</td>
                                        <td className="px-8 py-8 text-right text-3xl font-black tabular-nums font-mono text-emerald-400">₹{invoice.totalAmount?.toLocaleString()}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InvoiceDetailsPage;
