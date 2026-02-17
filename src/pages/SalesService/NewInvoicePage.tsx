import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    X,
    FileText,
    Plus,
    Trash2,
    Building2,
    ArrowLeft,
    CheckCircle2,
    CreditCard,
    Loader2,
    ShoppingCart
} from 'lucide-react';
import {
    useCreateInvoiceMutation,
    useReservePartsMutation,
    useFinalizeInvoiceMutation,
    useGetCustomersQuery
} from '../../store/api/salesAndServiceApiSlice';
import { useGetPartCatalogQuery } from '../../store/api/inventoryApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import SearchableSelect from '../../components/common/SearchableSelect';

interface InvoiceLineItem {
    partMasterId: number;
    quantity: number;
    unitPrice: number;
}

const NewInvoicePage: React.FC = () => {
    const navigate = useNavigate();
    const [createInvoice, { isLoading: isCreating }] = useCreateInvoiceMutation();
    const [reserveParts, { isLoading: isReserving }] = useReservePartsMutation();
    const [finalizeInvoice, { isLoading: isFinalizing }] = useFinalizeInvoiceMutation();

    const { data: parts } = useGetPartCatalogQuery();
    const { data: branches } = useGetBranchesQuery();
    const { data: customers } = useGetCustomersQuery();

    const [selectedCustomerId, setSelectedCustomerId] = useState<number | ''>('');
    const [branchId, setBranchId] = useState<number | ''>('');
    const [lines, setLines] = useState<InvoiceLineItem[]>([]);

    // Temporary state for adding a new line
    const [selectedPartId, setSelectedPartId] = useState<number | ''>('');
    const [quantity, setQuantity] = useState<number>(1);

    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    // Helper to find available stock for a selected part using the loaded catalog
    const availableStock = useMemo(() => {
        if (!selectedPartId || !parts || !branchId) return 0;

        const part = parts.find((p: any) => String(p.id) === String(selectedPartId));
        if (!part) return 0;

        // Try to access branch stocks with flexible casing
        const stocks = part.branchStocks || part.BranchStocks || [];
        // Support for wrapped arrays if any (e.g. from some OData/EF formats)
        const stocksArray = Array.isArray(stocks) ? stocks : (stocks as any)?.$values || [];

        if (!Array.isArray(stocksArray)) return 0;

        const branchStockEntry = stocksArray.find((s: any) =>
            String(s.branchId ?? s.BranchId) === String(branchId)
        );

        return branchStockEntry ? (branchStockEntry.availableQuantity ?? branchStockEntry.AvailableQuantity ?? 0) : 0;
    }, [selectedPartId, parts, branchId]);

    const handleAddLine = async () => {
        setError(null);

        if (!selectedPartId || quantity <= 0) return;

        const part = parts?.find(p => p.id === Number(selectedPartId));
        if (!part) return;

        // Check if quantity exceeds available stock
        if (quantity > availableStock) {
            setError(`Insufficient stock. Only ${availableStock} available in this branch.`);
            return;
        }

        // Check if already in lines and total exceeds available stock
        const existingLine = lines.find(l => l.partMasterId === Number(selectedPartId));
        const totalRequested = (existingLine ? existingLine.quantity : 0) + quantity;

        if (totalRequested > availableStock) {
            setError(`Total requested for this part (${totalRequested}) exceeds available stock (${availableStock}).`);
            return;
        }

        if (existingLine) {
            setLines(lines.map(l =>
                l.partMasterId === Number(selectedPartId)
                    ? { ...l, quantity: l.quantity + quantity }
                    : l
            ));
        } else {
            setLines([...lines, {
                partMasterId: Number(selectedPartId),
                quantity: quantity,
                unitPrice: part.sellingPrice
            }]);
        }

        setSelectedPartId('');
        setQuantity(1);
    };

    const handleRemoveLine = (index: number) => {
        const newLines = [...lines];
        newLines.splice(index, 1);
        setLines(newLines);
    };

    const calculateTotal = () => {
        return lines.reduce((sum, line) => sum + (line.quantity * line.unitPrice), 0);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedCustomerId || !branchId || lines.length === 0) return;
        setError(null);

        try {
            // 1. Create Invoice
            const invoiceData = {
                customerId: Number(selectedCustomerId),
                branchId: Number(branchId),
                invoiceNumber: `INV-TEMP-${Date.now().toString().slice(-6)}`, // Backend will override
                invoiceDate: new Date().toISOString(),
                totalAmount: calculateTotal(),
                lineItems: lines.map(l => ({
                    partMasterId: l.partMasterId,
                    quantity: l.quantity,
                    unitPrice: l.unitPrice,
                    totalLineAmount: l.quantity * l.unitPrice
                }))
            };

            const createdInvoice = await createInvoice(invoiceData).unwrap();
            const invoiceId = createdInvoice.id;

            // 2. Reserve Parts
            const partQuantities: Record<number, number> = {};
            lines.forEach(l => {
                partQuantities[l.partMasterId] = l.quantity;
            });

            await reserveParts({ invoiceId, partQuantities }).unwrap();

            // 3. Finalize Invoice (Confirmed & Finalize Checkout)
            await finalizeInvoice(invoiceId).unwrap();

            setSuccess(true);
            setTimeout(() => navigate('/sales'), 2000);
        } catch (err: any) {
            console.error('Invoice creation failed:', err);
            setError(err.data?.Message || err.data?.Detailed || 'An unexpected error occurred during invoice generation. Please verify stock levels.');
        }
    };

    if (success) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 animate-in fade-in zoom-in duration-500">
                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-12 h-12 text-emerald-600" />
                </div>
                <div className="text-center">
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Invoice Generated!</h2>
                    <p className="text-slate-800 font-bold mt-2 text-lg">The sales invoice has been finalized and stock updated.</p>
                </div>
                <p className="text-slate-700 font-bold text-sm">Redirecting to Sales Hub...</p>
            </div>
        );
    }

    const isLoading = isCreating || isReserving || isFinalizing;

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/sales')}
                        className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all text-slate-950 shadow-sm"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">New Sales Invoice</h1>
                        <p className="text-slate-800 font-bold flex items-center gap-2 mt-1 uppercase text-[10px] tracking-widest">
                            <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                            Customer Sales & Invoicing Protocol
                        </p>
                    </div>
                </div>
                <div className="hidden md:flex items-center gap-3">
                    <div className="text-right">
                        <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Transaction Bag</p>
                        <p className="text-2xl font-black text-primary-500">₹{calculateTotal().toLocaleString()}</p>
                    </div>
                    <div className="h-10 w-px bg-slate-200 mx-2" />
                    <FileText className="w-8 h-8 text-slate-300" />
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-2xl flex items-start gap-4 animate-in slide-in-from-top-4 duration-300">
                    <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center shrink-0">
                        <X className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                        <h4 className="font-black text-red-900 uppercase text-xs tracking-widest mb-1">Invoice Protocol Fault</h4>
                        <p className="text-red-700 font-bold text-sm leading-relaxed">{error}</p>
                    </div>
                </div>
            )}

            <form id="invoice-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Configuration */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8">
                        <h3 className="font-black text-slate-900 uppercase text-sm tracking-tight flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-primary-500" />
                            Entity Configuration
                        </h3>

                        <div className="space-y-6">
                            <SearchableSelect
                                label="Customer Selection"
                                placeholder="Search Customer..."
                                options={customers?.map((c: any) => ({
                                    id: c.id,
                                    label: c.name,
                                    subLabel: `ID: ${c.id} | ${c.email || 'No email'}`
                                })) || []}
                                value={selectedCustomerId}
                                onChange={(val) => {
                                    setSelectedCustomerId(val as number);
                                    setError(null);
                                }}
                            />

                            <SearchableSelect
                                label="Branch Location"
                                placeholder="Select Location..."
                                options={branches?.map((b: any) => ({
                                    id: b.id,
                                    label: b.name,
                                    subLabel: `Branch Code: ${b.code}`
                                })) || []}
                                value={branchId}
                                onChange={(val) => {
                                    setBranchId(val as number);
                                    setLines([]);
                                    setError(null);
                                }}
                            />
                        </div>

                        <div className="pt-4 border-t border-slate-100">
                            <div className="flex justify-between items-center mb-6">
                                <p className="text-xs font-black text-slate-700 uppercase tracking-widest tracking-tight">Subtotal</p>
                                <p className="text-lg font-black text-slate-900 tabular-nums">₹{calculateTotal().toLocaleString()}</p>
                            </div>
                            <button
                                type="submit"
                                disabled={isLoading || lines.length === 0 || !branchId || !selectedCustomerId}
                                className="w-full h-16 bg-slate-900 text-white rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-primary-500 transition-all shadow-xl shadow-slate-900/20 disabled:opacity-50 disabled:cursor-not-allowed group active:scale-[0.98]"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Processing Invoice...
                                    </>
                                ) : (
                                    <>
                                        <CreditCard className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                        Finalize Invoice
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column: Line Items */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8">
                        <div className="flex items-center justify-between">
                            <h3 className="font-black text-slate-900 uppercase text-sm tracking-tight flex items-center gap-2">
                                <Plus className="w-4 h-4 text-emerald-500" />
                                Part Inventory Selection
                            </h3>
                            <div className="flex items-center gap-3">
                                {selectedPartId && (
                                    <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full ${availableStock > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'} animate-in fade-in duration-300`}>
                                        Available: {availableStock} Units
                                    </span>
                                )}
                                <span className="text-[10px] font-black bg-primary-50 text-primary-500 px-3 py-1 rounded-full uppercase tracking-widest">
                                    {lines.length} Items Selected
                                </span>
                            </div>
                        </div>

                        {/* Add Item Row */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end p-6 rounded-3xl border border-dashed bg-slate-50 border-slate-300 transition-all">
                            <div className="md:col-span-8">
                                <SearchableSelect
                                    label="Search Part Catalog"
                                    placeholder={branchId ? 'Start typing or select part...' : 'Select branch first...'}
                                    disabled={!branchId}
                                    options={parts?.map((p: any) => ({
                                        id: p.id,
                                        label: p.partName,
                                        subLabel: `₹${p.sellingPrice} (Ref: ${p.partNumber})`
                                    })) || []}
                                    value={selectedPartId}
                                    onChange={(val) => {
                                        setSelectedPartId(Number(val));
                                        setError(null);
                                    }}
                                />
                            </div>
                            <div className="md:col-span-2 space-y-2">
                                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest ml-1">Qty</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={quantity}
                                    onChange={(e) => {
                                        setQuantity(Number(e.target.value));
                                        setError(null);
                                    }}
                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-bold focus:ring-2 focus:ring-primary-500 outline-none transition-all disabled:opacity-50"
                                    disabled={!selectedPartId}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <button
                                    type="button"
                                    onClick={handleAddLine}
                                    disabled={!selectedPartId || quantity <= 0}
                                    className="w-full h-[52px] bg-primary-500 text-white rounded-xl font-black transition-all shadow-lg shadow-primary-500/20 hover:bg-primary-600 flex items-center justify-center active:scale-95 disabled:opacity-50"
                                >
                                    <Plus className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Items Table */}
                        <div className="overflow-hidden bg-white rounded-3xl border border-slate-100">
                            <table className="w-full text-left">
                                <thead className="bg-[#020617] text-white">
                                    <tr>
                                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Specification</th>
                                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] opacity-80 text-right">Unit Price</th>
                                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] opacity-80 text-right">Quantity</th>
                                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] opacity-80 text-right">Subtotal</th>
                                        <th className="px-6 py-5 w-16"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {lines.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-20 text-center">
                                                <div className="flex flex-col items-center gap-3">
                                                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                                                        <ShoppingCart className="w-8 h-8 text-slate-300" />
                                                    </div>
                                                    <p className="text-slate-700 font-bold uppercase text-[10px] tracking-widest italic">Inventory bag is currently empty</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        lines.map((line, idx) => {
                                            const part = parts?.find(p => p.id === line.partMasterId);
                                            return (
                                                <tr key={idx} className="hover:bg-slate-50/80 transition-colors group">
                                                    <td className="px-6 py-6 border-b border-slate-50">
                                                        <p className="font-black text-slate-900 tracking-tight text-sm uppercase">{part?.partName}</p>
                                                        <p className="text-[10px] font-black text-primary-500 mt-1 uppercase tracking-widest">{part?.partNumber}</p>
                                                    </td>
                                                    <td className="px-6 py-6 text-right font-black text-slate-700 tabular-nums text-sm border-b border-slate-50">₹{line.unitPrice.toLocaleString()}</td>
                                                    <td className="px-6 py-6 text-right font-black text-slate-700 tabular-nums text-sm border-b border-slate-50">
                                                        <span className="bg-slate-100 px-3 py-1 rounded-lg">{line.quantity}</span>
                                                    </td>
                                                    <td className="px-6 py-6 text-right font-black text-slate-900 tabular-nums text-sm border-b border-slate-50">₹{(line.quantity * line.unitPrice).toLocaleString()}</td>
                                                    <td className="px-6 py-6 text-center border-b border-slate-50">
                                                        <button
                                                            onClick={() => handleRemoveLine(idx)}
                                                            className="p-2 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                                {lines.length > 0 && (
                                    <tfoot>
                                        <tr className="bg-slate-900 text-white">
                                            <td colSpan={3} className="px-8 py-6 text-right text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Grand Total Valuation</td>
                                            <td className="px-8 py-6 text-right text-2xl font-black tabular-nums font-mono text-emerald-400">₹{calculateTotal().toLocaleString()}</td>
                                            <td></td>
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    </div>
                </div>
            </form>
        </div >
    );
};

export default NewInvoicePage;
