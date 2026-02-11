import { useNavigate } from 'react-router-dom';
import {
    Plus,
    Filter,
    Search,
    Package,
    Settings,
    Shield,
    Edit,
    ChevronRight,
    Disc,
    Wrench
} from 'lucide-react';
import {
    useGetPartCatalogQuery
} from '../../store/api/inventoryApiSlice';

const InventoryCatalog = () => {
    const navigate = useNavigate();
    const { data: parts, isLoading } = useGetPartCatalogQuery();



    const getPartIcon = (category: any) => {
        const cat = category?.name?.toLowerCase() || '';
        if (cat.includes('engine')) return <Settings className="w-5 h-5" />;
        if (cat.includes('wheel') || cat.includes('tire')) return <Disc className="w-5 h-5" />;
        if (cat.includes('brake')) return <Wrench className="w-5 h-5" />;
        return <Package className="w-5 h-5" />;
    };

    return (
        <div className="space-y-8 animate-fade-in relative">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Global Parts Catalog</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-blue-600" />
                        Bajaj Genuine Parts / Master Resource Ledger
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate('/inventory/define')} className="btn-primary h-11 shadow-blue-500/20 px-6 group w-full md:w-auto">
                        <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                        Define New Part
                    </button>
                </div>
            </div>

            {/* Matrix Filters */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search Catalog..."
                        className="ent-input pl-11 h-12 bg-white border-transparent focus:border-blue-500 shadow-sm"
                    />
                </div>
                <div className="flex items-center gap-2 md:border-l border-slate-200 md:pl-4 w-full md:w-auto">
                    <button className="flex items-center gap-2 h-12 px-4 bg-white border border-slate-200 rounded-lg text-xs font-black text-slate-600 uppercase tracking-widest hover:border-blue-500 transition-colors w-full">
                        <Filter className="w-3.5 h-3.5" /> Filter Repository
                    </button>
                </div>
            </div>

            {/* List */}
            <div className="ent-table-container">
                <div className="overflow-x-auto">
                    <table className="ent-table">
                        <thead>
                            <tr>
                                <th className="min-w-[150px]">Part Number</th>
                                <th className="min-w-[250px]">Description & Model</th>
                                <th className="hidden lg:table-cell">Category</th>
                                <th>Current Stock</th>
                                <th className="hidden sm:table-cell">WAC (Avg Cost)</th>
                                <th className="hidden sm:table-cell">MSRP (Selling)</th>
                                <th className="text-right px-8">Insights</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={7} className="text-center py-12 text-[10px] font-black uppercase tracking-widest">Synchronizing Global Catalog...</td></tr>
                            ) : (
                                parts?.map((part: any) => (
                                    <tr key={part.id} onClick={() => navigate(`/inventory/view/${part.id}`)} className="group cursor-pointer">
                                        <td>
                                            <span className="font-mono text-[11px] font-black text-blue-700 bg-blue-50 px-2 py-1 rounded-md border border-blue-100 uppercase tabular-nums">
                                                {part.partNumber}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-4">
                                                <div className="hidden sm:flex w-10 h-10 rounded-xl bg-slate-100 items-center justify-center text-slate-600 border border-slate-200 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                                    {getPartIcon(part.category)}
                                                </div>
                                                <div>
                                                    <p className="font-black text-slate-950 text-[14px] leading-tight">{part.partName}</p>
                                                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-tight mt-1">Compatible: {part.compatibleModels}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="hidden lg:table-cell">
                                            <span className="text-[11px] font-black text-slate-600 uppercase tracking-wider">{part.category?.name}</span>
                                        </td>
                                        <td>
                                            <div className="flex flex-col">
                                                <span className={`text-[15px] font-black tabular-nums ${((part.branchStocks || part.BranchStocks)?.reduce((acc: number, stock: any) => acc + (stock.availableQuantity ?? stock.AvailableQuantity ?? 0), 0) || 0) <= 0
                                                    ? 'text-red-500'
                                                    : 'text-slate-900'
                                                    }`}>
                                                    {(part.branchStocks || part.BranchStocks)?.reduce((acc: number, stock: any) => acc + (stock.availableQuantity ?? stock.AvailableQuantity ?? 0), 0) || 0}
                                                </span>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Units</span>
                                            </div>
                                        </td>
                                        <td className="hidden sm:table-cell">
                                            <div className="flex flex-col">
                                                <span className="text-[14px] font-black text-slate-900 tabular-nums">₹{part.weightedAverageCost?.toLocaleString() || '0.00'}</span>
                                            </div>
                                        </td>
                                        <td className="hidden sm:table-cell">
                                            <div className="flex flex-col">
                                                <span className="text-[14px] font-black text-slate-900 tabular-nums">₹{part.sellingPrice?.toLocaleString() || '0.00'}</span>
                                            </div>
                                        </td>
                                        <td className="text-right px-8">
                                            <div className="flex justify-end items-center gap-2">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); navigate(`/inventory/edit/${part.id}`); }}
                                                    className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); navigate(`/inventory/view/${part.id}`); }}
                                                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors md:flex hidden"
                                                >
                                                    <ChevronRight className="w-5 h-5 text-slate-400" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default InventoryCatalog;
