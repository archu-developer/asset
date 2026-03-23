import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Truck, Search, Plus, ArrowRight, Loader2, CheckCircle,
    Clock, Package, ArrowUpRight, Camera
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { getImageUrl } from '../../utils/imageUrl';
import { useToast } from '../../context/ToastContext';
import {
    useGetAllTransfersQuery,
    useDispatchTransferMutation,
} from '../../store/api/transferApiSlice';

const statusColors: Record<string, string> = {
    REQUESTED: 'bg-blue-50 text-blue-600 border-blue-100',
    APPROVED: 'bg-amber-50 text-amber-600 border-amber-100',
    DISPATCHED: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    RECEIVED: 'bg-emerald-50 text-emerald-600 border-emerald-100',
};

const TransferDashboard = () => {
    const navigate = useNavigate();
    const { data: transfers, isLoading } = useGetAllTransfersQuery();
    const [dispatchTransfer, { isLoading: isDispatching }] = useDispatchTransferMutation();
    const { addToast } = useToast();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [expandedId, setExpandedId] = useState<number | null>(null);

    const toggleRow = (id: number) => setExpandedId(prev => prev === id ? null : id);

    const handleDispatch = async (id: number, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await dispatchTransfer(id).unwrap();
            addToast('Transfer dispatched', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Dispatch failed', 'error');
        }
    };

    const filteredTransfers = transfers?.filter((t: any) => {
        const matchSearch = t.assetName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.assetNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.sourceBranchName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.targetBranchName?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchStatus = statusFilter === 'ALL' || t.status === statusFilter;
        return matchSearch && matchStatus;
    });

    const stats = [
        { label: 'Total', value: transfers?.length || 0, color: 'bg-slate-100 text-slate-700' },
        { label: 'Dispatched', value: transfers?.filter((t: any) => t.status === 'DISPATCHED').length || 0, color: 'bg-indigo-50 text-indigo-600' },
        { label: 'Received', value: transfers?.filter((t: any) => t.status === 'RECEIVED').length || 0, color: 'bg-emerald-50 text-emerald-600' },
        { label: 'Pending', value: transfers?.filter((t: any) => t.status === 'APPROVED' || t.status === 'REQUESTED').length || 0, color: 'bg-amber-50 text-amber-600' },
    ];

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Transfer Dashboard</h1>
                    <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Truck className="w-4 h-4 text-primary-500" />
                        All Asset movements across branches
                    </p>
                </div>
                <button onClick={() => navigate('/admin/transfers/create')} className="flex items-center gap-2 px-6 h-11 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-xl shadow-slate-900/10">
                    <Plus className="w-4 h-4" /> New Transfer
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {stats.map((s) => (
                    <div key={s.label} className="ent-card p-4 bg-white flex items-center gap-3">
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", s.color)}>
                            <Package className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-slate-700 uppercase tracking-widest">{s.label}</p>
                            <p className="text-xl font-black text-slate-950">{s.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Search + Filter */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[250px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                    <input type="text" placeholder="Search by asset, branch name..." className="ent-input pl-11 h-12 bg-white border-transparent focus:border-primary-500 shadow-sm w-full" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="ent-input h-12 w-44">
                    <option value="ALL">All Statuses</option>
                    <option value="APPROVED">Approved</option>
                    <option value="DISPATCHED">Dispatched</option>
                    <option value="RECEIVED">Received</option>
                </select>
            </div>

            {/* Transfers Table */}
            <div className="ent-table-container overflow-hidden border border-slate-200/60 shadow-2xl shadow-slate-200/50 bg-white">
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="px-8 py-5">Asset</th>
                            <th>Route</th>
                            <th>Qty</th>
                            <th>Type</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th className="text-right px-8">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan={7} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" /></td></tr>
                        ) : filteredTransfers?.length === 0 ? (
                            <tr><td colSpan={7} className="text-center py-12 text-slate-500 font-bold text-sm">No transfers found</td></tr>
                        ) : (
                            filteredTransfers?.map((t: any) => (
                                <>
                                    <tr key={t.id} onClick={() => toggleRow(t.id)} className={cn("hover:bg-slate-50/50 transition-colors cursor-pointer", expandedId === t.id && 'bg-primary-50/40')}>
                                        <td className="px-8 py-4">
                                            <p className="text-sm font-black text-slate-900">{t.assetName}</p>
                                            <p className="text-[10px] font-bold text-slate-500 font-mono">{t.assetNumber}</p>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                                <span>{t.sourceBranchName}</span>
                                                <ArrowRight className="w-3 h-3 text-primary-500" />
                                                <span>{t.targetBranchName}</span>
                                            </div>
                                        </td>
                                        <td><span className="text-sm font-black text-slate-900">{t.quantity}</span></td>
                                        <td>
                                            <span className={cn("text-[9px] font-black uppercase px-2 py-0.5 rounded border",
                                                t.transferType === 'ADMIN_ALLOCATION' ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-teal-50 text-teal-600 border-teal-100'
                                            )}>
                                                {t.transferType === 'ADMIN_ALLOCATION' ? 'Push' : 'Pull'}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={cn("text-[10px] font-black uppercase px-2.5 py-1 rounded-full border", statusColors[t.status] || 'bg-slate-50 text-slate-600')}>
                                                {t.status === 'DISPATCHED' && <Clock className="w-3 h-3 inline mr-1" />}
                                                {t.status === 'RECEIVED' && <CheckCircle className="w-3 h-3 inline mr-1" />}
                                                {t.status}
                                            </span>
                                        </td>
                                        <td>
                                            <span className="text-[10px] font-bold text-slate-500">{t.dispatchDate ? new Date(t.dispatchDate).toLocaleDateString() : '—'}</span>
                                        </td>
                                        <td>
                                            {(t.images?.length > 0) ? (
                                                <span className="flex items-center gap-1 text-[10px] font-black text-primary-600">
                                                    <Camera className="w-3 h-3" /> {t.images.length}
                                                </span>
                                            ) : (
                                                <span className="text-[10px] text-slate-300 font-bold">—</span>
                                            )}
                                        </td>
                                        <td className="text-right px-8">
                                            {t.status === 'APPROVED' && (
                                                <button onClick={(e) => { e.stopPropagation(); handleDispatch(t.id, e); }} disabled={isDispatching} className="flex items-center gap-1 px-3 h-8 bg-indigo-600 text-white text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-indigo-700 transition-colors ml-auto">
                                                    <ArrowUpRight className="w-3 h-3" /> Dispatch
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                    {/* Expanded image row */}
                                    {expandedId === t.id && t.images?.length > 0 && (
                                        <tr className="bg-primary-50/30">
                                            <td colSpan={8} className="px-8 py-4">
                                                <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest mb-3 flex items-center gap-2">
                                                    <Camera className="w-3.5 h-3.5 text-primary-500" /> Condition Photos at Time of Transfer
                                                </p>
                                                <div className="flex gap-3 flex-wrap">
                                                    {t.images.map((img: any, idx: number) => (
                                                        <a key={img.id} href={getImageUrl(img.imageUrl)} target="_blank" rel="noreferrer" className="block w-28 h-20 rounded-xl overflow-hidden border-2 border-slate-200 hover:border-primary-400 transition-all shadow-sm group">
                                                            <img
                                                                src={getImageUrl(img.imageUrl)}
                                                                alt={`Condition photo ${idx + 1}`}
                                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                                            />
                                                        </a>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TransferDashboard;
