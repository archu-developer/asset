import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer, Loader2 } from 'lucide-react';
import { useGetInvoiceQuery } from '../../store/api/assetProcurementApiSlice';
import { cn } from '../../utils/cn';

const paymentStatusColor: Record<string, string> = {
    FullyPaid: 'text-emerald-700 bg-emerald-50',
    PartiallyPaid: 'text-yellow-700 bg-yellow-50',
    OnHold: 'text-orange-700 bg-orange-50',
    PendingPayment: 'text-red-700 bg-red-50',
};

const InvoicePrint = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { data: invoice, isLoading, isError } = useGetInvoiceQuery(Number(id));

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : '—';
    const fmtCurrency = (amount: number) => amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }) || '₹0.00';

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-24">
                <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
            </div>
        );
    }

    if (isError || !invoice) {
        return (
            <div className="ent-card flex flex-col items-center justify-center py-16 text-center">
                <p className="text-sm font-bold text-red-500 mb-3">Failed to load invoice</p>
                <button onClick={() => navigate('/procurement/asset')} className="text-xs font-bold text-primary-500 hover:underline">
                    Back to Procurement
                </button>
            </div>
        );
    }

    return (
        <>
            {/* Print styles */}
            <style>{`
                @media print {
                    .no-print { display: none !important; }
                    body { background: white; }
                    .invoice-container { box-shadow: none !important; border: none !important; padding: 0 !important; }
                }
            `}</style>

            {/* Controls - hidden on print */}
            <div className="no-print flex items-center gap-4 mb-6 animate-fade-in">
                <button
                    onClick={() => navigate('/procurement/asset')}
                    className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex-1">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Invoice</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">#{invoice.invoiceNumber || invoice.procurementNumber}</p>
                </div>
                <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 px-5 h-10 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-lg shadow-slate-900/10"
                >
                    <Printer className="w-4 h-4" /> Print Invoice
                </button>
            </div>

            {/* Invoice Content */}
            <div className="invoice-container max-w-3xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
                {/* Header */}
                <div className="bg-slate-900 text-white px-8 py-6">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
                                <img src="/bajaj_logo.png" alt="Logo" className="w-10 h-10 object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                            </div>
                            <div>
                                <h2 className="text-xl font-black uppercase tracking-wider">RK GROUPS</h2>
                                <p className="text-slate-400 text-xs mt-0.5">Asset Management System</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-slate-400 uppercase tracking-widest">Invoice</p>
                            <p className="text-xl font-black mt-1">#{invoice.invoiceNumber || invoice.procurementNumber}</p>
                            <p className="text-xs text-slate-400 mt-1">{fmtDate(invoice.purchaseDate)}</p>
                        </div>
                    </div>
                </div>

                {/* Vendor Details */}
                <div className="px-8 py-6 grid grid-cols-2 gap-8 border-b border-slate-100">
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Vendor</p>
                        <p className="text-sm font-black text-slate-900">{invoice.vendorName || '—'}</p>
                        {invoice.vendorEmail && <p className="text-xs text-slate-500 mt-0.5">{invoice.vendorEmail}</p>}
                        {invoice.vendorPhone && <p className="text-xs text-slate-500">{invoice.vendorPhone}</p>}
                        {invoice.vendorAddress && <p className="text-xs text-slate-500 mt-1">{invoice.vendorAddress}</p>}
                        {invoice.vendorGST && <p className="text-xs font-mono text-slate-500">GST: {invoice.vendorGST}</p>}
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Invoice Details</p>
                        <div className="space-y-1 text-xs">
                            <div className="flex justify-between">
                                <span className="text-slate-500">Procurement #:</span>
                                <span className="font-mono font-bold text-slate-800">{invoice.procurementNumber}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Invoice #:</span>
                                <span className="font-mono font-bold text-slate-800">{invoice.invoiceNumber || '—'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Purchase Date:</span>
                                <span className="font-bold text-slate-800">{fmtDate(invoice.purchaseDate)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Items Table */}
                <div className="px-8 py-6">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b-2 border-slate-900">
                                <th className="text-left pb-2 text-[10px] font-black uppercase tracking-widest text-slate-900">Asset / Item</th>
                                <th className="text-right pb-2 text-[10px] font-black uppercase tracking-widest text-slate-900">Qty</th>
                                <th className="text-right pb-2 text-[10px] font-black uppercase tracking-widest text-slate-900">Unit Price</th>
                                <th className="text-right pb-2 text-[10px] font-black uppercase tracking-widest text-slate-900">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="border-b border-slate-100">
                                <td className="py-4">
                                    <p className="font-bold text-slate-900">{invoice.assetName || 'Asset'}</p>
                                    {invoice.assetCategory && <p className="text-xs text-slate-500 mt-0.5">{invoice.assetCategory}</p>}
                                </td>
                                <td className="text-right py-4 font-mono font-bold text-slate-700">{invoice.quantity}</td>
                                <td className="text-right py-4 font-mono text-slate-700">{fmtCurrency(invoice.unitPrice)}</td>
                                <td className="text-right py-4 font-mono font-bold text-slate-900">{fmtCurrency(invoice.totalAmount)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* Totals */}
                <div className="px-8 pb-6">
                    <div className="ml-auto max-w-xs space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-500">Subtotal</span>
                            <span className="font-bold text-slate-800">{fmtCurrency(invoice.totalAmount)}</span>
                        </div>
                        {invoice.paidAmount > 0 && (
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Paid Amount</span>
                                <span className="font-bold text-emerald-600">{fmtCurrency(invoice.paidAmount)}</span>
                            </div>
                        )}
                        {invoice.paidAmount > 0 && invoice.totalAmount - invoice.paidAmount > 0 && (
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Balance Due</span>
                                <span className="font-bold text-red-600">{fmtCurrency(invoice.totalAmount - invoice.paidAmount)}</span>
                            </div>
                        )}
                        <div className="border-t-2 border-slate-900 pt-2 flex justify-between">
                            <span className="text-sm font-black text-slate-900 uppercase tracking-wide">Total Amount</span>
                            <span className="text-lg font-black text-slate-900">{fmtCurrency(invoice.totalAmount)}</span>
                        </div>
                    </div>
                </div>

                {/* Payment Status */}
                <div className="px-8 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Payment Status</span>
                    <span className={cn('text-xs font-black px-3 py-1.5 rounded-lg uppercase tracking-wide', paymentStatusColor[invoice.paymentStatus] || 'bg-slate-100 text-slate-600')}>
                        {invoice.paymentStatus?.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                </div>

                {/* Notes */}
                {invoice.notes && (
                    <div className="px-8 py-4 border-t border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Notes</p>
                        <p className="text-xs text-slate-600">{invoice.notes}</p>
                    </div>
                )}
            </div>
        </>
    );
};

export default InvoicePrint;
