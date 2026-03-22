import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, ClipboardCheck, Eye, Pencil, Trash2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useGetAuditRecordsQuery, useDeleteAuditRecordMutation } from '../../store/api/auditApiSlice';
import { useToast } from '../../context/ToastContext';

const conditionConfig: Record<string, string> = {
    Good: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Fair: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    Poor: 'bg-orange-100 text-orange-700 border-orange-200',
    Damaged: 'bg-red-100 text-red-700 border-red-200',
    Missing: 'bg-slate-100 text-slate-700 border-slate-200',
};

const AuditList = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [search, setSearch] = useState('');
    const [conditionFilter, setConditionFilter] = useState('');
    const [deleteAudit] = useDeleteAuditRecordMutation();
    const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; name: string } | null>(null);

    const handleDelete = async () => {
        if (!deleteConfirm) return;
        try {
            await deleteAudit(deleteConfirm.id).unwrap();
            addToast('Audit record deleted', 'success');
        } catch {
            addToast('Failed to delete audit record', 'error');
        }
        setDeleteConfirm(null);
    };

    const { data: auditRecords, isLoading } = useGetAuditRecordsQuery(
        conditionFilter ? { conditionStatus: conditionFilter } : undefined
    );

    const filtered = auditRecords?.filter((a: any) =>
        a.assetCode?.toLowerCase().includes(search.toLowerCase()) ||
        a.assetName?.toLowerCase().includes(search.toLowerCase()) ||
        a.verifiedBy?.toLowerCase().includes(search.toLowerCase())
    ) || [];

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Asset Audit</h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                        <ClipboardCheck className="w-3.5 h-3.5 text-primary-500" />
                        {filtered.length} audit record{filtered.length !== 1 ? 's' : ''}
                    </p>
                </div>
                <button
                    onClick={() => navigate('/audit/create')}
                    className="flex items-center gap-2 px-5 h-10 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-lg shadow-slate-900/10"
                >
                    <Plus className="w-4 h-4" /> Add Audit
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by asset code, name, verified by..."
                        className="ent-input pl-10 w-full"
                    />
                </div>
                <select value={conditionFilter} onChange={e => setConditionFilter(e.target.value)} className="ent-input w-full sm:w-44">
                    <option value="">All Conditions</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                    <option value="Poor">Poor</option>
                    <option value="Damaged">Damaged</option>
                    <option value="Missing">Missing</option>
                </select>
            </div>

            {/* Table */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <ClipboardCheck className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">No audit records found</p>
                </div>
            ) : (
                <>
                    <div className="ent-table-container hidden md:block">
                        <table className="ent-table">
                            <thead>
                                <tr>
                                    <th>Asset Code</th>
                                    <th>Asset Name</th>
                                    <th>Audit Date</th>
                                    <th>Verified By</th>
                                    <th className="text-center">Condition</th>
                                    <th>Remarks</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((a: any) => (
                                    <tr key={a.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => navigate(`/audit/${a.id}`)}>
                                        <td className="text-xs font-mono font-bold text-slate-900">{a.assetCode || '—'}</td>
                                        <td className="text-xs font-bold text-slate-800">{a.assetName || '—'}</td>
                                        <td className="text-xs text-slate-600">{fmtDate(a.auditDate)}</td>
                                        <td className="text-xs text-slate-600">{a.verifiedBy || '—'}</td>
                                        <td className="text-center">
                                            <span className={cn('ent-badge', conditionConfig[a.conditionStatus] || 'bg-slate-100 text-slate-600')}>
                                                {a.conditionStatus || '—'}
                                            </span>
                                        </td>
                                        <td className="text-xs text-slate-500 max-w-[250px] truncate">{a.remarks || '—'}</td>
                                        <td>
                                            <div className="flex items-center gap-1">
                                                <button onClick={e => { e.stopPropagation(); navigate(`/audit/${a.id}`); }} className="p-1.5 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-lg transition-colors" title="View">
                                                    <Eye className="w-3.5 h-3.5" />
                                                </button>
                                                <button onClick={e => { e.stopPropagation(); navigate(`/audit/${a.id}/edit`); }} className="p-1.5 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-lg transition-colors" title="Edit">
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </button>
                                                <button onClick={e => { e.stopPropagation(); setDeleteConfirm({ id: a.id, name: a.assetName || a.assetCode }); }} className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-colors" title="Delete">
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden space-y-3">
                        {filtered.map((a: any) => (
                            <div key={a.id} className="ent-card p-4 cursor-pointer" onClick={() => navigate(`/audit/${a.id}`)}>
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">{a.assetName}</p>
                                        <p className="text-[10px] font-mono text-slate-400">{a.assetCode}</p>
                                    </div>
                                    <span className={cn('ent-badge', conditionConfig[a.conditionStatus] || 'bg-slate-100')}>
                                        {a.conditionStatus}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-1 text-xs text-slate-600">
                                    <p><span className="text-slate-400">Date: </span>{fmtDate(a.auditDate)}</p>
                                    <p><span className="text-slate-400">By: </span>{a.verifiedBy || '—'}</p>
                                </div>
                                {a.remarks && <p className="text-xs text-slate-500 mt-2">{a.remarks}</p>}
                                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
                                    <button onClick={e => { e.stopPropagation(); navigate(`/audit/${a.id}/edit`); }} className="flex-1 flex items-center justify-center gap-1.5 px-3 h-8 bg-amber-50 text-amber-700 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-amber-100 transition-colors">
                                        <Pencil className="w-3 h-3" /> Edit
                                    </button>
                                    <button onClick={e => { e.stopPropagation(); setDeleteConfirm({ id: a.id, name: a.assetName || a.assetCode }); }} className="flex-1 flex items-center justify-center gap-1.5 px-3 h-8 bg-red-50 text-red-700 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-red-100 transition-colors">
                                        <Trash2 className="w-3 h-3" /> Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirm && (
                <div className="fixed inset-0 bg-white/60 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-8 max-w-sm w-full space-y-5" onClick={e => e.stopPropagation()}>
                        <div className="text-center space-y-2">
                            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto">
                                <Trash2 className="w-5 h-5 text-red-600" />
                            </div>
                            <h3 className="text-lg font-black text-slate-900">Delete Audit Record</h3>
                            <p className="text-sm text-slate-500">Are you sure you want to delete the audit record for <strong>{deleteConfirm.name}</strong>?</p>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteConfirm(null)} className="flex-1 h-11 border-2 border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-colors">
                                Cancel
                            </button>
                            <button onClick={handleDelete} className="flex-1 h-11 bg-red-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-700 transition-colors">
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AuditList;
