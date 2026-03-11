import { useNavigate } from 'react-router-dom';
import { useState, useMemo } from 'react';
import {
    Plus,
    Search,
    Package,
    Settings,
    Shield,
    Edit,
    ChevronRight,
    Disc,
    Wrench,
    Trash2
} from 'lucide-react';
import {
    useGetPartCatalogQuery,
    useDeleteAssetMasterMutation
} from '../../store/api/inventoryApiSlice';
import ConfirmationModal from '../../components/ConfirmationModal';

const InventoryCatalog = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const { data: assets, isLoading } = useGetPartCatalogQuery();
    const [deleteAssetMaster] = useDeleteAssetMasterMutation();

    const filteredParts = useMemo(() => {
        if (!assets) return [];

        let result = [...assets];

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter((asset: any) =>
                asset.assetNumber?.toLowerCase().includes(term) ||
                asset.assetName?.toLowerCase().includes(term) ||
                asset.category?.name?.toLowerCase().includes(term) ||
                asset.compatibleModels?.toLowerCase().includes(term)
            );
        }

        // Default Sort: Alphabetical by Asset Name
        return result.sort((a: any, b: any) =>
            (a.assetName || '').localeCompare(b.assetName || '')
        );
    }, [assets, searchTerm]);

    const handleDelete = async () => {
        if (!deleteId) return;
        try {
            await deleteAssetMaster(deleteId).unwrap();
            setDeleteId(null);
        } catch (err) {
            console.error('Failed to delete asset:', err);
            alert('Failed to delete asset. It might be in use by stock or invoices.');
        }
    };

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
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Global Assets Catalog</h1>
                    <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-primary-500" />
                        RK Bajaj Genuine Assets
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate('/inventory/define')} className="btn-primary h-11 shadow-primary-500/20 px-6 group w-full md:w-auto">
                        <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                        Add New Asset
                    </button>
                </div>
            </div>

            {/* Matrix Filters */}
            <div className="ent-card p-2 md:p-3 bg-slate-50 border-slate-200/60 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[200px] md:min-w-[300px]">
                    <Search className="absolute left-3 md:left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 md:w-4 md:h-4 text-slate-700" />
                    <input
                        type="text"
                        placeholder="Search assets..."
                        className="ent-input pl-10 md:pl-11 h-10 md:h-12 bg-white border-transparent focus:border-primary-500 shadow-sm text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* List */}
            <div className="ent-table-container">
                <div className="overflow-x-auto">
                    <table className="ent-table">
                        <thead>
                            <tr>
                                <th className="min-w-[150px]">Asset Number</th>
                                <th className="min-w-[250px]">Description & Model</th>
                                <th className="hidden lg:table-cell">Category</th>
                                <th>Current Stock</th>
                                <th className="hidden sm:table-cell">MSRP (Selling)</th>
                                <th className="text-right px-8">Insights</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={6} className="text-center py-12 text-[10px] font-black uppercase tracking-widest">Synchronizing Global Catalog...</td></tr>
                            ) : (
                                filteredParts?.map((asset: any) => (
                                    <tr key={asset.id} onClick={() => navigate(`/inventory/view/${asset.id}`)} className="group cursor-pointer">
                                        <td>
                                            <span className="font-mono text-[11px] font-black text-primary-600 bg-primary-50 px-2 py-1 rounded-md border border-primary-100 uppercase tabular-nums">
                                                {asset.assetNumber}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-3 md:gap-4">
                                                <div className="hidden sm:flex w-8 h-8 md:w-10 md:h-10 rounded-xl bg-slate-100 items-center justify-center text-slate-950 border border-slate-200 shadow-sm group-hover:bg-primary-500 group-hover:text-white transition-colors">
                                                    {getPartIcon(asset.category)}
                                                </div>
                                                <div>
                                                    <p className="font-black text-slate-950 text-sm md:text-base leading-tight">{asset.assetName}</p>
                                                    <p className="text-[10px] md:text-[11px] text-slate-800 font-bold uppercase tracking-tight mt-0.5 md:mt-1">Compatible: {asset.compatibleModels}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="hidden lg:table-cell">
                                            <span className="text-[11px] font-black text-slate-950 uppercase tracking-wider">{asset.category?.name}</span>
                                        </td>
                                        <td>
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-[15px] font-black tabular-nums ${((asset.branchStocks || asset.BranchStocks)?.filter((s: any) =>
                                                        (s.branch?.organizationType || s.Branch?.OrganizationType)?.toLowerCase() === 'mainbranch' ||
                                                        (s.branch?.organizationType || s.Branch?.OrganizationType)?.toLowerCase() === 'warehouse' ||
                                                        (s.branch?.name || s.Branch?.Name)?.toLowerCase().includes('rk bajaj')
                                                    ).reduce((acc: number, stock: any) => acc + (stock.availableQuantity ?? stock.AvailableQuantity ?? 0), 0) || 0) < 10
                                                        ? 'text-red-500'
                                                        : 'text-slate-900'
                                                        }`}>
                                                        {(asset.branchStocks || asset.BranchStocks)?.filter((s: any) =>
                                                            (s.branch?.organizationType || s.Branch?.OrganizationType)?.toLowerCase() === 'mainbranch' ||
                                                            (s.branch?.organizationType || s.Branch?.OrganizationType)?.toLowerCase() === 'warehouse' ||
                                                            (s.branch?.name || s.Branch?.Name)?.toLowerCase().includes('rk bajaj')
                                                        ).reduce((acc: number, stock: any) => acc + (stock.availableQuantity ?? stock.AvailableQuantity ?? 0), 0) || 0}
                                                    </span>
                                                    <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">Total</span>
                                                    {((asset.branchStocks || asset.BranchStocks)?.filter((s: any) =>
                                                        (s.branch?.organizationType || s.Branch?.OrganizationType)?.toLowerCase() === 'mainbranch' ||
                                                        (s.branch?.organizationType || s.Branch?.OrganizationType)?.toLowerCase() === 'warehouse' ||
                                                        (s.branch?.name || s.Branch?.Name)?.toLowerCase().includes('rk bajaj')
                                                    ).reduce((acc: number, stock: any) => acc + (stock.availableQuantity ?? stock.AvailableQuantity ?? 0), 0) || 0) < 10 && (
                                                            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.6)]" title="Low Stock Warning" />
                                                        )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="hidden sm:table-cell">
                                            <div className="flex flex-col">
                                                <span className="text-[14px] font-black text-slate-900 tabular-nums">
                                                    {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(asset.sellingPrice || 0)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="text-right px-8">
                                            <div className="flex justify-end items-center gap-2">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); navigate(`/inventory/edit/${asset.id}`); }}
                                                    className="p-2 hover:bg-primary-50 text-primary-500 rounded-lg transition-colors"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); setDeleteId(asset.id); }}
                                                    className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); navigate(`/inventory/view/${asset.id}`); }}
                                                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors md:flex hidden"
                                                >
                                                    <ChevronRight className="w-5 h-5 text-slate-700" />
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

            <ConfirmationModal
                isOpen={deleteId !== null}
                onClose={() => setDeleteId(null)}
                onConfirm={handleDelete}
                title="Delete Asset"
                message="Are you sure you want to delete this asset master? This action is irreversible and will remove all associated stock data."
                confirmText="Delete Asset"
            />
        </div>
    );
};

export default InventoryCatalog;
