import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowLeft, ClipboardCheck, Loader2, AlertTriangle } from 'lucide-react';
import type { RootState } from '../../store';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import { useGetBranchStockQuery } from '../../store/api/inventoryApiSlice';
import { useCreateAuditMutation } from '../../store/api/branchAuditApiSlice';

interface AuditItem {
    assetMasterId: number;
    assetName: string;
    assetNumber: string;
    systemQuantity: number;
    actualQuantity: number;
    condition: string;
    remarks: string;
}

const CreateBranchAudit = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { user } = useSelector((state: RootState) => state.auth);
    const branchId = user?.branchId ?? 0;

    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const { data: stock, isLoading: stockLoading } = useGetBranchStockQuery(branchId, { skip: !branchId });
    const [createAudit, { isLoading: isCreating }] = useCreateAuditMutation();

    const [notes, setNotes] = useState('');
    const [items, setItems] = useState<AuditItem[]>([]);
    const [initialized, setInitialized] = useState(false);

    // Initialize items from stock data
    useMemo(() => {
        if (stock && !initialized) {
            setItems(
                stock.map((s: any) => ({
                    assetMasterId: s.assetMasterId || s.id,
                    assetName: s.assetName || s.assetMaster?.assetName || 'Unknown',
                    assetNumber: s.assetNumber || s.assetMaster?.assetNumber || '',
                    systemQuantity: (s.availableQuantity || 0) + (s.reservedQuantity || 0) + (s.transferredQuantity || 0),
                    actualQuantity: (s.availableQuantity || 0) + (s.reservedQuantity || 0) + (s.transferredQuantity || 0),
                    condition: 'Good',
                    remarks: '',
                }))
            );
            setInitialized(true);
        }
    }, [stock, initialized]);

    const updateItem = (index: number, field: keyof AuditItem, value: any) => {
        setItems(prev => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            return updated;
        });
    };

    const hasDiscrepancies = items.some(i => i.systemQuantity !== i.actualQuantity);

    const handleCreate = async () => {
        try {
            await createAudit({
                month,
                year,
                notes,
                items: items.map(i => ({
                    assetMasterId: i.assetMasterId,
                    systemQuantity: i.systemQuantity,
                    actualQuantity: i.actualQuantity,
                    condition: i.condition,
                    remarks: i.remarks,
                })),
            }).unwrap();
            addToast('Audit created successfully', 'success');
            navigate('/branch/audits');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to create audit', 'error');
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div>
                <button
                    onClick={() => navigate('/branch/audits')}
                    className="flex items-center gap-2 text-slate-800 hover:text-primary-500 transition-colors font-bold text-xs uppercase tracking-widest mb-4"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Audits
                </button>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Create Monthly Audit</h1>
                <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-primary-500" />
                    {user?.branchName || 'My Branch'} — {String(month).padStart(2, '0')} / {year}
                </p>
            </div>

            {/* Notes */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Notes (Optional)</label>
                <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    placeholder="Any general observations about this audit..."
                    className="ent-input w-full resize-none"
                />
            </div>

            {/* Discrepancy Warning */}
            {hasDiscrepancies && (
                <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4">
                    <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                    <p className="text-[11px] font-bold text-amber-700">
                        Some items have discrepancies between system and actual quantities. Please verify before submitting.
                    </p>
                </div>
            )}

            {/* Items Table - Desktop */}
            {stockLoading ? (
                <div className="text-center py-16"><Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" /></div>
            ) : items.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 border border-dashed border-slate-200 text-center">
                    <ClipboardCheck className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">No stock items in this branch</p>
                </div>
            ) : (
                <>
                    {/* Desktop */}
                    <div className="hidden lg:block ent-table-container overflow-x-auto border border-slate-200/60 shadow-2xl shadow-slate-200/50 bg-white">
                        <table className="ent-table">
                            <thead>
                                <tr>
                                    <th className="px-4 md:px-6 py-5">Asset</th>
                                    <th>System Qty</th>
                                    <th>Actual Qty</th>
                                    <th>Condition</th>
                                    <th>Remarks</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item, idx) => {
                                    const mismatch = item.systemQuantity !== item.actualQuantity;
                                    return (
                                        <tr key={item.assetMasterId} className={cn('transition-colors', mismatch ? 'bg-red-50/60' : 'hover:bg-slate-50/50')}>
                                            <td className="px-4 md:px-6 py-4">
                                                <p className="text-[13px] font-black text-slate-900">{item.assetName}</p>
                                                <p className="text-[11px] font-mono text-primary-600 font-bold">{item.assetNumber}</p>
                                            </td>
                                            <td>
                                                <span className="text-[13px] font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg">{item.systemQuantity}</span>
                                            </td>
                                            <td>
                                                <input
                                                    type="number"
                                                    min={0}
                                                    value={item.actualQuantity}
                                                    onChange={(e) => updateItem(idx, 'actualQuantity', parseInt(e.target.value) || 0)}
                                                    className={cn('ent-input w-20 text-center text-[13px] font-bold', mismatch && 'border-red-300 bg-red-50 text-red-700')}
                                                />
                                            </td>
                                            <td>
                                                <select
                                                    value={item.condition}
                                                    onChange={(e) => updateItem(idx, 'condition', e.target.value)}
                                                    className="ent-input text-[12px] font-bold"
                                                >
                                                    <option value="Good">Good</option>
                                                    <option value="Damaged">Damaged</option>
                                                    <option value="Missing">Missing</option>
                                                </select>
                                            </td>
                                            <td>
                                                <input
                                                    type="text"
                                                    value={item.remarks}
                                                    onChange={(e) => updateItem(idx, 'remarks', e.target.value)}
                                                    placeholder="Optional"
                                                    className="ent-input w-full text-[12px]"
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="lg:hidden space-y-3">
                        {items.map((item, idx) => {
                            const mismatch = item.systemQuantity !== item.actualQuantity;
                            return (
                                <div key={item.assetMasterId} className={cn('bg-white rounded-2xl border p-5 space-y-4', mismatch ? 'border-red-200 bg-red-50/30' : 'border-slate-100')}>
                                    <div>
                                        <p className="text-[13px] font-black text-slate-900">{item.assetName}</p>
                                        <p className="text-[11px] font-mono text-primary-600 font-bold">{item.assetNumber}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">System Qty</label>
                                            <span className="text-[13px] font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg inline-block">{item.systemQuantity}</span>
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Actual Qty</label>
                                            <input
                                                type="number"
                                                min={0}
                                                value={item.actualQuantity}
                                                onChange={(e) => updateItem(idx, 'actualQuantity', parseInt(e.target.value) || 0)}
                                                className={cn('ent-input w-20 text-center text-[13px] font-bold', mismatch && 'border-red-300 bg-red-50 text-red-700')}
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Condition</label>
                                            <select
                                                value={item.condition}
                                                onChange={(e) => updateItem(idx, 'condition', e.target.value)}
                                                className="ent-input text-[12px] font-bold w-full"
                                            >
                                                <option value="Good">Good</option>
                                                <option value="Damaged">Damaged</option>
                                                <option value="Missing">Missing</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Remarks</label>
                                            <input
                                                type="text"
                                                value={item.remarks}
                                                onChange={(e) => updateItem(idx, 'remarks', e.target.value)}
                                                placeholder="Optional"
                                                className="ent-input w-full text-[12px]"
                                            />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            {/* Submit */}
            {items.length > 0 && (
                <div className="flex justify-end">
                    <button
                        onClick={handleCreate}
                        disabled={isCreating}
                        className="flex items-center gap-2 px-8 h-12 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-xl shadow-slate-900/10 disabled:opacity-50"
                    >
                        {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <ClipboardCheck className="w-4 h-4" />}
                        Create Audit
                    </button>
                </div>
            )}
        </div>
    );
};

export default CreateBranchAudit;
