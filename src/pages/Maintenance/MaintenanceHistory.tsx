import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, History } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useGetMaintenanceHistoryQuery } from '../../store/api/maintenanceApiSlice';

const MaintenanceHistory = () => {
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const { data: history, isLoading } = useGetMaintenanceHistoryQuery(
        typeFilter || fromDate || toDate
            ? { serviceType: typeFilter || undefined, from: fromDate || undefined, to: toDate || undefined }
            : undefined
    );

    const filtered = history?.filter((h: any) =>
        h.assetCode?.toLowerCase().includes(search.toLowerCase()) ||
        h.assetName?.toLowerCase().includes(search.toLowerCase()) ||
        h.technicianName?.toLowerCase().includes(search.toLowerCase()) ||
        h.vendorName?.toLowerCase().includes(search.toLowerCase())
    ) || [];

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
    const fmtCurrency = (amount: number) => amount ? amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }) : '—';

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Maintenance History</h1>
                <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-primary-500" />
                    {filtered.length} service record{filtered.length !== 1 ? 's' : ''}
                </p>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="relative sm:col-span-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by asset, technician..."
                        className="ent-input pl-10 w-full"
                    />
                </div>
                <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="ent-input w-full">
                    <option value="">All Types</option>
                    <option value="Preventive">Preventive</option>
                    <option value="Corrective">Corrective</option>
                </select>
                <div className="flex gap-2">
                    <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className="ent-input flex-1 text-xs" placeholder="From" title="From Date" />
                    <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className="ent-input flex-1 text-xs" placeholder="To" title="To Date" />
                </div>
            </div>

            {/* Table */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <History className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">No maintenance history found</p>
                </div>
            ) : (
                <>
                    <div className="ent-table-container hidden md:block">
                        <table className="ent-table">
                            <thead>
                                <tr>
                                    <th>Asset</th>
                                    <th>Service Date</th>
                                    <th>Type</th>
                                    <th>Vendor</th>
                                    <th>Technician</th>
                                    <th className="text-right">Cost</th>
                                    <th>Remarks</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((h: any) => (
                                    <tr key={h.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => navigate(`/maintenance/history/${h.id}`)}>
                                        <td>
                                            <p className="text-xs font-bold text-slate-900">{h.assetName}</p>
                                            <p className="text-[10px] font-mono text-slate-400">{h.assetCode}</p>
                                        </td>
                                        <td className="text-xs text-slate-600">{fmtDate(h.serviceDate)}</td>
                                        <td>
                                            <span className={cn('ent-badge', h.serviceType === 'Preventive' ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-orange-100 text-orange-700 border-orange-200')}>
                                                {h.serviceType}
                                            </span>
                                        </td>
                                        <td className="text-xs text-slate-600">{h.vendorName || '—'}</td>
                                        <td className="text-xs text-slate-600">{h.technicianName || '—'}</td>
                                        <td className="text-xs text-right font-bold text-slate-800">{fmtCurrency(h.cost)}</td>
                                        <td className="text-xs text-slate-500 max-w-[200px] truncate">{h.remarks || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile */}
                    <div className="md:hidden space-y-3">
                        {filtered.map((h: any) => (
                            <div key={h.id} className="ent-card p-4 cursor-pointer" onClick={() => navigate(`/maintenance/history/${h.id}`)}>
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">{h.assetName}</p>
                                        <p className="text-[10px] font-mono text-slate-400">{h.assetCode}</p>
                                    </div>
                                    <span className={cn('ent-badge', h.serviceType === 'Preventive' ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-orange-100 text-orange-700 border-orange-200')}>
                                        {h.serviceType}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-1 text-xs text-slate-600">
                                    <p><span className="text-slate-400">Date: </span>{fmtDate(h.serviceDate)}</p>
                                    <p><span className="text-slate-400">Cost: </span>{fmtCurrency(h.cost)}</p>
                                    <p><span className="text-slate-400">Technician: </span>{h.technicianName || '—'}</p>
                                    <p><span className="text-slate-400">Vendor: </span>{h.vendorName || '—'}</p>
                                </div>
                                {h.remarks && <p className="text-xs text-slate-500 mt-2">{h.remarks}</p>}
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default MaintenanceHistory;
