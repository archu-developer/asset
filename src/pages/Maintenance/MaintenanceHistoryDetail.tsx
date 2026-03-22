import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Wrench, Calendar, User, Building2, IndianRupee, FileText, Hash, ClipboardList } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useGetMaintenanceHistoryQuery } from '../../store/api/maintenanceApiSlice';

const MaintenanceHistoryDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    // Use the cached list to find the record — no extra API endpoint needed
    const { record, isLoading } = useGetMaintenanceHistoryQuery(undefined, {
        selectFromResult: ({ data, isLoading }) => ({
            isLoading,
            record: data?.find((h: any) => h.id === Number(id)),
        }),
    });

    const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
    const fmtCurrency = (amount: number) => amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }) || '₹0.00';

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-32">
                <div className="w-7 h-7 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!record) {
        return (
            <div className="flex flex-col items-center justify-center py-32 space-y-3">
                <Wrench className="w-10 h-10 text-slate-300" />
                <p className="text-sm font-bold text-slate-400">Record not found</p>
                <button onClick={() => navigate(-1)} className="text-xs font-bold text-primary-500 hover:underline">Go Back</button>
            </div>
        );
    }

    const isPreventive = record.serviceType === 'Preventive';

    return (
        <div className="space-y-6 animate-fade-in pb-12 max-w-3xl">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Service Record</h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                        <Hash className="w-3.5 h-3.5 text-primary-500" />
                        Record #{record.id}
                    </p>
                </div>
                <span className={cn(
                    'ml-auto ent-badge text-xs px-3 py-1',
                    isPreventive ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-orange-100 text-orange-700 border-orange-200'
                )}>
                    {record.serviceType}
                </span>
            </div>

            {/* Asset Card */}
            <div className="ent-card p-6">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Asset</p>
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-primary-50 flex items-center justify-center shrink-0">
                        <Wrench className="w-5 h-5 text-primary-500" />
                    </div>
                    <div>
                        <p className="text-lg font-black text-slate-900">{record.assetName}</p>
                        <p className="text-xs font-mono text-slate-400 mt-0.5">{record.serialNumber}</p>
                    </div>
                </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="ent-card p-5 flex items-start gap-4">
                    <div className="p-2.5 rounded-xl bg-blue-50 shrink-0">
                        <Calendar className="w-4 h-4 text-blue-500" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Service Date</p>
                        <p className="text-sm font-bold text-slate-800">{fmtDate(record.serviceDate)}</p>
                    </div>
                </div>

                <div className="ent-card p-5 flex items-start gap-4">
                    <div className="p-2.5 rounded-xl bg-emerald-50 shrink-0">
                        <IndianRupee className="w-4 h-4 text-emerald-500" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Service Cost</p>
                        <p className="text-sm font-bold text-slate-800">{fmtCurrency(record.cost)}</p>
                    </div>
                </div>

                <div className="ent-card p-5 flex items-start gap-4">
                    <div className="p-2.5 rounded-xl bg-purple-50 shrink-0">
                        <User className="w-4 h-4 text-purple-500" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Technician</p>
                        <p className="text-sm font-bold text-slate-800">{record.technicianName || '—'}</p>
                    </div>
                </div>

                <div className="ent-card p-5 flex items-start gap-4">
                    <div className="p-2.5 rounded-xl bg-orange-50 shrink-0">
                        <Building2 className="w-4 h-4 text-orange-500" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Vendor</p>
                        <p className="text-sm font-bold text-slate-800">{record.vendorName || '—'}</p>
                    </div>
                </div>

                <div className="ent-card p-5 flex items-start gap-4">
                    <div className="p-2.5 rounded-xl bg-slate-100 shrink-0">
                        <User className="w-4 h-4 text-slate-500" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Recorded By</p>
                        <p className="text-sm font-bold text-slate-800">{record.recordedByName || '—'}</p>
                    </div>
                </div>

                <div className="ent-card p-5 flex items-start gap-4">
                    <div className="p-2.5 rounded-xl bg-slate-100 shrink-0">
                        <Calendar className="w-4 h-4 text-slate-500" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Recorded On</p>
                        <p className="text-sm font-bold text-slate-800">{fmtDate(record.createdAt)}</p>
                    </div>
                </div>
            </div>

            {/* Remarks */}
            {record.remarks && (
                <div className="ent-card p-5">
                    <div className="flex items-center gap-2 mb-3">
                        <FileText className="w-4 h-4 text-slate-400" />
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Remarks</p>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">{record.remarks}</p>
                </div>
            )}

            {/* Linked Schedule */}
            {record.scheduleId && (
                <div className="ent-card p-5">
                    <div className="flex items-center gap-2 mb-3">
                        <ClipboardList className="w-4 h-4 text-slate-400" />
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Linked Schedule</p>
                    </div>
                    <button
                        onClick={() => navigate('/maintenance/schedules')}
                        className="text-sm font-bold text-primary-500 hover:underline"
                    >
                        Schedule #{record.scheduleId}
                    </button>
                </div>
            )}
        </div>
    );
};

export default MaintenanceHistoryDetail;
