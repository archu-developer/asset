import { useNavigate } from 'react-router-dom';
import { useState, useMemo } from 'react';
import {
    Search,
    QrCode,
    MapPin,
    AlertCircle,
    CheckCircle2,
    Truck,
    User,
    Monitor,
    ShieldAlert,
    ShieldCheck,
    ArrowRightLeft,
    CheckSquare,
    Square,
    Wrench
} from 'lucide-react';
import { useGetAssetsQuery } from '../../store/api/inventoryApiSlice';
import { cn } from '../../utils/cn';

import { useToast } from '../../context/ToastContext';

const AssetRegistry = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedAssetIds, setSelectedAssetIds] = useState<Set<number>>(new Set());

    const { data: assets, isLoading } = useGetAssetsQuery();

    const filteredAssets = useMemo(() => {
        if (!assets) return [];

        let result = [...assets];

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter((asset: any) =>
                asset.assetCode?.toLowerCase().includes(term) ||
                asset.serialNumber?.toLowerCase().includes(term) ||
                asset.partMaster?.partName?.toLowerCase().includes(term) ||
                asset.statusReason?.toLowerCase().includes(term)
            );
        }

        return result.sort((a: any, b: any) => b.id - a.id);
    }, [assets, searchTerm]);

    const toggleSelection = (id: number) => {
        const newSet = new Set(selectedAssetIds);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSelectedAssetIds(newSet);
    };

    const toggleAll = () => {
        if (selectedAssetIds.size === filteredAssets.length && filteredAssets.length > 0) {
            setSelectedAssetIds(new Set());
        } else {
            setSelectedAssetIds(new Set(filteredAssets.map((a: any) => a.id)));
        }
    };

    const getStatusBadge = (status: number, reason: string) => {
        switch (status) {
            case 1:
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-100"><CheckCircle2 className="w-3 h-3" /> In Stock</span>;
            case 2:
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-primary-50 text-primary-600 border border-primary-100"><Truck className="w-3 h-3" /> Transferred</span>;
            case 3:
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-100"><User className="w-3 h-3" /> Assigned</span>;
            case 4:
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-100"><Wrench className="w-3 h-3" /> Repair</span>;
            default:
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-50 text-slate-700 border border-slate-100">{reason || 'Unknown'}</span>;
        }
    };

    const getLocationName = (type: number, id: number) => {
        const types = ['Unknown', 'Warehouse', 'Branch', 'Employee', 'Vendor'];
        return `${types[type] || 'Unknown'} #${id}`;
    };

    const getWarrantyStatus = (dateStr?: string) => {
        if (!dateStr) return null;
        const expiry = new Date(dateStr);
        const now = new Date();
        const daysLeft = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        if (daysLeft < 0) return <span className="text-red-500 flex items-center gap-1"><ShieldAlert className="w-3 h-3" /> Expired</span>;
        if (daysLeft < 30) return <span className="text-amber-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Expires in {daysLeft} days</span>;
        return <span className="text-emerald-500 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Active ({daysLeft} days)</span>;
    };

    // Get selected asset objects
    const selectedAssets = filteredAssets.filter((a: any) => selectedAssetIds.has(a.id));

    return (
        <div className="space-y-8 animate-fade-in relative pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Serialized Asset Registry</h1>
                    <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <QrCode className="w-4 h-4 text-primary-500" />
                        Individual Unit Tracking & Lifecycle
                    </p>
                </div>
                <button
                    onClick={() => {
                        if (selectedAssetIds.size === 0) {
                            addToast("Please select at least one asset to transfer", "warning");
                            return;
                        }
                        navigate('/inventory/assets/transfer', { state: { selectedAssets } });
                    }}
                    className={cn(
                        "btn-primary h-11 px-6 shadow-primary-500/20 animate-in fade-in zoom-in-95 transition-all",
                        selectedAssetIds.size === 0 && "opacity-75 grayscale-[0.3]"
                    )}
                >
                    <ArrowRightLeft className="w-4 h-4" />
                    {selectedAssetIds.size > 0 ? `Transfer ${selectedAssetIds.size} Units` : 'Transfer Units'}
                </button>
            </div>

            {/* Search */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                    <input
                        type="text"
                        placeholder="Search by Asset Code, Serial, or Part Name..."
                        className="ent-input pl-11 h-12 bg-white border-transparent focus:border-primary-500 shadow-sm"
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
                                <th className="w-12 text-center">
                                    <button onClick={toggleAll} className="text-slate-700 hover:text-primary-500">
                                        {selectedAssetIds.size === filteredAssets.length && filteredAssets.length > 0 ? (
                                            <CheckSquare className="w-4 h-4 text-primary-500" />
                                        ) : (
                                            <Square className="w-4 h-4" />
                                        )}
                                    </button>
                                </th>
                                <th className="min-w-[140px]">Asset Identity</th>
                                <th className="min-w-[200px]">Part Details</th>
                                <th>Location</th>
                                <th>Status</th>
                                <th>Warranty</th>
                                <th>Insurance</th>
                                <th className="text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={8} className="text-center py-12 text-[10px] font-black uppercase tracking-widest">Loading Registry...</td></tr>
                            ) : filteredAssets.length === 0 ? (
                                <tr><td colSpan={8} className="text-center py-12 text-[10px] font-black uppercase tracking-widest text-slate-700">No Assets Found</td></tr>
                            ) : (
                                filteredAssets.map((asset: any) => (
                                    <tr key={asset.id} className={cn("group hover:bg-slate-50 transition-colors", selectedAssetIds.has(asset.id) && "bg-primary-50/30")}>
                                        <td className="text-center">
                                            <button onClick={() => toggleSelection(asset.id)} className="text-slate-300 hover:text-primary-500">
                                                {selectedAssetIds.has(asset.id) ? (
                                                    <CheckSquare className="w-4 h-4 text-primary-500" />
                                                ) : (
                                                    <Square className="w-4 h-4" />
                                                )}
                                            </button>
                                        </td>
                                        <td>
                                            <div className="flex flex-col gap-1">
                                                <span className="font-mono text-[11px] font-black text-primary-600 uppercase">{asset.assetCode}</span>
                                                <span className="text-[10px] font-bold text-slate-800 uppercase tracking-tight flex items-center gap-1">
                                                    <QrCode className="w-3 h-3" />
                                                    SN: {asset.serialNumber}
                                                </span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-800">
                                                    <Monitor className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="font-black text-slate-900 text-[13px] leading-tight">{asset.partMaster?.partName}</p>
                                                    <p className="text-[10px] text-slate-700 font-bold uppercase tracking-tight mt-0.5">{asset.partMaster?.partNumber}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2 text-[11px] font-bold text-slate-950 uppercase">
                                                <MapPin className="w-3.5 h-3.5 text-slate-700" />
                                                {getLocationName(asset.currentLocationType, asset.currentLocationId)}
                                            </div>
                                        </td>
                                        <td>
                                            {getStatusBadge(asset.status, asset.statusReason)}
                                        </td>
                                        <td>
                                            <div className="ml-1 text-[10px] font-bold uppercase tracking-wide">
                                                {getWarrantyStatus(asset.warrantyEndDate) || <span className="text-slate-300">-</span>}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="ml-1 text-[10px] font-bold uppercase tracking-wide">
                                                {asset.insuranceProvider ? (
                                                    <span className="text-primary-500 font-black flex items-center gap-1">
                                                        <ShieldCheck className="w-3 h-3 text-primary-500" />
                                                        {asset.insuranceProvider}
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-300">-</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="text-right">
                                            <button
                                                onClick={() => navigate(`/inventory/assets/${asset.id}`)}
                                                className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-primary-500 hover:bg-primary-50 rounded-lg transition-colors"
                                            >
                                                View
                                            </button>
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

export default AssetRegistry;
