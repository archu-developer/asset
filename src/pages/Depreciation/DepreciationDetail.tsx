import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, TrendingDown, RefreshCw, Loader2, Package, CalendarDays, IndianRupee } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import { useGetDepreciationQuery, useCalculateDepreciationMutation } from '../../store/api/depreciationApiSlice';
import { useState } from 'react';

const DepreciationDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [isRecalculating, setIsRecalculating] = useState(false);

    const { data: dep, isLoading } = useGetDepreciationQuery(Number(id));
    const [calculateDepreciation] = useCalculateDepreciationMutation();

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
    const fmtCurrency = (amount: number) => amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }) || '—';

    const handleRecalculate = async () => {
        setIsRecalculating(true);
        try {
            await calculateDepreciation(Number(id)).unwrap();
            addToast('Depreciation recalculated successfully', 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Recalculation failed', 'error');
        } finally {
            setIsRecalculating(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!dep) {
        return (
            <div className="max-w-3xl mx-auto">
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <TrendingDown className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">Depreciation record not found</p>
                </div>
            </div>
        );
    }

    const depreciatedAmount = dep.purchaseValue - dep.currentBookValue;
    const depreciationPct = dep.purchaseValue > 0 ? ((depreciatedAmount / dep.purchaseValue) * 100).toFixed(1) : '0';

    return (
        <div className="max-w-3xl mx-auto space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/depreciation')} className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all">
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex-1 min-w-0">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight truncate">{dep.assetName}</h1>
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">{dep.serialNumber}</p>
                </div>
                <button
                    onClick={handleRecalculate}
                    disabled={isRecalculating}
                    className="flex items-center gap-2 px-4 h-10 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
                >
                    {isRecalculating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                    Recalculate
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                    { label: 'Purchase Value', value: fmtCurrency(dep.purchaseValue), icon: IndianRupee, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Current Book Value', value: fmtCurrency(dep.currentBookValue), icon: TrendingDown, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Depreciated', value: fmtCurrency(depreciatedAmount), icon: Package, color: 'text-red-500', bg: 'bg-red-50' },
                    { label: 'Depreciation %', value: `${depreciationPct}%`, icon: CalendarDays, color: 'text-orange-600', bg: 'bg-orange-50' },
                ].map(stat => (
                    <div key={stat.label} className="ent-card p-4">
                        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center mb-3', stat.bg)}>
                            <stat.icon className={cn('w-4 h-4', stat.color)} />
                        </div>
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</p>
                        <p className="text-lg font-black text-slate-900 mt-1">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Progress bar */}
            <div className="ent-card p-6">
                <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-black text-slate-700 uppercase tracking-widest">Depreciation Progress</p>
                    <p className="text-xs font-black text-slate-600">{depreciationPct}% depreciated</p>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-orange-400 to-red-500 rounded-full transition-all"
                        style={{ width: `${Math.min(100, Number(depreciationPct))}%` }}
                    />
                </div>
                <div className="flex justify-between mt-2">
                    <p className="text-[10px] text-slate-400">Residual: {fmtCurrency(dep.residualValue)}</p>
                    <p className="text-[10px] text-slate-400">Annual: {fmtCurrency(dep.annualDepreciation)}/yr</p>
                </div>
            </div>

            {/* Details */}
            <div className="ent-card p-6 space-y-4">
                <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-3">Depreciation Details</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-4">
                    {[
                        { label: 'Method', value: dep.depreciationMethod === 'StraightLine' ? 'Straight Line' : 'Declining Balance' },
                        { label: 'Useful Life', value: `${dep.usefulLifeYears} years` },
                        { label: 'Depreciation Rate', value: dep.depreciationRate ? `${dep.depreciationRate}%` : '—' },
                        { label: 'Annual Depreciation', value: fmtCurrency(dep.annualDepreciation) },
                        { label: 'Last Calculated', value: fmtDate(dep.lastCalculatedDate) },
                        { label: 'Record Created', value: fmtDate(dep.createdAt) },
                    ].map(({ label, value }) => (
                        <div key={label}>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
                            <p className="text-sm font-bold text-slate-800 mt-0.5">{value}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DepreciationDetail;
