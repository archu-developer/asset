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
    History,
    Shield
} from 'lucide-react';
import { useGetAssetsQuery } from '../../store/api/assetApiSlice';

const AssetsList = () => {
    const { data: assets, isLoading } = useGetAssetsQuery();
    const [selectedAsset, setSelectedAsset] = React.useState<any>(null);
    const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);

    const getStatusBadge = (status: string | number) => {
        // Handle numeric or string status
        const s = typeof status === 'number' ? (status === 0 ? 'active' : 'maintenance') : status.toLowerCase();
        switch (s) {
            case 'active': return <span className="ent-badge ent-badge-green">Operational</span>;
            case 'maintenance': return <span className="ent-badge ent-badge-orange">In Repair</span>;
            case 'decommissioned': return <span className="ent-badge ent-badge-red">Offline</span>;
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

    const handleInitialize = () => {
        console.log('Initializing new asset orchestration...');
    };

    const handleExport = () => {
        console.log('Generating high-fidelity asset dataset (CSV)...');
    };

    return (
        <div className="space-y-8 animate-fade-in relative">
            {/* Action Hub */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Enterprise Asset Ledger</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Shield className="w-3.5 h-3.5 text-blue-600" />
                        Authenticated Registry / Live Inventory Node
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleExport}
                        className="btn-secondary h-11 px-5 group"
                    >
                        <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                        Export Dataset
                    </button>
                    <button
                        onClick={handleInitialize}
                        className="btn-primary h-11 shadow-blue-500/20 px-6 group"
                    >
                        <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                        Initialize New Asset
                    </button>
                </div>
            </div>

            {/* Intelligent Filter Matrix */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by Asset ID, Serial, or Node Name..."
                        className="ent-input pl-11 h-12 bg-white border-transparent focus:border-blue-500 shadow-sm"
                    />
                </div>
                <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
                    <button className="flex items-center gap-2 h-12 px-4 bg-white border border-slate-200 rounded-lg text-xs font-black text-slate-600 uppercase tracking-widest hover:border-blue-500 transition-colors">
                        <Filter className="w-3.5 h-3.5" /> Filter Matrix
                    </button>
                    <div className="flex bg-white p-1 rounded-lg border border-slate-200">
                        <button className="p-2 bg-slate-100 rounded-md text-blue-600"><Monitor className="w-4 h-4" /></button>
                        <button className="p-2 text-slate-400 hover:text-slate-600"><History className="w-4 h-4" /></button>
                    </div>
                </div>
            </div>

            {/* Data Grid Elevation */}
            {!isLoading && assets?.length === 0 ? (
                <div className="ent-card p-12 flex flex-col items-center justify-center text-center space-y-6 border-dashed border-2 border-slate-200 bg-slate-50/50">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg border border-slate-100 mb-2">
                        <Server className="w-10 h-10 text-slate-300" />
                    </div>
                    <div className="max-w-md space-y-2">
                        <h3 className="text-lg font-black text-slate-900">No Assets Initialized</h3>
                        <p className="text-slate-500 font-medium">The asset ledger is currently empty. Initialize your first asset to begin tracking inventory nodes.</p>
                    </div>
                    <button
                        onClick={handleInitialize}
                        className="btn-primary h-10 px-6"
                    >
                        Initialize System
                    </button>
                </div>
            ) : (
                <div className="ent-table-container">
                    <table className="ent-table">
                        <thead>
                            <tr>
                                <th className="w-[180px]">Registry ID</th>
                                <th>Node Description</th>
                                <th>Operational Status</th>
                                <th>Financial Metric</th>
                                <th>Assigned Authority</th>
                                <th className="text-right">Intelligence</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                [1, 2, 3, 4, 5].map((i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={6} className="h-20 bg-slate-50/50" />
                                    </tr>
                                ))
                            ) : (
                                assets?.map((asset: any) => (
                                    <tr key={asset.id} onClick={() => handleAssetClick(asset)} className="group cursor-pointer">
                                        <td>
                                            <span className="font-mono text-[12px] font-black text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100 uppercase">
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
                                                <span className="text-[14px] font-black text-slate-900">${asset.purchaseCost?.toLocaleString() || '0'}</span>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Book Value</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center text-[10px] font-black text-indigo-600 border border-indigo-100">SA</div>
                                                <span className="text-sm font-bold text-slate-700">{asset.currentEmployeeName || 'Unassigned'}</span>
                                            </div>
                                        </td>
                                        <td className="text-right">
                                            <button className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all">
                                                <ChevronRight className="w-5 h-5 text-slate-400" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Asset Intelligence Drawer */}
            {isDrawerOpen && (
                <>
                    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-[60] animate-in fade-in duration-300" onClick={() => setIsDrawerOpen(false)} />
                    <div className="fixed top-0 right-0 bottom-0 w-full max-w-lg bg-white shadow-2xl z-[70] transform transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] animate-in slide-in-from-right overflow-y-auto">
                        <div className="h-full flex flex-col">
                            {/* Drawer Header */}
                            <div className="p-8 border-b border-slate-100 bg-[#020617] text-white relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
                                <div className="flex items-center justify-between relative z-10 mb-8">
                                    <div className="px-3 py-1 bg-blue-600 rounded text-[10px] font-black uppercase tracking-widest">Asset Details</div>
                                    <button onClick={() => setIsDrawerOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>
                                <div className="flex items-center gap-6 relative z-10">
                                    <div className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-2xl">
                                        <QrCode className="w-10 h-10 text-white" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black tracking-tight">{selectedAsset?.name}</h2>
                                        <p className="text-blue-400 font-black uppercase tracking-[0.2em] text-[11px] mt-1">{selectedAsset?.assetCode}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Drawer Body */}
                            <div className="p-8 flex-1 space-y-10">
                                <section>
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Core Telemetry</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="ent-card p-4 bg-slate-50/50">
                                            <p className="text-[10px] font-bold text-slate-500 uppercase">Operational Status</p>
                                            <div className="mt-2">{getStatusBadge(selectedAsset?.status)}</div>
                                        </div>
                                        <div className="ent-card p-4 bg-slate-50/50">
                                            <p className="text-[10px] font-bold text-slate-500 uppercase">Asset Condition</p>
                                            <p className="text-sm font-black text-slate-900 mt-2 uppercase tracking-wide">Pristine / Excellent</p>
                                        </div>
                                    </div>
                                </section>

                                <section className="space-y-4">
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Provenance Tracking</h3>
                                    <div className="space-y-4">
                                        {[
                                            { label: 'Manufacturer Node', value: 'Quantum Synergies Inc.' },
                                            { label: 'Deployment Date', value: 'January 14, 2026' },
                                            { label: 'Warranty Expiration', value: 'January 14, 2028' },
                                            { label: 'Regional Node', value: selectedAsset?.branchName },
                                        ].map(detail => (
                                            <div key={detail.label} className="flex items-center justify-between py-3 border-b border-slate-50">
                                                <span className="text-[12px] font-bold text-slate-500">{detail.label}</span>
                                                <span className="text-[13px] font-black text-slate-900">{detail.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                <section>
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Lifecycle Timeline</h3>
                                    <div className="space-y-6">
                                        {[
                                            { event: 'Registry Initialized', time: 'Jan 14, 2026', desc: 'Secure blockchain signature generated.' },
                                            { event: 'Assigned to Node B', time: 'Jan 16, 2026', desc: 'Hardware transit protocol finalized.' },
                                        ].map((log, i) => (
                                            <div key={i} className="flex gap-4">
                                                <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 ring-4 ring-blue-100 shrink-0" />
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[12px] font-black text-slate-900">{log.event}</span>
                                                        <span className="text-[10px] font-bold text-slate-400">{log.time}</span>
                                                    </div>
                                                    <p className="text-[12px] text-slate-500 font-medium mt-0.5">{log.desc}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            </div>

                            {/* Drawer Footer */}
                            <div className="p-8 border-t border-slate-100 bg-slate-50 flex items-center gap-4">
                                <button className="flex-1 btn-primary">Edit Intelligence</button>
                                <button className="w-12 h-12 flex items-center justify-center bg-white border border-slate-200 rounded-lg text-red-600 hover:bg-red-50 hover:border-red-200 transition-all active:scale-95 shadow-sm">
                                    <XCircle className="w-6 h-6" />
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
