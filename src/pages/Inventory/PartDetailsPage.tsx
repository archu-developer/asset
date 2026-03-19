import React, { useState } from 'react';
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
    ChevronDown,
    X,
    Calendar,
    Save,
    History,
} from 'lucide-react';
import {
    useGetPartByIdQuery,
    useGetInventoryHistoryQuery,
    useDeleteAssetMasterMutation,
} from '../../store/api/inventoryApiSlice';
import {
    useGetAssetUnitsQuery,
    useGetAssetUnitDetailQuery,
    useUpdateAssetUnitInsuranceMutation,
} from '../../store/api/assetLifecycleApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { useGetInventoryValuationQuery } from '../../store/api/inventoryFinancialsApiSlice';
import ConfirmationModal from '../../components/ConfirmationModal';
import { useToast } from '../../context/ToastContext';

// ── Expanded row: fetches full detail (history) for the unit ──
const ExpandedUnitDetail = ({
    unit,
    onEdit,
    fmtDate,
}: {
    unit: any;
    onEdit: (u: any) => void;
    fmtDate: (d: string | null | undefined) => string;
}) => {
    const { data: detail, isLoading } = useGetAssetUnitDetailQuery(unit.id);

    if (isLoading) return (
        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 py-4 pl-2">
            <Loader2 className="w-3 h-3 animate-spin" /> Loading details...
        </div>
    );

    const src = detail ?? unit;

    return (
        <div className="bg-emerald-50/50 rounded-xl border border-emerald-100 p-5 space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5 text-emerald-600" />
                    <h4 className="text-[10px] font-black text-emerald-800 uppercase tracking-[0.2em]">
                        Insurance & Warranty / {unit.serialNumber}
                    </h4>
                </div>
                <button
                    onClick={() => onEdit(unit)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-emerald-200 rounded-lg text-[9px] font-black text-emerald-700 hover:bg-emerald-50 transition-colors uppercase tracking-widest"
                >
                    <Edit className="w-3 h-3" /> Edit
                </button>
            </div>

            {/* Current insurance + warranty */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Current Insurance</p>
                    {src.insurancePolicyNumber ? (
                        <div className="p-3 bg-white rounded-lg border border-emerald-100">
                            <p className="text-[11px] font-black text-slate-900">{src.insuranceProvider || 'N/A'}</p>
                            <p className="text-[10px] font-mono text-primary-600">#{src.insurancePolicyNumber}</p>
                            <p className="text-[9px] text-slate-500 mt-1">
                                {fmtDate(src.insuranceStartDate)} → {fmtDate(src.insuranceEndDate)}
                            </p>
                        </div>
                    ) : (
                        <p className="text-[10px] text-slate-400 font-bold">Not Insured</p>
                    )}
                </div>
                <div>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Current Warranty</p>
                    {src.warrantyEndDate ? (
                        <div className="p-3 bg-white rounded-lg border border-blue-100">
                            <p className="text-[11px] font-black text-slate-900">{src.warrantyProvider || 'Standard Warranty'}</p>
                            <p className="text-[9px] text-slate-500 mt-1">
                                {fmtDate(src.warrantyStartDate)} → {fmtDate(src.warrantyEndDate)}
                            </p>
                        </div>
                    ) : (
                        <p className="text-[10px] text-slate-400 font-bold">No Warranty</p>
                    )}
                </div>
            </div>

            {/* Insurance History */}
            {detail && detail.insuranceHistories?.length > 0 && (
                <div>
                    <div className="flex items-center gap-1.5 mb-2">
                        <History className="w-3 h-3 text-slate-400" />
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Insurance History</p>
                    </div>
                    <div className="space-y-2">
                        {detail.insuranceHistories.map((h: any) => (
                            <div key={h.id} className="p-3 bg-white rounded-lg border border-slate-100 flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-[10px] font-black text-slate-700">{h.insuranceProvider || 'N/A'}</p>
                                    {h.insurancePolicyNumber && (
                                        <p className="text-[9px] font-mono text-primary-500">#{h.insurancePolicyNumber}</p>
                                    )}
                                    <p className="text-[9px] text-slate-400 mt-0.5">
                                        {fmtDate(h.insuranceStartDate)} → {fmtDate(h.insuranceEndDate)}
                                    </p>
                                    {h.remarks && <p className="text-[8px] text-slate-400 italic mt-0.5">{h.remarks}</p>}
                                </div>
                                <span className="text-[8px] font-black text-slate-400 whitespace-nowrap">
                                    Archived {fmtDate(h.archivedAt)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Warranty History */}
            {detail && detail.warrantyHistories?.length > 0 && (
                <div>
                    <div className="flex items-center gap-1.5 mb-2">
                        <History className="w-3 h-3 text-slate-400" />
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Warranty History</p>
                    </div>
                    <div className="space-y-2">
                        {detail.warrantyHistories.map((h: any) => (
                            <div key={h.id} className="p-3 bg-white rounded-lg border border-slate-100 flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-[10px] font-black text-slate-700">{h.warrantyProvider || 'N/A'}</p>
                                    <p className="text-[9px] text-slate-400 mt-0.5">
                                        {fmtDate(h.warrantyStartDate)} → {fmtDate(h.warrantyEndDate)}
                                    </p>
                                    {h.remarks && <p className="text-[8px] text-slate-400 italic mt-0.5">{h.remarks}</p>}
                                </div>
                                <span className="text-[8px] font-black text-slate-400 whitespace-nowrap">
                                    Archived {fmtDate(h.archivedAt)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

const PartDetailsPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { addToast } = useToast();
    const assetId = parseInt(id || '0');

    const { data: asset, isLoading: isPartLoading } = useGetPartByIdQuery(assetId);
    const { data: history, isLoading: isHistoryLoading } = useGetInventoryHistoryQuery({ assetMasterId: assetId });
    const { data: valuation } = useGetInventoryValuationQuery(assetId);
    const [deleteAssetMaster] = useDeleteAssetMasterMutation();
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [expandedUnitId, setExpandedUnitId] = useState<number | null>(null);

    // Use AssetUnit (new lifecycle system) filtered by this asset master
    const { data: assetUnits, isLoading: isAssetsLoading } = useGetAssetUnitsQuery({ assetMasterId: assetId });
    const { data: branches } = useGetBranchesQuery();
    const [updateInsurance, { isLoading: isSavingInsurance }] = useUpdateAssetUnitInsuranceMutation();

    // Insurance/warranty edit modal state
    const [editUnitId, setEditUnitId] = useState<number | null>(null);
    const [editForm, setEditForm] = useState({
        insuranceProvider: '',
        insurancePolicyNumber: '',
        insuranceStartDate: '',
        insuranceEndDate: '',
        warrantyProvider: '',
        warrantyStartDate: '',
        warrantyEndDate: '',
    });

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

    const openEditModal = (unit: any) => {
        setEditUnitId(unit.id);
        setEditForm({
            insuranceProvider: unit.insuranceProvider || '',
            insurancePolicyNumber: unit.insurancePolicyNumber || '',
            insuranceStartDate: unit.insuranceStartDate ? new Date(unit.insuranceStartDate).toISOString().split('T')[0] : '',
            insuranceEndDate: unit.insuranceEndDate ? new Date(unit.insuranceEndDate).toISOString().split('T')[0] : '',
            warrantyProvider: unit.warrantyProvider || '',
            warrantyStartDate: unit.warrantyStartDate ? new Date(unit.warrantyStartDate).toISOString().split('T')[0] : '',
            warrantyEndDate: unit.warrantyEndDate ? new Date(unit.warrantyEndDate).toISOString().split('T')[0] : '',
        });
    };

    const handleSaveInsurance = async () => {
        if (!editUnitId) return;
        try {
            await updateInsurance({
                id: editUnitId,
                insuranceProvider: editForm.insuranceProvider || null,
                insurancePolicyNumber: editForm.insurancePolicyNumber || null,
                insuranceStartDate: editForm.insuranceStartDate || null,
                insuranceEndDate: editForm.insuranceEndDate || null,
                warrantyProvider: editForm.warrantyProvider || null,
                warrantyStartDate: editForm.warrantyStartDate || null,
                warrantyEndDate: editForm.warrantyEndDate || null,
            }).unwrap();
            addToast('Insurance & warranty updated successfully', 'success');
            setEditUnitId(null);
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to update insurance', 'error');
        }
    };

    const fmtDate = (d: string | null | undefined) =>
        d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A';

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
                                {assetUnits?.length || 0} Units Registered
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-separate border-spacing-y-2">
                                <thead>
                                    <tr className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">
                                        <th className="px-4 py-2">Serial Number</th>
                                        <th className="px-4 py-2">Warranty</th>
                                        <th className="px-4 py-2">Insurance</th>
                                        <th className="px-4 py-2">Location</th>
                                        <th className="px-4 py-2">Status</th>
                                        <th className="px-4 py-2 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {isAssetsLoading ? (
                                        <tr>
                                            <td colSpan={6} className="py-8 text-center">
                                                <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                    <Loader2 className="w-4 h-4 animate-spin" /> Fetching Asset Ledger...
                                                </div>
                                            </td>
                                        </tr>
                                    ) : assetUnits?.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="py-12 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No Serialized Units Found</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        assetUnits?.map((unit: any) => (
                                            <React.Fragment key={unit.id}>
                                                <tr
                                                    className={`group transition-colors cursor-pointer ${expandedUnitId === unit.id ? 'bg-primary-50/40' : 'hover:bg-slate-50'}`}
                                                    onClick={() => setExpandedUnitId(expandedUnitId === unit.id ? null : unit.id)}
                                                >
                                                    <td className="px-4 py-4 bg-slate-50/50 rounded-l-xl border-l border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-mono text-[10px] font-black text-primary-500">
                                                                {unit.id.toString().padStart(3, '0')}
                                                            </div>
                                                            <div>
                                                                <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{unit.serialNumber}</p>
                                                                <p className="text-[9px] font-bold text-slate-500 font-mono italic">UNIT-ID: {unit.id}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 bg-slate-50/50 border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                        <div className="space-y-1">
                                                            <p className="text-[10px] font-black text-slate-800 uppercase tracking-tight">{unit.warrantyProvider || 'Standard Warranty'}</p>
                                                            <p className="text-[9px] font-bold text-slate-500">
                                                                Exp: {unit.warrantyEndDate ? fmtDate(unit.warrantyEndDate) : 'N/A'}
                                                            </p>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 bg-slate-50/50 border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                        <div className="space-y-1">
                                                            <p className="text-[10px] font-black text-slate-800 uppercase tracking-tight">
                                                                {unit.insuranceProvider || 'Not Insured'}
                                                            </p>
                                                            <p className="text-[9px] font-bold text-slate-500 font-mono">
                                                                {unit.insurancePolicyNumber ? `#${unit.insurancePolicyNumber}` : '—'}
                                                            </p>
                                                            {unit.insuranceEndDate && (
                                                                <p className="text-[8px] font-bold text-slate-400 uppercase">
                                                                    Exp: {fmtDate(unit.insuranceEndDate)}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 bg-slate-50/50 border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                        <span className="text-[9px] font-black bg-white border border-slate-200 px-2.5 py-1 rounded-md text-slate-700 uppercase tracking-tighter shadow-sm">
                                                            {unit.branchName || getBranchName(unit.branchId)}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-4 bg-slate-50/50 border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                                                            unit.status === 'Available' ? 'bg-emerald-100 text-emerald-700' :
                                                            unit.status === 'Assigned' ? 'bg-blue-100 text-blue-700' :
                                                            unit.status === 'Retired' ? 'bg-red-100 text-red-700' :
                                                            'bg-slate-100 text-slate-600'
                                                        }`}>{unit.status}</span>
                                                    </td>
                                                    <td className="px-4 py-4 bg-slate-50/50 rounded-r-xl border-r border-y border-slate-100 group-hover:bg-white group-hover:border-primary-100 text-right transition-all">
                                                        <div className="flex justify-end items-center gap-1">
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); openEditModal(unit); }}
                                                                className="p-2 hover:bg-primary-50 rounded-lg text-slate-400 hover:text-primary-600 transition-colors"
                                                                title="Edit Insurance & Warranty"
                                                            >
                                                                <Edit className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); navigate(`/lifecycle/asset-units/${unit.id}`); }}
                                                                className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
                                                                title="View Full Detail"
                                                            >
                                                                <Activity className="w-4 h-4" />
                                                            </button>
                                                            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${expandedUnitId === unit.id ? 'rotate-180 text-emerald-600' : ''}`} />
                                                        </div>
                                                    </td>
                                                </tr>
                                                {expandedUnitId === unit.id && (
                                                    <tr key={`expanded-${unit.id}`}>
                                                        <td colSpan={6} className="px-4 pb-4">
                                                            <ExpandedUnitDetail
                                                                unit={unit}
                                                                onEdit={openEditModal}
                                                                fmtDate={fmtDate}
                                                            />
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

            {/* Insurance / Warranty Edit Modal */}
            {editUnitId !== null && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-[2rem] p-8 w-full max-w-lg shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <Shield className="w-5 h-5 text-primary-500" />
                                <h2 className="text-[13px] font-black text-slate-900 uppercase tracking-tight">Edit Insurance & Warranty</h2>
                            </div>
                            <button onClick={() => setEditUnitId(null)}
                                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
                                <X className="w-4 h-4 text-slate-600" />
                            </button>
                        </div>

                        <div className="space-y-5">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2">Insurance</p>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">Provider</label>
                                    <input type="text" value={editForm.insuranceProvider}
                                        onChange={e => setEditForm(f => ({ ...f, insuranceProvider: e.target.value }))}
                                        placeholder="e.g. LIC, HDFC..."
                                        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                </div>
                                <div>
                                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">Policy Number</label>
                                    <input type="text" value={editForm.insurancePolicyNumber}
                                        onChange={e => setEditForm(f => ({ ...f, insurancePolicyNumber: e.target.value }))}
                                        placeholder="POL-XXXXX"
                                        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300 font-mono uppercase" />
                                </div>
                                <div>
                                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">Start Date</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                                        <input type="date" value={editForm.insuranceStartDate}
                                            onChange={e => setEditForm(f => ({ ...f, insuranceStartDate: e.target.value }))}
                                            className="w-full border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">End Date</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                                        <input type="date" value={editForm.insuranceEndDate}
                                            onChange={e => setEditForm(f => ({ ...f, insuranceEndDate: e.target.value }))}
                                            className="w-full border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                    </div>
                                </div>
                            </div>

                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2 mt-2">Warranty</p>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">Warranty Provider</label>
                                    <input type="text" value={editForm.warrantyProvider}
                                        onChange={e => setEditForm(f => ({ ...f, warrantyProvider: e.target.value }))}
                                        placeholder="e.g. Manufacturer, Dell, HP..."
                                        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                </div>
                                <div>
                                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">Start Date</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                                        <input type="date" value={editForm.warrantyStartDate}
                                            onChange={e => setEditForm(f => ({ ...f, warrantyStartDate: e.target.value }))}
                                            className="w-full border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">End Date</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                                        <input type="date" value={editForm.warrantyEndDate}
                                            onChange={e => setEditForm(f => ({ ...f, warrantyEndDate: e.target.value }))}
                                            className="w-full border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button onClick={handleSaveInsurance} disabled={isSavingInsurance}
                                className="flex-1 py-3 bg-primary-500 hover:bg-primary-600 text-white text-[11px] font-black uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                                {isSavingInsurance ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                {isSavingInsurance ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button onClick={() => setEditUnitId(null)}
                                className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-black uppercase tracking-widest rounded-xl transition-colors">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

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
