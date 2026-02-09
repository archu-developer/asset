import React from 'react';
import {
    Plus,
    Filter,
    Search,
    Download,
    Monitor,
    Smartphone,
    Server,
    XCircle,
    ChevronRight,
    X,
    QrCode,
    Shield,
    User,
    MapPin,
    Cpu,
    Activity,
    Landmark
} from 'lucide-react';
import { useGetAssetsQuery, useGetAssetHistoryQuery } from '../../store/api/assetApiSlice';

const AssetsList = () => {
    const { data: assets, isLoading } = useGetAssetsQuery();
    const [selectedAsset, setSelectedAsset] = React.useState<any>(null);
    const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);

    // Call history only when drawer is open
    const { data: history } = useGetAssetHistoryQuery(selectedAsset?.id, {
        skip: !selectedAsset || !isDrawerOpen
    });

    const getStatusBadge = (status: string | number) => {
        const s = typeof status === 'number' ?
            (status === 0 ? 'available' :
                status === 1 ? 'assigned' :
                    status === 2 ? 'under-maintenance' : 'disposed') : status.toLowerCase();

        switch (s) {
            case 'available': return <span className="ent-badge ent-badge-green">Operational</span>;
            case 'assigned': return <span className="ent-badge ent-badge-blue">In Production</span>;
            case 'under-maintenance': return <span className="ent-badge ent-badge-orange">Service Required</span>;
            case 'disposed': return <span className="ent-badge ent-badge-red">Decommissioned</span>;
            default: return <span className="ent-badge ent-badge-blue">{s}</span>;
        }
    };

    const getAssetIcon = (category: string) => {
        const cat = category?.toLowerCase() || '';
        if (cat.includes('server')) return <Server className="w-5 h-5" />;
        if (cat.includes('mobile') || cat.includes('phone')) return <Smartphone className="w-5 h-5" />;
        return <Monitor className="w-5 h-5" />;
    };

    const handleAssetClick = (asset: any) => {
        setSelectedAsset(asset);
        setIsDrawerOpen(true);
    };

    return (
        <div className="space-y-8 animate-fade-in relative">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Enterprise Asset Ledger</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-blue-600" />
                        Authenticated Registry / Live Governance Node
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="btn-secondary h-11 px-5 group">
                        <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                        Export Audit Dataset
                    </button>
                    <button className="btn-primary h-11 shadow-blue-500/20 px-6 group">
                        <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                        Initialize New Node
                    </button>
                </div>
            </div>

            {/* Matrix Filters */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by Node ID, Serial, Authority, or Cost Center..."
                        className="ent-input pl-11 h-12 bg-white border-transparent focus:border-blue-500 shadow-sm"
                    />
                </div>
                <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
                    <button className="flex items-center gap-2 h-12 px-4 bg-white border border-slate-200 rounded-lg text-xs font-black text-slate-600 uppercase tracking-widest hover:border-blue-500 transition-colors">
                        <Filter className="w-3.5 h-3.5" /> Filter Matrix
                    </button>
                </div>
            </div>

            {/* List */}
            <div className="ent-table-container">
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="w-[180px]">Registry ID</th>
                            <th>Node Description</th>
                            <th>Operational State</th>
                            <th>Financial Metric</th>
                            <th>Assigned Authority</th>
                            <th className="text-right px-8">Audit</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan={6} className="text-center py-12">Synchronizing Nodes...</td></tr>
                        ) : (
                            assets?.map((asset: any) => (
                                <tr key={asset.id} onClick={() => handleAssetClick(asset)} className="group cursor-pointer">
                                    <td>
                                        <span className="font-mono text-[12px] font-black text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100 uppercase tabular-nums">
                                            {asset.assetCode}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 border border-slate-200 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                                {getAssetIcon(asset.categoryName)}
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-950 text-[14px] leading-tight">{asset.name}</p>
                                                <p className="text-[11px] text-slate-500 font-bold uppercase tracking-tight mt-1">{asset.categoryName} • {asset.branchName}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>{getStatusBadge(asset.status)}</td>
                                    <td>
                                        <div className="flex flex-col">
                                            <span className="text-[14px] font-black text-slate-900 tabular-nums">${asset.purchaseCost?.toLocaleString() || '0'}</span>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Book Value</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-2">
                                            <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center text-[10px] font-black text-indigo-600 border border-indigo-100">
                                                {asset.currentEmployeeName?.substring(0, 2).toUpperCase() || 'NA'}
                                            </div>
                                            <span className="text-sm font-bold text-slate-700">{asset.currentEmployeeName || 'Unassigned Node'}</span>
                                        </div>
                                    </td>
                                    <td className="text-right px-8">
                                        <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                            <ChevronRight className="w-5 h-5 text-slate-400" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Asset Intelligence Drawer */}
            {isDrawerOpen && (
                <>
                    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-[60] animate-in fade-in duration-300" onClick={() => setIsDrawerOpen(false)} />
                    <div className="fixed top-0 right-0 bottom-0 w-full max-w-2xl bg-white shadow-2xl z-[70] transform transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] animate-in slide-in-from-right overflow-y-auto">
                        <div className="h-full flex flex-col">
                            {/* Drawer Header */}
                            <div className="p-10 border-b border-slate-100 bg-[#020617] text-white relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
                                <div className="flex items-center justify-between relative z-10 mb-10">
                                    <div className="px-3 py-1 bg-blue-600 rounded text-[10px] font-black uppercase tracking-[0.2em]">Node Intelligence</div>
                                    <button onClick={() => setIsDrawerOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>
                                <div className="flex items-center gap-8 relative z-10">
                                    <div className="w-24 h-24 rounded-3xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-2xl">
                                        <QrCode className="w-12 h-12 text-white" />
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-black tracking-tight">{selectedAsset?.name}</h2>
                                        <div className="flex items-center gap-3 mt-2">
                                            <span className="text-blue-400 font-mono font-black uppercase tracking-[0.2em] text-[12px]">{selectedAsset?.assetCode}</span>
                                            <div className="w-1 h-1 rounded-full bg-slate-700" />
                                            {getStatusBadge(selectedAsset?.status)}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Drawer Body */}
                            <div className="p-10 flex-1 space-y-12 bg-white">
                                {/* Governance Section */}
                                <section>
                                    <div className="flex items-center gap-2 mb-6">
                                        <Shield className="w-4 h-4 text-blue-600" />
                                        <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Governance & Ownership</h3>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="ent-card p-5 bg-slate-50/50 border-slate-100">
                                            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 mt-1 uppercase tracking-widest leading-none mb-3">
                                                <Landmark className="w-3 h-3" /> Cost Center
                                            </div>
                                            <p className="text-sm font-black text-slate-900 font-mono tabular-nums leading-none">CC-0942</p>
                                        </div>
                                        <div className="ent-card p-5 bg-slate-50/50 border-slate-100">
                                            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 mt-1 uppercase tracking-widest leading-none mb-3">
                                                <User className="w-3 h-3" /> Asset Owner
                                            </div>
                                            <p className="text-sm font-black text-slate-900 leading-none">IT Director</p>
                                        </div>
                                        <div className="ent-card p-5 bg-slate-50/50 border-slate-100">
                                            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 mt-1 uppercase tracking-widest leading-none mb-3">
                                                <Cpu className="w-3 h-3" /> Tech Owner
                                            </div>
                                            <p className="text-sm font-black text-slate-900 leading-none">SysAdmin Nucleus</p>
                                        </div>
                                    </div>
                                </section>

                                {/* Location Details */}
                                <section className="space-y-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <MapPin className="w-4 h-4 text-blue-600" />
                                        <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Physical Node Positioning</h3>
                                    </div>
                                    <div className="space-y-4">
                                        {[
                                            { label: 'Primary Site', value: selectedAsset?.branchName },
                                            { label: 'Floor / Wing', value: '4th Floor / East Wing' },
                                            { label: 'Sub-Location', value: 'Server Rack A-12' },
                                            { label: 'Usage Type', value: 'Mainline Infrastructure' },
                                        ].map(detail => (
                                            <div key={detail.label} className="flex items-center justify-between py-3 border-b border-slate-50">
                                                <span className="text-[12px] font-bold text-slate-500 uppercase tracking-tight">{detail.label}</span>
                                                <span className="text-[13px] font-black text-slate-900">{detail.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* Real-Time History */}
                                <section>
                                    <div className="flex items-center gap-2 mb-8">
                                        <Activity className="w-4 h-4 text-blue-600" />
                                        <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Cryptographic Lifecycle Ledger</h3>
                                    </div>
                                    <div className="space-y-8 relative before:absolute before:inset-y-0 before:left-3 before:w-px before:bg-slate-100">
                                        {(history?.length ?? 0) > 0 ? history?.map((log) => (
                                            <div key={log.id} className="relative flex gap-8 pl-10">
                                                <div className="absolute left-0 w-6 h-6 rounded-lg bg-white border-2 border-slate-200 flex items-center justify-center z-10">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-[13px] font-black text-slate-900 uppercase tracking-tight">{log.eventType}</span>
                                                        <span className="text-[10px] font-black text-slate-400 tabular-nums uppercase">{new Date(log.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                    <p className="text-[12px] text-slate-500 font-bold mt-1 leading-snug">{log.description}</p>
                                                    <div className="mt-2 text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] bg-blue-50 px-2 py-1 rounded w-fit border border-blue-100">
                                                        Author: System Administrator
                                                    </div>
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="py-6 text-center text-slate-400 font-bold text-[11px] uppercase tracking-widest bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                                No Lifecycle Data Sequenced
                                            </div>
                                        )}
                                    </div>
                                </section>
                            </div>

                            {/* Drawer Footer */}
                            <div className="p-10 border-t border-slate-100 bg-slate-50 flex items-center gap-4">
                                <button className="flex-1 h-12 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-blue-600 transition-all shadow-xl shadow-slate-900/10">Authorize Transfer</button>
                                <button className="flex-1 h-12 bg-white border border-slate-200 text-slate-900 text-xs font-black uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all">Log Maintenance</button>
                                <button className="w-12 h-12 flex items-center justify-center bg-white border border-slate-200 rounded-xl text-red-600 hover:bg-red-50 hover:border-red-200 transition-all group">
                                    <XCircle className="w-6 h-6 group-active:scale-95" />
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default AssetsList;
