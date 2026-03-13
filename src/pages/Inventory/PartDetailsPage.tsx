import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Activity,
    ArrowLeft,
    IndianRupee,
    QrCode,
    Settings,
    Shield,
    Edit,
    Trash2,
    Loader2,
    ChevronDown
} from 'lucide-react';
import {
    useGetPartByIdQuery,
    useGetInventoryHistoryQuery,
    useDeleteAssetMasterMutation,
    useGetAssetUnitsQuery
} from '../../store/api/inventoryApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { useGetInventoryValuationQuery } from '../../store/api/inventoryFinancialsApiSlice';
import { useState } from 'react';
import ConfirmationModal from '../../components/ConfirmationModal';

const PartDetailsPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const assetId = parseInt(id || '0');

    const { data: asset, isLoading: isPartLoading } = useGetPartByIdQuery(assetId);
    const { data: history, isLoading: isHistoryLoading } = useGetInventoryHistoryQuery({ assetMasterId: assetId });
    const { data: valuation } = useGetInventoryValuationQuery(assetId);
    const [deleteAssetMaster] = useDeleteAssetMasterMutation();
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [expandedUnitId, setExpandedUnitId] = useState<number | null>(null);

    const { data: assets, isLoading: isAssetsLoading } = useGetAssetUnitsQuery(assetId);
    const { data: branches } = useGetBranchesQuery();

    const getBranchName = (id: number) => {
        return branches?.find(b => b.id === id)?.name || `Branch #${id}`;
    };

    const handleDelete = async () => {
        try {
            await deleteAssetMaster(assetId).unwrap();
            navigate('/inventory');
        } catch (err) {
            console.error('Failed to delete asset:', err);
            alert('Failed to delete asset. It might be in use by stock or invoices.');
        } finally {
            setIsDeleteModalOpen(false);
        }
    };

    if (isPartLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-700">Synchronizing Asset Metadata...</div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header / Nav */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <button
                        onClick={() => navigate('/inventory')}
                        className="flex items-center gap-2 text-slate-800 hover:text-primary-500 transition-colors font-bold text-xs uppercase tracking-widest mb-4"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Catalog
                    </button>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">{asset?.assetName}</h1>
                    <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-primary-500" />
                        Master Resource Ledger / Asset Intelligence Node
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate(`/inventory/edit/${assetId}`)}
                        className="flex items-center gap-2 h-11 px-6 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-950 uppercase tracking-widest hover:border-primary-500 transition-colors"
                    >
                        <Edit className="w-4 h-4" /> Edit Master
                    </button>
                    <button
                        onClick={() => setIsDeleteModalOpen(true)}
                        className="flex items-center gap-2 h-11 px-6 bg-white border border-red-200 rounded-xl text-xs font-black text-red-600 uppercase tracking-widest hover:bg-red-50 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" /> Delete
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Specs & Financials */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Identity Card */}
                    <div className="bg-[#020617] rounded-[2rem] p-10 text-white relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
                        <div className="flex items-center gap-8 relative z-10">
                            <div className="w-24 h-24 rounded-3xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-2xl">
                                <QrCode className="w-12 h-12 text-white" />
                            </div>
                            <div>
                                <span className="text-primary-400 font-mono font-black uppercase tracking-[0.2em] text-[12px]">{asset?.assetNumber}</span>
                                <h2 className="text-3xl font-black tracking-tight mt-1">{asset?.assetName}</h2>
                                <p className="text-[11px] text-slate-700 font-bold uppercase tracking-widest mt-2">{asset?.category?.name} / Compatible: {asset?.compatibleModels}</p>
                            </div>
                        </div>
                    </div>

                    {/* Financial Intelligence */}
                    <section className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm">
                        <div className="flex items-center gap-2 mb-8">
                            <IndianRupee className="w-4 h-4 text-emerald-600" />
                            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Financial Intelligence</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="ent-card p-8 bg-emerald-50/50 border-emerald-100">
                                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-2">Network Valuation (Total)</p>
                                <p className="text-3xl font-black text-slate-950 tabular-nums">
                                    {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(valuation?.inventoryValue || 0)}
                                </p>
                                <p className="text-[10px] text-slate-800 mt-2 font-bold italic">Total retail value based on Global Quantity × MSRP</p>
                            </div>
                            <div className="ent-card p-8 bg-slate-50/50 border-slate-100">
                                <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">MSRP / Unit Cost (WAC)</p>
                                <p className="text-3xl font-black text-slate-950 tabular-nums">
                                    {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(asset?.sellingPrice || 0)}
                                </p>
                                <p className="text-[10px] text-slate-500 mt-2 font-bold italic">
                                    Cost: {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(asset?.weightedAverageCost || 0)}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Technical Specs */}
                    <section className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm text-slate-800">
                        <div className="flex items-center gap-2 mb-8">
                            <Settings className="w-4 h-4 text-primary-500" />
                            <h3 className="text-[11px] font-black uppercase tracking-[0.2em]">Technical Data</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="ent-card p-6 bg-slate-50 border-slate-100">
                                <div className="text-[10px] font-black text-slate-700 uppercase tracking-widest mb-2">Internal ID</div>
                                <p className="text-sm font-black font-mono tracking-tight">PM-{asset?.id?.toString().padStart(5, '0')}</p>
                            </div>
                            <div className="ent-card p-6 bg-slate-50 border-slate-100">
                                <div className="text-[10px] font-black text-slate-700 uppercase tracking-widest mb-2">Reorder Point</div>
                                <p className="text-sm font-black tracking-tight">Automatic</p>
                            </div>
                            <div className="ent-card p-6 bg-slate-50 border-slate-100">
                                <div className="text-[10px] font-black text-slate-700 uppercase tracking-widest mb-2">Min. Stock</div>
                                <p className="text-sm font-black tracking-tight">{asset?.minimumStockLevel || 10} Units</p>
                            </div>
                        </div>
                    </section>

                    {/* Serialized Units Table */}
                    <section className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-2">
                                <Activity className="w-4 h-4 text-primary-500" />
                                <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Serialized Asset Units</h3>
                            </div>
                            <span className="text-[10px] font-black bg-slate-100 text-slate-600 px-3 py-1 rounded-full uppercase tracking-widest">
                                {assets?.length || 0} Units Registered
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-separate border-spacing-y-2">
                                <thead>
                                    <tr className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">
                                        <th className="px-4 py-2">Serial Number</th>
                                        <th className="px-4 py-2">Warranty Details</th>
                                        <th className="px-4 py-2">Insurance Protocol</th>
                                        <th className="px-4 py-2">Location</th>
                                        <th className="px-4 py-2 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {isAssetsLoading ? (
                                        <tr>
                                            <td colSpan={4} className="py-8 text-center">
                                                <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                    <Loader2 className="w-4 h-4 animate-spin" /> Fetching Asset Ledger...
                                                </div>
                                            </td>
                                        </tr>
                                    ) : assets?.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="py-12 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No Serialized Units Found</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        assets?.map((asset: any) => (
                                            <React.Fragment key={asset.id}>
                                            <tr className="group hover:bg-slate-50 transition-colors">
                                                <td className="px-4 py-4 bg-slate-50/50 rounded-l-xl border-l border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-mono text-[10px] font-black text-primary-500">
                                                            {asset.id.toString().padStart(3, '0')}
                                                        </div>
                                                        <div>
                                                            <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{asset.serialNumber}</p>
                                                            <p className="text-[9px] font-bold text-slate-500 font-mono italic">UNIT-ID: {asset.id}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 bg-slate-50/50 border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                    <div className="space-y-1">
                                                        <p className="text-[10px] font-black text-slate-800 uppercase tracking-tight">Standard Warranty</p>
                                                        <p className="text-[9px] font-bold text-slate-500">
                                                            Exp: {asset.warrantyEndDate ? new Date(asset.warrantyEndDate).toLocaleDateString() : 'N/A'}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 bg-slate-50/50 border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                    <div className="space-y-1">
                                                        <p className="text-[10px] font-black text-slate-800 uppercase tracking-tight">Active Policy</p>
                                                        <p className="text-[9px] font-bold text-slate-500 font-mono">
                                                            {asset.insurancePolicyNumber ? `#${asset.insurancePolicyNumber}` : 'NOT INSURED'}
                                                        </p>
                                                        {asset.insuranceEndDate && (
                                                            <p className="text-[8px] font-bold text-slate-400 uppercase">
                                                                Exp: {new Date(asset.insuranceEndDate).toLocaleDateString()}
                                                            </p>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 bg-slate-50/50 border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                    <span className="text-[9px] font-black bg-white border border-slate-200 px-2.5 py-1 rounded-md text-slate-700 uppercase tracking-tighter shadow-sm group-hover:border-primary-200 group-hover:text-primary-600 transition-colors">
                                                        {getBranchName(asset.branchId)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4 bg-slate-50/50 rounded-r-xl border-r border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 text-right transition-all">
                                                    <div className="flex justify-end items-center gap-1">
                                                        <button
                                                            onClick={() => navigate(`/inventory/asset/edit/${asset.id}`)}
                                                            className="p-2 hover:bg-primary-50 rounded-lg text-slate-400 hover:text-primary-600 transition-colors"
                                                            title="Edit Asset Details"
                                                        >
                                                            <Edit className="w-4 h-4" />
                                                        </button>
                                                        {((asset.insuranceHistories?.length || 0) > 0 || (asset.warrantyHistories?.length || 0) > 0 || asset.insurancePolicyNumber) && (
                                                            <button
                                                                onClick={() => setExpandedUnitId(expandedUnitId === asset.id ? null : asset.id)}
                                                                className="p-2 hover:bg-emerald-50 rounded-lg text-slate-400 hover:text-emerald-600 transition-colors"
                                                                title="View Insurance Details"
                                                            >
                                                                <ChevronDown className={`w-4 h-4 transition-transform ${expandedUnitId === asset.id ? 'rotate-180' : ''}`} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                            {expandedUnitId === asset.id && (
                                                <tr key={`expanded-${asset.id}`}>
                                                    <td colSpan={5} className="px-4 pb-4">
                                                        <div className="bg-emerald-50/50 rounded-xl border border-emerald-100 p-5">
                                                            <div className="flex items-center gap-2 mb-4">
                                                                <Shield className="w-3.5 h-3.5 text-emerald-600" />
                                                                <h4 className="text-[10px] font-black text-emerald-800 uppercase tracking-[0.2em]">Insurance & Warranty Details / {asset.serialNumber}</h4>
                                                            </div>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                                <div>
                                                                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Current Insurance</p>
                                                                    {asset.insurancePolicyNumber ? (
                                                                        <div className="p-3 bg-white rounded-lg border border-emerald-100">
                                                                            <p className="text-[11px] font-black text-slate-900">{asset.insuranceProvider || 'N/A'}</p>
                                                                            <p className="text-[10px] font-mono text-primary-600">#{asset.insurancePolicyNumber}</p>
                                                                            <p className="text-[9px] text-slate-500 mt-1">
                                                                                {asset.insuranceStartDate ? new Date(asset.insuranceStartDate).toLocaleDateString() : 'N/A'} → {asset.insuranceEndDate ? new Date(asset.insuranceEndDate).toLocaleDateString() : 'N/A'}
                                                                            </p>
                                                                        </div>
                                                                    ) : (
                                                                        <p className="text-[10px] text-slate-400 font-bold">Not Insured</p>
                                                                    )}
                                                                    {(asset.insuranceHistories?.length || 0) > 0 && (
                                                                        <div className="mt-3 space-y-2">
                                                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Insurance History</p>
                                                                            {asset.insuranceHistories.slice().sort((a: any, b: any) => new Date(b.archivedAt).getTime() - new Date(a.archivedAt).getTime()).map((h: any) => (
                                                                                <div key={h.id} className="p-3 bg-white rounded-lg border border-slate-100">
                                                                                    <div className="flex justify-between mb-1">
                                                                                        <span className="text-[10px] font-black text-slate-800">{h.insuranceProvider}</span>
                                                                                        <span className="text-[9px] text-slate-400">{new Date(h.archivedAt).toLocaleDateString()}</span>
                                                                                    </div>
                                                                                    <p className="text-[9px] font-mono text-primary-500">#{h.insurancePolicyNumber}</p>
                                                                                    <p className="text-[9px] text-slate-400">{h.insuranceStartDate ? new Date(h.insuranceStartDate).toLocaleDateString() : 'N/A'} - {h.insuranceEndDate ? new Date(h.insuranceEndDate).toLocaleDateString() : 'N/A'}</p>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div>
                                                                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Current Warranty</p>
                                                                    {asset.warrantyEndDate ? (
                                                                        <div className="p-3 bg-white rounded-lg border border-blue-100">
                                                                            <p className="text-[11px] font-black text-slate-900">{asset.warrantyProvider || 'Standard Warranty'}</p>
                                                                            <p className="text-[9px] text-slate-500 mt-1">
                                                                                {asset.warrantyStartDate ? new Date(asset.warrantyStartDate).toLocaleDateString() : 'N/A'} → {new Date(asset.warrantyEndDate).toLocaleDateString()}
                                                                            </p>
                                                                        </div>
                                                                    ) : (
                                                                        <p className="text-[10px] text-slate-400 font-bold">No Warranty</p>
                                                                    )}
                                                                    {(asset.warrantyHistories?.length || 0) > 0 && (
                                                                        <div className="mt-3 space-y-2">
                                                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Warranty History</p>
                                                                            {asset.warrantyHistories.slice().sort((a: any, b: any) => new Date(b.archivedAt).getTime() - new Date(a.archivedAt).getTime()).map((h: any) => (
                                                                                <div key={h.id} className="p-3 bg-white rounded-lg border border-slate-100">
                                                                                    <div className="flex justify-between mb-1">
                                                                                        <span className="text-[10px] font-black text-slate-800">{h.warrantyProvider}</span>
                                                                                        <span className="text-[9px] text-slate-400">{new Date(h.archivedAt).toLocaleDateString()}</span>
                                                                                    </div>
                                                                                    <p className="text-[9px] text-slate-400">{h.warrantyStartDate ? new Date(h.warrantyStartDate).toLocaleDateString() : 'N/A'} - {h.warrantyEndDate ? new Date(h.warrantyEndDate).toLocaleDateString() : 'N/A'}</p>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                            </React.Fragment>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>

                {/* Right Column: Transaction History */}
                <div className="space-y-8">
                    <section className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm h-full">
                        <div className="flex items-center gap-2 mb-10">
                            <Activity className="w-4 h-4 text-primary-500" />
                            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Stock Transaction Ledger</h3>
                        </div>
                        <div className="space-y-10 relative before:absolute before:inset-y-0 before:left-3 before:w-px before:bg-slate-100">
                            {isHistoryLoading ? (
                                <div className="text-[10px] font-black uppercase text-slate-700">Loading History...</div>
                            ) : (history?.length ?? 0) > 0 ? history?.map((log: any) => (
                                <div key={log.id} className="relative flex gap-8 pl-10">
                                    <div className="absolute left-0 w-6 h-6 rounded-lg bg-white border-2 border-slate-200 flex items-center justify-center z-10 transition-transform group-hover:scale-110">
                                        <div className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[13px] font-black text-slate-900 uppercase tracking-tight">{log.type}</span>
                                            <span className="text-[10px] font-black text-slate-700 tabular-nums uppercase">{new Date(log.transactionDate).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-[12px] text-slate-800 font-bold mt-1 leading-snug">{log.remarks}</p>
                                        <p className="text-[11px] text-primary-500 font-black mt-2 uppercase tracking-wider bg-primary-50 px-2 py-0.5 rounded-md inline-block">Qty Delta: {log.deltaQuantity > 0 ? '+' : ''}{log.deltaQuantity}</p>
                                    </div>
                                </div>
                            )) : (
                                <div className="py-12 text-center text-slate-700 font-bold text-[11px] uppercase tracking-widest bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                    No Transaction History Indexed
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </div>

            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                title="Delete Asset"
                message={`Are you sure you want to delete "${asset?.assetName}"? This will remove it from the global catalog and all associated stock records.`}
                confirmText="Permanently Delete"
            />
        </div>
    );
};

export default PartDetailsPage;
