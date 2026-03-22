import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, PackageX, ShieldOff, Tag, Building2, CheckCircle, Eye } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useGetReplacedAssetsQuery } from '../../store/api/serviceIntakeApiSlice';

const failureCategoryColor: Record<string, string> = {
    AccidentalDamage: 'bg-red-50 text-red-700 border-red-200',
    ManufacturingDefect: 'bg-orange-50 text-orange-700 border-orange-200',
    WearAndTear: 'bg-amber-50 text-amber-700 border-amber-200',
    ElectricalFailure: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    SoftwareIssue: 'bg-blue-50 text-blue-700 border-blue-200',
    Other: 'bg-slate-50 text-slate-600 border-slate-200',
};

const ReplacedAssets = () => {
    const navigate = useNavigate();
    const { data: replacedAssets, isLoading } = useGetReplacedAssetsQuery();
    const [search, setSearch] = useState('');

    const filtered = replacedAssets?.filter((r: any) =>
        r.assetName?.toLowerCase().includes(search.toLowerCase()) ||
        r.damagedSerialNumber?.toLowerCase().includes(search.toLowerCase()) ||
        r.branchName?.toLowerCase().includes(search.toLowerCase()) ||
        r.intakeNumber?.toLowerCase().includes(search.toLowerCase())
    ) || [];

    const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Replaced Assets</h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                        <PackageX className="w-3.5 h-3.5 text-red-400" />
                        Retired & replaced asset units — insurance and warranty cleared
                    </p>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-black text-slate-900">{filtered.length}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Replaced</p>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search by asset, serial, branch, intake..."
                    className="ent-input pl-10 w-full"
                />
            </div>

            {/* Content */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <PackageX className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">No replaced assets found</p>
                    <p className="text-xs text-slate-300 mt-1">Assets retired via service intake replacement will appear here</p>
                </div>
            ) : (
                <>
                    {/* Desktop Table */}
                    <div className="ent-table-container hidden md:block">
                        <table className="ent-table">
                            <thead>
                                <tr>
                                    <th>Asset</th>
                                    <th>Damaged Serial</th>
                                    <th>Branch</th>
                                    <th>Failure</th>
                                    <th>Intake</th>
                                    <th>Coverage</th>
                                    <th>Replaced On</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((r: any) => (
                                    <tr key={r.serviceIntakeItemId} className="hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => navigate(`/admin/replaced-assets/${r.serviceIntakeItemId}`)}>
                                        <td>
                                            <p className="text-xs font-bold text-slate-900">{r.assetName}</p>
                                            <p className="text-[10px] font-mono text-slate-400">{r.assetNumber}</p>
                                        </td>
                                        <td>
                                            {r.damagedSerialNumber ? (
                                                <span className="flex items-center gap-1 text-xs font-mono font-bold text-red-600">
                                                    <Tag className="w-3 h-3" />{r.damagedSerialNumber}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-slate-400">—</span>
                                            )}
                                        </td>
                                        <td>
                                            <span className="flex items-center gap-1 text-xs font-bold text-slate-700">
                                                <Building2 className="w-3 h-3 text-slate-400" />{r.branchName}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={cn('ent-badge', failureCategoryColor[r.failureCategory] || failureCategoryColor.Other)}>
                                                {r.failureCategory?.replace(/([A-Z])/g, ' $1').trim()}
                                            </span>
                                        </td>
                                        <td>
                                            <span className="text-xs font-mono font-bold text-primary-600">{r.intakeNumber}</span>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                {r.warrantyCovered && (
                                                    <span className="flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                        <CheckCircle className="w-2.5 h-2.5" /> Warranty
                                                    </span>
                                                )}
                                                {r.insuranceCovered && (
                                                    <span className="flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                                                        <CheckCircle className="w-2.5 h-2.5" /> Insurance
                                                    </span>
                                                )}
                                                {!r.warrantyCovered && !r.insuranceCovered && (
                                                    <span className="flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-50 text-slate-500 border border-slate-200">
                                                        <ShieldOff className="w-2.5 h-2.5" /> None
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="text-xs text-slate-600">{fmtDate(r.replacedAt)}</td>
                                        <td>
                                            <button onClick={e => { e.stopPropagation(); navigate(`/admin/replaced-assets/${r.serviceIntakeItemId}`); }} className="p-1.5 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-lg transition-colors">
                                                <Eye className="w-3.5 h-3.5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden space-y-3">
                        {filtered.map((r: any) => (
                            <div key={r.serviceIntakeItemId} className="ent-card p-4 border-l-4 border-red-300 cursor-pointer" onClick={() => navigate(`/admin/replaced-assets/${r.serviceIntakeItemId}`)}>
                                <div className="flex items-start justify-between gap-2 mb-3">
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">{r.assetName}</p>
                                        <p className="text-[10px] font-mono text-slate-400">{r.assetNumber}</p>
                                    </div>
                                    <span className={cn('ent-badge shrink-0', failureCategoryColor[r.failureCategory] || failureCategoryColor.Other)}>
                                        {r.failureCategory?.replace(/([A-Z])/g, ' $1').trim()}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-1 text-xs text-slate-600 mb-3">
                                    {r.damagedSerialNumber && (
                                        <p className="col-span-2 flex items-center gap-1">
                                            <Tag className="w-3 h-3 text-red-400" />
                                            <span className="font-mono font-bold text-red-600">{r.damagedSerialNumber}</span>
                                        </p>
                                    )}
                                    <p><span className="text-slate-400">Branch: </span>{r.branchName}</p>
                                    <p><span className="text-slate-400">Intake: </span><span className="font-mono text-primary-600">{r.intakeNumber}</span></p>
                                    <p><span className="text-slate-400">Date: </span>{fmtDate(r.replacedAt)}</p>
                                </div>
                                <div className="flex gap-2 flex-wrap">
                                    {r.warrantyCovered && <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">Warranty Covered</span>}
                                    {r.insuranceCovered && <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">Insurance Covered</span>}
                                    {r.adminRemarks && <p className="w-full text-[10px] text-slate-500 italic mt-1">{r.adminRemarks}</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default ReplacedAssets;
