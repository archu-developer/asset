import { useParams, useNavigate } from 'react-router-dom';
import {
    QrCode,
    Calendar,
    ShieldCheck,
    History,
    MapPin,
    User,
    ArrowLeft,
    Monitor,
    Truck,
    CheckCircle2,
    Clock,
    Tag,
    Info,
    ChevronRight
} from 'lucide-react';
import { useGetAssetByIdQuery } from '../../store/api/inventoryApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { cn } from '../../utils/cn';

const AssetDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data: asset, isLoading: assetLoading, error } = useGetAssetByIdQuery(Number(id));
    const { data: branches, isLoading: branchesLoading } = useGetBranchesQuery();

    const isLoading = assetLoading || branchesLoading;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-700 animate-pulse">
                    Retrieving Asset Identity...
                </div>
            </div>
        );
    }

    if (error || !asset) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-500">
                    <QrCode className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-black text-slate-900">Asset Not Found</h2>
                <button onClick={() => navigate(-1)} className="btn-secondary h-10 px-6">Go Back</button>
            </div>
        );
    }

    const getStatusInfo = (status: number) => {
        switch (status) {
            case 1: return { label: 'In Stock', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100', icon: CheckCircle2 };
            case 2: return { label: 'In Transit', color: 'text-primary-500', bg: 'bg-primary-50', border: 'border-primary-100', icon: Truck };
            case 3: return { label: 'Assigned', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100', icon: User };
            case 4: return { label: 'In Repair', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100', icon: Clock };
            default: return { label: 'Unknown', color: 'text-slate-950', bg: 'bg-slate-50', border: 'border-slate-100', icon: Info };
        }
    };

    const status = getStatusInfo(asset.status);

    const getBranchName = (branchId: number) => {
        if (!branches) return `Branch #${branchId}`;
        const branch = branches.find((b: any) => b.id === branchId);
        return branch ? `${branch.name} (${branch.code})` : `Branch #${branchId}`;
    };

    return (
        <div className="max-w-[1200px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Breadcrumbs & Navigation */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-800"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider">
                    <span className="text-slate-700 cursor-pointer hover:text-primary-500" onClick={() => navigate('/inventory/assets')}>Asset Registry</span>
                    <ChevronRight className="w-3 h-3 text-slate-300" />
                    <span className="text-primary-500">Asset Details</span>
                </div>
            </div>

            {/* Header Section */}
            <div className="flex flex-col lg:flex-row gap-8 items-start">
                <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3">
                        <div className={cn("px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5", status.color, status.bg, status.border)}>
                            <status.icon className="w-3.5 h-3.5" />
                            {status.label}
                        </div>
                        <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Added {new Date(asset.purchaseDate).toLocaleDateString()}</span>
                    </div>
                    <h1 className="text-4xl lg:text-5xl font-black text-slate-900 tracking-tighter uppercase leading-none">
                        {asset.assetCode}
                    </h1>
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 text-slate-800">
                            <Tag className="w-4 h-4" />
                            <span className="text-xs font-bold uppercase tracking-tight">SN: {asset.serialNumber}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-800">
                            <Monitor className="w-4 h-4" />
                            <span className="text-xs font-bold uppercase tracking-tight">{asset.partMaster?.partName}</span>
                        </div>
                    </div>
                </div>

                {/* QR Preview Card */}
                <div className="w-full lg:w-48 aspect-square bg-white rounded-3xl border-2 border-slate-100 shadow-sm p-4 flex flex-col items-center justify-center gap-3 group hover:border-primary-200 transition-all cursor-pointer">
                    <div className="relative">
                        <QrCode className="w-20 h-20 text-slate-900 group-hover:scale-110 transition-transform" />
                        <div className="absolute inset-0 bg-primary-500/10 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-700 group-hover:text-primary-500">Download Label</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Details */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Part Information */}
                    <section className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                            <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
                                <Info className="w-4 h-4 text-primary-500" />
                                Product Specification
                            </h3>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Part Name</p>
                                <p className="text-sm font-bold text-slate-900">{asset.partMaster?.partName}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Part Number</p>
                                <p className="text-sm font-bold text-slate-900 italic font-mono">{asset.partMaster?.partNumber}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Current Location</p>
                                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                                    <MapPin className="w-3.5 h-3.5 text-primary-500" />
                                    {[1, 2].includes(asset.currentLocationType) ? getBranchName(asset.currentLocationId) : `Location #${asset.currentLocationId}`}
                                </div>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Warranty Status</p>
                                <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-600">
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    {asset.warrantyEndDate ? `Covered until ${new Date(asset.warrantyEndDate).toLocaleDateString()}` : 'No Warranty Info'}
                                </div>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Insurance Protection</p>
                                <div className="flex items-center gap-1.5 text-sm font-bold text-primary-500">
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    {asset.insuranceProvider ? `${asset.insuranceProvider} (${asset.insurancePolicyNumber || 'N/A'})` : 'Global/Uninsured'}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Timeline / History */}
                    <section className="bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                        <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between">
                            <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
                                <History className="w-4 h-4 text-primary-500" />
                                Asset Lifecycle History
                            </h3>
                        </div>
                        <div className="p-8 space-y-0">
                            {asset.movements?.map((move: any, idx: number) => (
                                <div key={move.id} className="relative pl-8 pb-10 last:pb-0 overflow-hidden group">
                                    {idx !== asset.movements.length - 1 && (
                                        <div className="absolute left-[3.5px] top-2 bottom-0 w-0.5 bg-slate-100 group-hover:bg-primary-100 transition-colors" />
                                    )}
                                    <div className="absolute left-0 top-1.5 w-2 h-2 rounded-full border-2 border-white bg-slate-300 group-hover:bg-primary-500 group-hover:scale-150 transition-all" />

                                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-2">
                                        <div className="space-y-1">
                                            <p className="text-[11px] font-black text-slate-900 uppercase">Movement #{move.id}</p>
                                            <p className="text-xs text-slate-800 font-medium">{move.remarks}</p>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[9px] font-black text-slate-700 uppercase tracking-widest mb-1.5 flex items-center justify-end gap-1.5">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(move.movementDate).toLocaleString()}
                                            </div>
                                            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-50 rounded-full border border-slate-100 text-[9px] font-black text-slate-800 uppercase tracking-tighter">
                                                From Type {move.fromLocationType} to {move.toLocationType}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Right Column: Summaries & Actions */}
                <div className="space-y-8">
                    {/* Insurance Card */}
                    <div className="bg-slate-900 rounded-[2rem] p-8 text-white space-y-6 relative overflow-hidden group">
                        <ShieldCheck className="w-12 h-12 text-primary-400/50 absolute -right-2 -top-2 scale-150 rotate-12 opacity-50 group-hover:scale-[2] transition-transform duration-700" />
                        <div className="relative">
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-400">Insurance Protection</h4>
                            <div className="mt-4 space-y-4">
                                <div>
                                    <p className="text-2xl font-black italic">{asset.insuranceProvider || 'NOT INSURED'}</p>
                                    <p className="text-[10px] text-slate-700 font-bold uppercase tracking-widest mt-1">Policy: {asset.insurancePolicyNumber || 'N/A'}</p>
                                </div>
                                <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-[9px] font-black uppercase text-slate-800">Expires</p>
                                        <p className="text-xs font-bold">{asset.insuranceEndDate ? new Date(asset.insuranceEndDate).toLocaleDateString() : 'N/A'}</p>
                                    </div>
                                    <div className="text-right">
                                        <button className="text-[9px] font-black uppercase text-primary-400 hover:text-primary-300 transition-colors">Apply Claim</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Procurement Link Card */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8 space-y-6">
                        <div className="flex items-center justify-between">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-700">Order Context</h4>
                            <span className="text-xs font-black text-primary-500">#{asset.procurementRequest?.requestNumber || 'Stock'}</span>
                        </div>
                        {asset.procurementRequest && (
                            <div className="space-y-1">
                                <p className="text-[13px] font-bold text-slate-900">Procurement Requisition</p>
                                <p className="text-[11px] text-slate-800 line-clamp-2">{asset.procurementRequest.itemDescription}</p>
                                <button
                                    onClick={() => navigate('/procurement')}
                                    className="pt-4 text-[10px] font-black text-primary-500 uppercase tracking-widest flex items-center gap-1.5 group hover:gap-2 transition-all"
                                >
                                    View Full Order
                                    <ChevronRight className="w-3 h-3" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssetDetailsPage;
