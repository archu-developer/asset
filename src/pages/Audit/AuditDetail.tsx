import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ClipboardCheck, User, Calendar, Package } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useGetAuditRecordQuery } from '../../store/api/auditApiSlice';

const conditionConfig: Record<string, { badge: string; bar: string; label: string }> = {
    Good:    { badge: 'bg-emerald-100 text-emerald-700 border-emerald-200', bar: 'bg-emerald-400', label: 'Good' },
    Fair:    { badge: 'bg-yellow-100 text-yellow-700 border-yellow-200',   bar: 'bg-yellow-400',  label: 'Fair' },
    Poor:    { badge: 'bg-orange-100 text-orange-700 border-orange-200',   bar: 'bg-orange-400',  label: 'Poor' },
    Damaged: { badge: 'bg-red-100 text-red-700 border-red-200',            bar: 'bg-red-500',     label: 'Damaged' },
    Missing: { badge: 'bg-slate-100 text-slate-700 border-slate-200',      bar: 'bg-slate-400',   label: 'Missing' },
};

const AuditDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const { data: audit, isLoading } = useGetAuditRecordQuery(Number(id));

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!audit) {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <ClipboardCheck className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">Audit record not found</p>
                </div>
            </div>
        );
    }

    const condition = conditionConfig[audit.conditionStatus] ?? conditionConfig['Fair'];

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/audit')} className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all">
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex-1 min-w-0">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight truncate">Audit Record</h1>
                    <p className="text-[11px] text-slate-500 font-medium mt-0.5">#{id} · {audit.assetName}</p>
                </div>
                <span className={cn('ent-badge border', condition.badge)}>
                    {audit.conditionStatus}
                </span>
            </div>

            {/* Condition visual */}
            <div className="ent-card p-6">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Condition Assessment</p>
                <div className="flex items-center gap-4">
                    <div className={cn('w-16 h-16 rounded-2xl flex items-center justify-center', condition.badge)}>
                        <ClipboardCheck className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-slate-900">{condition.label}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{audit.assetName} · {audit.serialNumber}</p>
                    </div>
                </div>
                {audit.remarks && (
                    <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Remarks</p>
                        <p className="text-sm text-slate-700">{audit.remarks}</p>
                    </div>
                )}
            </div>

            {/* Details */}
            <div className="ent-card p-6 space-y-4">
                <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-3">Audit Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                            <Package className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset</p>
                            <p className="text-sm font-bold text-slate-800 mt-0.5">{audit.assetName}</p>
                            {audit.serialNumber && <p className="text-[10px] font-mono text-slate-400">{audit.serialNumber}</p>}
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center shrink-0">
                            <Calendar className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Audit Date</p>
                            <p className="text-sm font-bold text-slate-800 mt-0.5">{fmtDate(audit.auditDate)}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                            <User className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Verified By</p>
                            <p className="text-sm font-bold text-slate-800 mt-0.5">{audit.verifiedBy}</p>
                            {audit.auditedByName && <p className="text-[10px] text-slate-400">{audit.auditedByName}</p>}
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">
                            <ClipboardCheck className="w-4 h-4 text-slate-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Record Created</p>
                            <p className="text-sm font-bold text-slate-800 mt-0.5">{fmtDate(audit.createdAt)}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuditDetail;
