import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardCheck, Loader2, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useGetAllAuditsQuery } from '../../store/api/branchAuditApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import SearchableSelect from '../../components/common/SearchableSelect';

const statusColors: Record<string, string> = {
    DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
    SUBMITTED: 'bg-blue-50 text-blue-600 border-blue-100',
    APPROVED: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    REJECTED: 'bg-red-50 text-red-600 border-red-100',
};

const AdminAuditList = () => {
    const navigate = useNavigate();
    const [statusFilter, setStatusFilter] = useState('');
    const [branchFilter, setBranchFilter] = useState<number | string>('');

    const queryParams: any = {};
    if (statusFilter) queryParams.status = statusFilter;
    if (branchFilter) queryParams.branchId = Number(branchFilter);

    const { data: audits, isLoading } = useGetAllAuditsQuery(Object.keys(queryParams).length > 0 ? queryParams : undefined);
    const { data: branches } = useGetBranchesQuery();

    const branchOptions = (branches || []).map((b: any) => ({
        id: b.id,
        label: b.name,
        subLabel: b.code,
    }));

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Branch Audits</h1>
                <p className="text-[11px] text-slate-600 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-primary-500" />
                    Review monthly audits submitted by branches
                </p>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <SearchableSelect
                        options={branchOptions}
                        value={branchFilter}
                        onChange={(val) => setBranchFilter(val)}
                        placeholder="All branches"
                        label="Branch"
                    />
                    <div>
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Status</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="ent-input w-full h-11 text-[13px] font-bold"
                        >
                            <option value="">All Statuses</option>
                            <option value="DRAFT">Draft</option>
                            <option value="SUBMITTED">Submitted</option>
                            <option value="APPROVED">Approved</option>
                            <option value="REJECTED">Rejected</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block ent-table-container overflow-x-auto border border-slate-200/60 shadow-2xl shadow-slate-200/50 bg-white">
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="px-4 md:px-8 py-5">Branch</th>
                            <th>Month / Year</th>
                            <th>Status</th>
                            <th>Discrepancies</th>
                            <th>Date</th>
                            <th className="text-right px-4 md:px-8">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan={6} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" /></td></tr>
                        ) : (audits?.length ?? 0) === 0 ? (
                            <tr><td colSpan={6} className="text-center py-12 text-slate-500 font-bold text-sm">No audits found</td></tr>
                        ) : (
                            audits?.map((a: any) => {
                                const discrepancies = a.items?.filter((i: any) => i.systemQuantity !== i.actualQuantity)?.length || a.discrepancyCount || 0;
                                return (
                                    <tr key={a.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => navigate(`/admin/branch-audits/${a.id}`)}>
                                        <td className="px-4 md:px-8 py-4">
                                            <span className="text-[13px] font-black text-slate-900">{a.branchName || 'Branch'}</span>
                                        </td>
                                        <td className="text-[13px] font-bold text-slate-700">{String(a.month).padStart(2, '0')} / {a.year}</td>
                                        <td>
                                            <span className={cn('text-[9px] font-black px-2.5 py-1 rounded-full border uppercase tracking-widest', statusColors[a.status] || statusColors.DRAFT)}>
                                                {a.status}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={cn('text-[13px] font-bold', discrepancies > 0 ? 'text-red-600' : 'text-slate-700')}>
                                                {discrepancies}
                                            </span>
                                        </td>
                                        <td className="text-[12px] font-bold text-slate-500">{new Date(a.createdAt).toLocaleDateString()}</td>
                                        <td className="text-right px-4 md:px-8">
                                            <ChevronRight className="w-4 h-4 text-slate-300 ml-auto" />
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
                ) : (audits?.length ?? 0) === 0 ? (
                    <div className="bg-white rounded-2xl p-12 border border-dashed border-slate-200 text-center">
                        <ClipboardCheck className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                        <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">No audits found</p>
                    </div>
                ) : (
                    audits?.map((a: any) => {
                        const discrepancies = a.items?.filter((i: any) => i.systemQuantity !== i.actualQuantity)?.length || a.discrepancyCount || 0;
                        return (
                            <div
                                key={a.id}
                                onClick={() => navigate(`/admin/branch-audits/${a.id}`)}
                                className="bg-white rounded-2xl border border-slate-100 p-5 cursor-pointer hover:border-primary-200 hover:shadow-md transition-all"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-[13px] font-black text-slate-900">{a.branchName || 'Branch'}</span>
                                    <span className={cn('text-[9px] font-black px-2.5 py-1 rounded-full border uppercase tracking-widest', statusColors[a.status] || statusColors.DRAFT)}>
                                        {a.status}
                                    </span>
                                </div>
                                <div className="flex items-center gap-4 text-[11px] font-bold text-slate-500 mb-2">
                                    <span>{String(a.month).padStart(2, '0')} / {a.year}</span>
                                    <span className={discrepancies > 0 ? 'text-red-600' : ''}>Discrepancies: {discrepancies}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-bold text-slate-400">{new Date(a.createdAt).toLocaleDateString()}</span>
                                    <ChevronRight className="w-4 h-4 text-slate-300" />
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default AdminAuditList;
