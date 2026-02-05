/** @jsxImportSource react */
import { useGetAssetsQuery } from '../../store/api/assetApiSlice';
import {
    Plus,
    Search,
    Filter,
    Download,
    ArrowUpDown,
    ShieldCheck,
    Monitor,
    Server,
    Smartphone,
    Package,
    MoreHorizontal
} from 'lucide-react';
import { cn } from '../../utils/cn.ts';

const AssetsList = () => {
    const { data: assets, isLoading } = useGetAssetsQuery();

    const getAssetIcon = (category: string) => {
        const cat = category?.toLowerCase() || '';
        if (cat.includes('laptop') || cat.includes('monitor')) return <Monitor className="w-4 h-4" />;
        if (cat.includes('server')) return <Server className="w-4 h-4" />;
        if (cat.includes('phone') || cat.includes('mobile')) return <Smartphone className="w-4 h-4" />;
        return <Package className="w-4 h-4 text-slate-400" />;
    };

    return (
        <div className="space-y-8 animate-fade-in text-slate-900">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-200/60">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">System Registry</h1>
                    <p className="text-slate-500 mt-1 font-medium italic">Master database of all enterprise infrastructure assets</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                    <button className="btn-secondary h-11 text-xs">
                        <Download className="w-4 h-4 mr-2" /> Export Inventory
                    </button>
                    <button className="btn-primary h-11 text-xs px-6">
                        <Plus className="w-4 h-4 mr-2" /> Register Asset
                    </button>
                </div>
            </div>

            {/* Comprehensive Toolbar */}
            <div className="enterprise-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white">
                <div className="relative flex-1 group max-w-xl">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                    <input
                        type="search"
                        placeholder="Search by ID, Serial, Make or Department..."
                        className="input-field pl-12 h-11 bg-slate-50 border-slate-200"
                    />
                </div>
                <div className="flex items-center gap-3">
                    <div className="h-8 w-px bg-slate-200 mx-1 hidden lg:block"></div>
                    <button className="btn-secondary h-11 px-4 text-xs font-bold uppercase tracking-wider text-slate-600">
                        <Filter className="w-4 h-4 mr-2" /> Advanced Filters
                    </button>
                    <button className="btn-secondary h-11 w-11 p-0 flex items-center justify-center">
                        <ArrowUpDown className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Asset Data Grid */}
            <div className="enterprise-card overflow-hidden bg-white shadow-xl shadow-slate-200/40">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-[0.15em] border-b border-slate-200/80">
                                <th className="px-8 py-5">
                                    <div className="flex items-center gap-2">
                                        Asset Record <ArrowUpDown className="w-3 h-3 opacity-30" />
                                    </div>
                                </th>
                                <th className="px-8 py-5">Technical Specs</th>
                                <th className="px-8 py-5">Lifecycle Category</th>
                                <th className="px-8 py-5">Regional Assignment</th>
                                <th className="px-8 py-5 text-center">Verification Status</th>
                                <th className="px-8 py-5"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {isLoading ? (
                                [1, 2, 3, 4, 5, 6].map(i => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={6} className="px-8 py-8">
                                            <div className="h-4 bg-slate-100 rounded-full w-full opacity-60"></div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                assets?.map((asset: any) => (
                                    <tr key={asset.id} className="hover:bg-blue-50/30 transition-all group cursor-pointer border-l-2 border-transparent hover:border-blue-500">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all duration-300">
                                                    {getAssetIcon(asset.categoryName)}
                                                </div>
                                                <div>
                                                    <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100 uppercase tracking-widest">
                                                        {asset.assetCode}
                                                    </span>
                                                    <p className="text-[10px] text-slate-400 font-bold mt-1.5 uppercase tracking-tighter">System ID: 00{asset.id}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div>
                                                <p className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors leading-tight">{asset.name}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-[10px] text-slate-500 font-bold italic">S/N:</span>
                                                    <span className="text-[11px] text-slate-600 font-medium font-mono">{asset.serialNumber || 'AST-N/A-7782'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-sm shadow-blue-500/40" />
                                                <span className="text-slate-700 text-[11px] font-bold uppercase tracking-wider">{asset.categoryName || 'General Infrastructure'}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-1.5 h-5 bg-slate-200 rounded-full group-hover:bg-blue-200 transition-colors"></div>
                                                <span className="text-slate-600 text-sm font-semibold">{asset.branchName || 'Remote Global Node'}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex justify-center">
                                                <span className={cn(
                                                    "badge flex items-center gap-2 pr-4",
                                                    asset.status === 0
                                                        ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                                        : "bg-amber-50 text-amber-700 border-amber-100"
                                                )}>
                                                    <div className={cn(
                                                        "w-5 h-5 rounded-full flex items-center justify-center border-2",
                                                        asset.status === 0 ? "border-emerald-200 bg-emerald-100" : "border-amber-200 bg-amber-100"
                                                    )}>
                                                        {asset.status === 0 ? <ShieldCheck className="w-3 h-3" /> : <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />}
                                                    </div>
                                                    {asset.status === 0 ? 'Verified / Verified' : 'In-Review'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <button className="text-slate-400 hover:text-slate-900 hover:bg-slate-100 p-2 rounded-xl transition-all border border-transparent hover:border-slate-200">
                                                <MoreHorizontal className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                            {!isLoading && assets?.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-8 py-24 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-20 h-20 rounded-[2rem] bg-slate-50 flex items-center justify-center text-slate-300 border border-slate-100 shadow-inner">
                                                <Search className="w-10 h-10" />
                                            </div>
                                            <div className="max-w-xs mx-auto">
                                                <p className="text-lg font-bold text-slate-900 font-display">No Assets Found</p>
                                                <p className="text-sm text-slate-500 mt-2 leading-relaxed">System query yielded no results for the current filter configuration. Please refine your search criteria.</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {/* Footer Component */}
                <div className="px-8 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-[0.1em]">
                    <div className="flex items-center gap-6">
                        <span>Showing {assets?.length || 0} Professional Assets</span>
                        <div className="w-px h-3 bg-slate-300"></div>
                        <span>Database Sync: Online</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="hover:text-blue-600 transition-colors">Previous</button>
                        <div className="flex gap-1 mx-2">
                            <span className="w-6 h-6 rounded bg-blue-600 text-white flex items-center justify-center font-mono">1</span>
                        </div>
                        <button className="hover:text-blue-600 transition-colors">Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssetsList;
