import React, { useState, useMemo } from 'react';
import { X, FileText, Plus, Trash2, Building2, Loader2, AlertCircle } from 'lucide-react';
import { useCreateInvoiceMutation, useGetCustomersQuery, useFinalizeInvoiceMutation } from '../../../store/api/salesAndServiceApiSlice';
import { useGetPartCatalogQuery, useGetBranchStockQuery } from '../../../store/api/inventoryApiSlice';
import { useGetBranchesQuery } from '../../../store/api/organizationApiSlice';

interface NewInvoiceModalProps {
    isOpen: boolean;
    onClose: () => void;
}

interface InvoiceLineItem {
    partMasterId: number;
    quantity: number;
    unitPrice: number;
}

const NewInvoiceModal: React.FC<NewInvoiceModalProps> = ({ isOpen, onClose }) => {
    const [createInvoice, { isLoading: isCreating }] = useCreateInvoiceMutation();
    const [finalizeInvoice, { isLoading: isFinalizing }] = useFinalizeInvoiceMutation();
    const { data: customers } = useGetCustomersQuery();
    const { data: parts } = useGetPartCatalogQuery();
    const { data: branches } = useGetBranchesQuery();

    const [customerId, setCustomerId] = useState<number | ''>('');
    const [branchId, setBranchId] = useState<number | ''>('');
    const [lines, setLines] = useState<InvoiceLineItem[]>([]);

    // Fetch stock for the selected branch
    const { data: branchStock, isLoading: isStockLoading } = useGetBranchStockQuery(Number(branchId), {
        skip: !branchId
    });

    // Temporary state for adding a new line
    const [selectedPartId, setSelectedPartId] = useState<number | ''>('');
    const [quantity, setQuantity] = useState<number>(1);
    const [error, setError] = useState<string | null>(null);

    const isLoading = isCreating || isFinalizing;

    // Helper to find available stock for a selected part
    const availableStock = useMemo(() => {
        if (!selectedPartId || !branchStock) return 0;
        const stockItem = branchStock.find((s: any) =>
            (s.partMasterId ?? s.PartMasterId) === Number(selectedPartId)
        );
        return stockItem ? (stockItem.availableQuantity ?? stockItem.AvailableQuantity ?? 0) : 0;
    }, [selectedPartId, branchStock]);

    if (!isOpen) return null;

    const handleAddLine = () => {
        setError(null);
        if (!selectedPartId || quantity <= 0) return;

        const part = parts?.find(p => p.id === Number(selectedPartId));
        if (!part) return;

        // Check if quantity exceeds available stock
        if (quantity > availableStock) {
            setError(`Insufficient stock. Only ${availableStock} available.`);
            return;
        }

        // Check if already in lines and total exceeds available stock
        const existingLine = lines.find(l => l.partMasterId === Number(selectedPartId));
        const totalRequested = (existingLine ? existingLine.quantity : 0) + quantity;

        if (totalRequested > availableStock) {
            setError(`Total requested (${totalRequested}) exceeds available stock (${availableStock}).`);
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
        setError(null);
        if (!customerId || !branchId || lines.length === 0) return;

        try {
            const invoiceData = {
                customerId: Number(customerId),
                branchId: Number(branchId),
                invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
                invoiceDate: new Date().toISOString(),
                totalAmount: calculateTotal(),
                lineItems: lines.map(l => ({
                    partMasterId: l.partMasterId,
                    quantity: l.quantity,
                    unitPrice: l.unitPrice,
                    totalLineAmount: l.quantity * l.unitPrice
                }))
            };

            const result = await createInvoice(invoiceData).unwrap();

            // Immediately finalize to reduce stock
            if (result && result.id) {
                await finalizeInvoice(result.id).unwrap();
            }

            onClose();
            // Reset form
            setCustomerId('');
            setBranchId('');
            setLines([]);
            setError(null);
        } catch (err: any) {
            console.error('Failed to create/finalize invoice:', err);
            setError(err.data?.message || 'Transaction failed. Please check stock availability.');
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
            <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh]">
                <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Generate Sales Invoice</h2>
                        <p className="text-slate-800 font-bold text-xs uppercase tracking-widest mt-1">Retail Transaction / Inter-Branch Stock Checkout</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-xl transition-colors">
                        <X className="w-5 h-5 text-slate-800" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8">
                    <form id="invoice-form" onSubmit={handleSubmit} className="space-y-8">
                        {/* Header Info */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-1">
                                <label className="text-[11px] font-black text-slate-700 uppercase tracking-widest ml-1">Fulfillment Branch</label>
                                <div className="relative">
                                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                                    <select
                                        value={branchId}
                                        onChange={(e) => {
                                            setBranchId(Number(e.target.value));
                                            setLines([]); // Clear lines if branch changes to re-validate stock
                                        }}
                                        className="w-full pl-11 pr-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-primary-500 transition-all appearance-none"
                                        required
                                    >
                                        <option value="">Select Branch...</option>
                                        {branches?.map((b: any) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[11px] font-black text-slate-700 uppercase tracking-widest ml-1">Customer</label>
                                <select
                                    value={customerId}
                                    onChange={(e) => setCustomerId(Number(e.target.value))}
                                    className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-primary-500 transition-all appearance-none"
                                    required
                                >
                                    <option value="">--- SELECT CUSTOMER ---</option>
                                    {customers?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[11px] font-black text-slate-700 uppercase tracking-widest ml-1">Transaction Date</label>
                                <input
                                    type="date"
                                    className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl outline-none font-bold focus:border-primary-500 transition-all"
                                    defaultValue={new Date().toISOString().split('T')[0]}
                                    readOnly
                                />
                            </div>
                        </div>

                        {/* Error Alert */}
                        {error && (
                            <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-600 animate-in shake duration-300">
                                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                <p className="text-xs font-black uppercase tracking-widest">{error}</p>
                            </div>
                        )}

                        {/* Line Items Builder */}
                        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                            <div className="flex items-center justify-between mb-4">
                                <label className="text-[11px] font-black text-slate-700 uppercase tracking-widest block">Stock Selection</label>
                                {selectedPartId && (
                                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${availableStock > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                                        Available in Branch: {isStockLoading ? '...' : availableStock}
                                    </span>
                                )}
                            </div>
                            <div className="flex gap-4 items-end mb-4">
                                <div className="flex-1 space-y-1">
                                    <label className="text-[10px] font-bold text-slate-700 uppercase ml-1">Master Part</label>
                                    <select
                                        value={selectedPartId}
                                        onChange={(e) => {
                                            setSelectedPartId(Number(e.target.value));
                                            setError(null);
                                        }}
                                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-primary-500"
                                        disabled={!branchId}
                                    >
                                        <option value="">{branchId ? 'Select Part from Catalog...' : 'Select branch first...'}</option>
                                        {parts?.map((p: any) => (
                                            <option key={p.id} value={p.id}>{p.partName} - ₹{p.sellingPrice} (Ref: {p.partNumber})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="w-24 space-y-1">
                                    <label className="text-[10px] font-bold text-slate-700 uppercase ml-1">Qty</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={quantity}
                                        onChange={(e) => {
                                            setQuantity(Number(e.target.value));
                                            setError(null);
                                        }}
                                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-primary-500"
                                        disabled={!selectedPartId}
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={handleAddLine}
                                    className="h-[46px] px-6 bg-primary-500 text-white rounded-xl font-black text-sm hover:bg-primary-600 transition-all shadow-lg shadow-primary-500/20 active:scale-95 disabled:opacity-50"
                                    disabled={!selectedPartId || quantity <= 0}
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Items Table */}
                            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#020617] text-white text-[10px] uppercase font-black tracking-widest">
                                        <tr>
                                            <th className="px-6 py-4">Part Specification</th>
                                            <th className="px-6 py-4 text-right">Unit Price</th>
                                            <th className="px-6 py-4 text-right">Quantity</th>
                                            <th className="px-6 py-4 text-right">Subtotal</th>
                                            <th className="px-6 py-4 w-10"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {lines.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-6 py-12 text-center text-slate-700 text-xs font-bold uppercase tracking-widest italic">No parts added to transaction bag.</td>
                                            </tr>
                                        ) : (
                                            lines.map((line, idx) => {
                                                const part = parts?.find(p => p.id === line.partMasterId);
                                                return (
                                                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                                        <td className="px-6 py-4">
                                                            <p className="font-black text-slate-900 tracking-tight">{part?.partName || 'Unknown Part'}</p>
                                                            <p className="text-[10px] font-bold text-primary-500 uppercase">{part?.partNumber}</p>
                                                        </td>
                                                        <td className="px-6 py-4 text-right font-black text-slate-700 tabular-nums">₹{line.unitPrice.toFixed(2)}</td>
                                                        <td className="px-6 py-4 text-right font-black text-slate-700 tabular-nums">{line.quantity}</td>
                                                        <td className="px-6 py-4 text-right font-black text-slate-950 tabular-nums">₹{(line.quantity * line.unitPrice).toFixed(2)}</td>
                                                        <td className="px-6 py-4 text-center">
                                                            <button
                                                                onClick={() => handleRemoveLine(idx)}
                                                                className="p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all"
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
                                        <tfoot className="bg-slate-50 border-t-2 border-slate-100">
                                            <tr>
                                                <td colSpan={3} className="px-6 py-4 text-right text-slate-700 font-black uppercase text-[10px] tracking-widest">Total Valuation</td>
                                                <td className="px-6 py-4 text-right text-emerald-600 text-xl font-black tabular-nums">₹{calculateTotal().toFixed(2)}</td>
                                                <td></td>
                                            </tr>
                                        </tfoot>
                                    )}
                                </table>
                            </div>
                        </div>
                    </form>
                </div>

                <div className="p-8 border-t border-slate-100 bg-slate-50/50 shrink-0">
                    <button
                        type="submit"
                        form="invoice-form"
                        disabled={isLoading || lines.length === 0 || !customerId || !branchId}
                        className="w-full h-16 bg-slate-900 text-white rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-primary-500 transition-all shadow-xl shadow-slate-900/20 disabled:opacity-50 disabled:cursor-not-allowed group"
                    >
                        {isLoading ? (
                            <div className="flex items-center gap-3">
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>Finalizing Protocol...</span>
                            </div>
                        ) : (
                            <>
                                <FileText className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                Confirmed & Finalize Checkout
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NewInvoiceModal;
