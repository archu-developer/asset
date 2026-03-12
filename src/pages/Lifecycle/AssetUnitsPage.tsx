import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetAssetUnitsQuery } from '../../store/api/assetLifecycleApiSlice';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { cn } from '../../utils/cn';
import { Package, Search, Filter } from 'lucide-react';

const statusColor: Record<string, string> = {
    Available: 'bg-emerald-100 text-emerald-700',
    Assigned: 'bg-blue-100 text-blue-700',
    InService: 'bg-orange-100 text-orange-700',
    Returned: 'bg-slate-100 text-slate-700',
    Retired: 'bg-red-100 text-red-700',
    Transferred: 'bg-indigo-100 text-indigo-700',
};

const purchaseTypeColor: Record<string, string> = {
    FullPurchase: 'bg-slate-100 text-slate-600',
    EMI: 'bg-purple-100 text-purple-700',
    Rental: 'bg-amber-100 text-amber-700',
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
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-black text-slate-900">Asset Units</h1>
                    <p className="text-xs font-bold text-slate-500 mt-1">
                        {filtered.length} serialized asset{filtered.length !== 1 ? 's' : ''} tracked
                    </p>
                </div>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search by serial, name, asset number, branch..."
                        className="ent-input pl-10 w-full" />
                </div>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                    className="ent-input min-w-[150px]">
                    <option value="">All Statuses</option>
                    <option value="Available">Available</option>
                    <option value="Assigned">Assigned</option>
                    <option value="InService">In Service</option>
                    <option value="Returned">Returned</option>
                    <option value="Retired">Retired</option>
                </select>
            </div>

            {/* Table */}
            <div className="ent-card overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16">
                        <Package className="w-10 h-10 text-slate-300 mb-3" />
                        <p className="text-sm font-bold text-slate-400">No asset units found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="ent-table w-full">
                            <thead>
                                <tr>
                                    <th className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-slate-500">Serial #</th>
                                    <th className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-slate-500">Asset</th>
                                    <th className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-slate-500">Branch</th>
                                    <th className="px-4 py-3 text-center text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                                    <th className="px-4 py-3 text-center text-[10px] font-black uppercase tracking-widest text-slate-500">Type</th>
                                    <th className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-slate-500">Insurance</th>
                                    <th className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-slate-500">Warranty</th>
                                    <th className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-slate-500">Created</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filtered.map((unit: any) => (
                                    <tr key={unit.id}
                                        onClick={() => navigate(`/lifecycle/units/${unit.id}`)}
                                        className="cursor-pointer hover:bg-primary-500/5 transition-colors">
                                        <td className="px-4 py-3 text-xs font-mono font-bold text-slate-900">{unit.serialNumber}</td>
                                        <td className="px-4 py-3">
                                            <p className="text-xs font-bold text-slate-800">{unit.assetName}</p>
                                            <p className="text-[10px] text-slate-400 font-mono">{unit.assetNumber}</p>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600">{unit.branchName}</td>
                                        <td className="px-4 py-3 text-center">
                                            <span className={cn("text-[10px] font-black px-2 py-0.5 rounded-full", statusColor[unit.status] || 'bg-slate-100')}>
                                                {unit.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full", purchaseTypeColor[unit.purchaseType] || 'bg-slate-100')}>
                                                {unit.purchaseType}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-[10px] text-slate-500">{fmtDate(unit.insuranceEndDate)}</td>
                                        <td className="px-4 py-3 text-[10px] text-slate-500">{fmtDate(unit.warrantyEndDate)}</td>
                                        <td className="px-4 py-3 text-[10px] text-slate-400">{fmtDate(unit.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AssetUnitsPage;
