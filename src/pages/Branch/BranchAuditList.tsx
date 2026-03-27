import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardCheck, Plus, Search, Eye, Send, Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import { useGetMyAuditsQuery, useSubmitAuditMutation } from '../../store/api/branchAuditApiSlice';

const statusColors: Record<string, string> = {
    DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
    SUBMITTED: 'bg-blue-50 text-blue-600 border-blue-100',
    APPROVED: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    REJECTED: 'bg-red-50 text-red-600 border-red-100',
};

const BranchAuditList = () => {
    const navigate = useNavigate();
    const { data: audits, isLoading } = useGetMyAuditsQuery();
    const [submitAudit, { isLoading: isSubmitting }] = useSubmitAuditMutation();
    const { addToast } = useToast();
    const [searchTerm, setSearchTerm] = useState('');

    const filteredAudits = audits?.filter((a: any) => {
        const monthYear = `${a.month}/${a.year}`;
        const status = a.status || '';
        return monthYear.includes(searchTerm) || status.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const handleSubmit = async (id: number, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await submitAudit(id).unwrap();
            addToast('Audit submitted for review', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Submit failed', 'error');
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Monthly Audits</h1>
                    <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <ClipboardCheck className="w-4 h-4 text-primary-500" />
                        Track and submit your monthly branch asset audits
                    </p>
                </div>
                <button
                    onClick={() => navigate('/branch/audits/create')}
                    className="flex items-center gap-2 px-6 h-11 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-xl shadow-slate-900/10"
                >
                    <Plus className="w-4 h-4" /> New Audit
                </button>
            </div>

            {/* Search */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60">
                <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                    <input
                        type="text"
                        placeholder="Search by month/year or status..."
                        className="ent-input pl-11 h-12 bg-white border-transparent focus:border-primary-500 shadow-sm w-full"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block ent-table-container overflow-x-auto border border-slate-200/60 shadow-2xl shadow-slate-200/50 bg-white">
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="px-4 md:px-8 py-5">Month / Year</th>
                            <th>Status</th>
                            <th>Items</th>
                            <th>Discrepancies</th>
                            <th>Date</th>
                            <th className="text-right px-4 md:px-8">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan={6} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" /></td></tr>
                        ) : filteredAudits?.length === 0 ? (
                            <tr><td colSpan={6} className="text-center py-12 text-slate-500 font-bold text-sm">No audits found</td></tr>
                        ) : (
                            filteredAudits?.map((a: any) => {
                                const discrepancies = a.items?.filter((i: any) => i.systemQuantity !== i.actualQuantity)?.length || a.discrepancyCount || 0;
                                return (
                                    <tr key={a.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => navigate(`/branch/audits/${a.id}`)}>
                                        <td className="px-4 md:px-8 py-4">
                                            <span className="text-[13px] font-black text-slate-900">{String(a.month).padStart(2, '0')} / {a.year}</span>
                                        </td>
                                        <td>
                                            <span className={cn('text-[9px] font-black px-2.5 py-1 rounded-full border uppercase tracking-widest', statusColors[a.status] || statusColors.DRAFT)}>
                                                {a.status}
                                            </span>
                                        </td>
                                        <td className="text-[13px] font-bold text-slate-700">{a.items?.length || a.itemCount || 0}</td>
                                        <td>
                                            <span className={cn('text-[13px] font-bold', discrepancies > 0 ? 'text-red-600' : 'text-slate-700')}>
                                                {discrepancies}
                                            </span>
                                        </td>
                                        <td className="text-[12px] font-bold text-slate-500">{new Date(a.createdAt).toLocaleDateString()}</td>
                                        <td className="text-right px-4 md:px-8">
                                            <div className="flex items-center gap-2 justify-end">
                                                {a.status === 'DRAFT' && (
                                                    <button
                                                        onClick={(e) => handleSubmit(a.id, e)}
                                                        disabled={isSubmitting}
                                                        className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest bg-blue-50 text-blue-600 border border-blue-100 rounded-lg hover:bg-blue-100 transition-all"
                                                    >
                                                        <Send className="w-3 h-3" /> Submit
                                                    </button>
                                                )}
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); navigate(`/branch/audits/${a.id}`); }}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest bg-slate-50 text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-100 transition-all"
                                                >
                                                    <Eye className="w-3 h-3" /> View
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
                {isLoading ? (
                    <div className="text-center py-16"><Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" /></div>
                ) : filteredAudits?.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 border border-dashed border-slate-200 text-center">
                        <ClipboardCheck className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                        <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">No audits found</p>
                    </div>
                ) : (
                    filteredAudits?.map((a: any) => {
                        const discrepancies = a.items?.filter((i: any) => i.systemQuantity !== i.actualQuantity)?.length || a.discrepancyCount || 0;
                        return (
                            <div
                                key={a.id}
                                onClick={() => navigate(`/branch/audits/${a.id}`)}
                                className="bg-white rounded-2xl border border-slate-100 p-5 cursor-pointer hover:border-primary-200 hover:shadow-md transition-all"
                            >
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-[13px] font-black text-slate-900">{String(a.month).padStart(2, '0')} / {a.year}</span>
                                    <span className={cn('text-[9px] font-black px-2.5 py-1 rounded-full border uppercase tracking-widest', statusColors[a.status] || statusColors.DRAFT)}>
                                        {a.status}
                                    </span>
                                </div>
                                <div className="flex items-center gap-4 text-[11px] font-bold text-slate-500 mb-3">
                                    <span>Items: {a.items?.length || a.itemCount || 0}</span>
                                    <span className={discrepancies > 0 ? 'text-red-600' : ''}>Discrepancies: {discrepancies}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-bold text-slate-400">{new Date(a.createdAt).toLocaleDateString()}</span>
                                    <div className="flex items-center gap-2">
                                        {a.status === 'DRAFT' && (
                                            <button
                                                onClick={(e) => handleSubmit(a.id, e)}
                                                disabled={isSubmitting}
                                                className="flex items-center gap-1 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest bg-blue-50 text-blue-600 border border-blue-100 rounded-lg"
                                            >
                                                <Send className="w-3 h-3" /> Submit
                                            </button>
                                        )}
                                        <button
                                            onClick={(e) => { e.stopPropagation(); navigate(`/branch/audits/${a.id}`); }}
                                            className="flex items-center gap-1 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest bg-slate-50 text-slate-600 border border-slate-200 rounded-lg"
                                        >
                                            <Eye className="w-3 h-3" /> View
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default BranchAuditList;
