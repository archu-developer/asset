import { useState } from 'react';
import { Truck, Search, CheckCircle, Clock, Loader2, ArrowRight, Package } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import {
    useGetMyBranchTransfersQuery,
    useAcknowledgeTransferMutation,
} from '../../store/api/transferApiSlice';

const statusColors: Record<string, string> = {
    APPROVED: 'bg-amber-50 text-amber-600 border-amber-100',
    DISPATCHED: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    RECEIVED: 'bg-emerald-50 text-emerald-600 border-emerald-100',
};

const BranchTransfers = () => {
    const { data: transfers, isLoading } = useGetMyBranchTransfersQuery();
    const [acknowledgeTransfer, { isLoading: isAcknowledging }] = useAcknowledgeTransferMutation();
    const { addToast } = useToast();
    const [searchTerm, setSearchTerm] = useState('');

    const handleAcknowledge = async (id: number, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await acknowledgeTransfer(id).unwrap();
            addToast('Transfer acknowledged — stock updated', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Acknowledge failed', 'error');
        }
    };

    const filteredTransfers = transfers?.filter((t: any) =>
        t.assetName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.assetNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.sourceBranchName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const pendingCount = transfers?.filter((t: any) => t.status === 'DISPATCHED').length || 0;

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Incoming Transfers</h1>
                <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-primary-500" />
                    Stock transfers arriving at your branch
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="ent-card p-5 bg-white flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center"><Package className="w-6 h-6 text-indigo-600" /></div>
                    <div>
                        <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Total</p>
                        <p className="text-2xl font-black text-slate-950">{transfers?.length || 0}</p>
                    </div>
                </div>
                <div className="ent-card p-5 bg-white flex items-center gap-4">
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", pendingCount > 0 ? "bg-amber-50" : "bg-slate-50")}>
                        <Clock className={cn("w-6 h-6", pendingCount > 0 ? "text-amber-600" : "text-slate-400")} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Awaiting Receipt</p>
                        <p className="text-2xl font-black text-slate-950">{pendingCount}</p>
                    </div>
                </div>
                <div className="ent-card p-5 bg-white flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center"><CheckCircle className="w-6 h-6 text-emerald-600" /></div>
                    <div>
                        <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Received</p>
                        <p className="text-2xl font-black text-slate-950">{transfers?.filter((t: any) => t.status === 'RECEIVED').length || 0}</p>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60">
                <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                    <input type="text" placeholder="Search transfers..." className="ent-input pl-11 h-12 bg-white border-transparent focus:border-primary-500 shadow-sm w-full" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
            </div>

            {/* Table */}
            <div className="ent-table-container overflow-hidden border border-slate-200/60 shadow-2xl shadow-slate-200/50 bg-white">
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="px-8 py-5">Asset</th>
                            <th>From</th>
                            <th>Qty</th>
                            <th>Status</th>
                            <th>Dispatch Date</th>
                            <th className="text-right px-8">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan={6} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" /></td></tr>
                        ) : filteredTransfers?.length === 0 ? (
                            <tr><td colSpan={6} className="text-center py-12 text-slate-500 font-bold text-sm">No incoming transfers</td></tr>
                        ) : (
                            filteredTransfers?.map((t: any) => (
                                <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-8 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center"><Package className="w-4 h-4 text-primary-500" /></div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900">{t.assetName}</p>
                                                <p className="text-[10px] font-bold text-slate-500 font-mono">{t.assetNumber}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-1 text-xs font-bold text-slate-700">
                                            {t.sourceBranchName} <ArrowRight className="w-3 h-3 text-primary-400" />
                                        </div>
                                    </td>
                                    <td><span className="text-sm font-black text-slate-900">{t.quantity}</span></td>
                                    <td>
                                        <span className={cn("text-[10px] font-black uppercase px-2.5 py-1 rounded-full border", statusColors[t.status] || 'bg-slate-50 text-slate-600')}>
                                            {t.status}
                                        </span>
                                    </td>
                                    <td><span className="text-[10px] font-bold text-slate-500">{t.dispatchDate ? new Date(t.dispatchDate).toLocaleDateString() : '—'}</span></td>
                                    <td className="text-right px-8">
                                        {t.status === 'DISPATCHED' && (
                                            <button onClick={(e) => handleAcknowledge(t.id, e)} disabled={isAcknowledging} className="flex items-center gap-1 px-3 h-8 bg-emerald-600 text-white text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-emerald-700 transition-colors ml-auto">
                                                <CheckCircle className="w-3 h-3" /> Acknowledge
                                            </button>
                                        )}
                                        {t.status === 'RECEIVED' && (
                                            <span className="text-[10px] font-bold text-emerald-600">
                                                {t.receivedDate ? new Date(t.receivedDate).toLocaleDateString() : 'Received'}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default BranchTransfers;
