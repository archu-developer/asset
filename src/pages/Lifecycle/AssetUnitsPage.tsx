import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetAssetUnitsQuery } from '../../store/api/assetLifecycleApiSlice';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { cn } from '../../utils/cn';
import { Package, Search, ChevronRight } from 'lucide-react';

const statusColor: Record<string, string> = {
    Available: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Assigned: 'bg-blue-100 text-blue-700 border-blue-200',
    InService: 'bg-orange-100 text-orange-700 border-orange-200',
    Returned: 'bg-slate-100 text-slate-700 border-slate-200',
    Retired: 'bg-red-100 text-red-700 border-red-200',
    Transferred: 'bg-indigo-100 text-indigo-700 border-indigo-200',
};

const purchaseTypeColor: Record<string, string> = {
    FullPurchase: 'bg-slate-100 text-slate-600 border-slate-200',
    EMI: 'bg-purple-100 text-purple-700 border-purple-200',
    Rental: 'bg-amber-100 text-amber-700 border-amber-200',
};

const AssetUnitsPage = () => {
    const navigate = useNavigate();
    const { user } = useSelector((state: RootState) => state.auth);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const { data: units, isLoading } = useGetAssetUnitsQuery(
        statusFilter ? { status: statusFilter } : undefined
    );

    const filtered = units?.filter((u: any) =>
        u.serialNumber.toLowerCase().includes(search.toLowerCase()) ||
        u.assetName.toLowerCase().includes(search.toLowerCase()) ||
        u.assetNumber.toLowerCase().includes(search.toLowerCase()) ||
        u.branchName.toLowerCase().includes(search.toLowerCase())
    ) || [];

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            <div>
                <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Asset Units</h1>
                <p className="text-[10px] md:text-xs font-bold text-slate-500 mt-1">
                    {filtered.length} serialized asset{filtered.length !== 1 ? 's' : ''} tracked
                </p>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search serial, name, asset number, branch..."
                        className="ent-input pl-10 w-full" />
                </div>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                    className="ent-input w-full sm:w-44">
                    <option value="">All Statuses</option>
                    <option value="Available">Available</option>
                    <option value="Assigned">Assigned</option>
                    <option value="InService">In Service</option>
                    <option value="Returned">Returned</option>
                    <option value="Retired">Retired</option>
                </select>
            </div>

            {/* Content */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <Package className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">No asset units found</p>
                </div>
            ) : (
                <>
                    {/* Desktop Table */}
                    <div className="ent-table-container hidden md:block">
                        <table className="ent-table">
                            <thead>
                                <tr>
                                    <th>Serial #</th>
                                    <th>Asset</th>
                                    <th>Branch</th>
                                    <th className="text-center">Status</th>
                                    <th className="text-center">Type</th>
                                    <th>Insurance</th>
                                    <th>Warranty</th>
                                    <th>Created</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((unit: any) => (
                                    <tr key={unit.id}
                                        onClick={() => navigate(`/lifecycle/units/${unit.id}`)}
                                        className="cursor-pointer">
                                        <td className="text-xs font-mono font-bold text-slate-900">{unit.serialNumber}</td>
                                        <td>
                                            <p className="text-xs font-bold text-slate-800">{unit.assetName}</p>
                                            <p className="text-[10px] text-slate-400 font-mono">{unit.assetNumber}</p>
                                        </td>
                                        <td className="text-xs text-slate-600">{unit.branchName}</td>
                                        <td className="text-center">
                                            <span className={cn("ent-badge", statusColor[unit.status] || 'bg-slate-100')}>
                                                {unit.status}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <span className={cn("ent-badge", purchaseTypeColor[unit.purchaseType] || 'bg-slate-100')}>
                                                {unit.purchaseType}
                                            </span>
                                        </td>
                                        <td className="text-[10px] text-slate-500">{fmtDate(unit.insuranceEndDate)}</td>
                                        <td className="text-[10px] text-slate-500">{fmtDate(unit.warrantyEndDate)}</td>
                                        <td className="text-[10px] text-slate-400">{fmtDate(unit.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden space-y-3">
                        {filtered.map((unit: any) => (
                            <div key={unit.id}
                                onClick={() => navigate(`/lifecycle/units/${unit.id}`)}
                                className="ent-card p-4 cursor-pointer active:scale-[0.99] transition-transform">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-bold text-slate-900 truncate">{unit.assetName}</p>
                                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{unit.serialNumber}</p>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-slate-300 shrink-0 mt-1" />
                                </div>
                                <div className="flex flex-wrap items-center gap-2 mt-3">
                                    <span className={cn("ent-badge", statusColor[unit.status] || 'bg-slate-100')}>
                                        {unit.status}
                                    </span>
                                    <span className={cn("ent-badge", purchaseTypeColor[unit.purchaseType] || 'bg-slate-100')}>
                                        {unit.purchaseType}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-2 mt-3 text-[10px]">
                                    <div><span className="text-slate-400">Branch:</span> <span className="font-bold">{unit.branchName}</span></div>
                                    <div><span className="text-slate-400">Insurance:</span> <span className="font-bold">{fmtDate(unit.insuranceEndDate)}</span></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default AssetUnitsPage;
