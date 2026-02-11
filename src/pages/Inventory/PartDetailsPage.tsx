import { useParams, useNavigate } from 'react-router-dom';
import {
    Activity,
    ArrowLeft,
    IndianRupee,
    QrCode,
    Settings,
    Shield,
    Edit,
    Trash2
} from 'lucide-react';
import {
    useGetPartByIdQuery,
    useGetInventoryHistoryQuery,
    useDeletePartMasterMutation
} from '../../store/api/inventoryApiSlice';
import { useGetInventoryValuationQuery, useGetPartProfitMarginQuery } from '../../store/api/inventoryFinancialsApiSlice';
import { useState } from 'react';
import ConfirmationModal from '../../components/ConfirmationModal';

const PartDetailsPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const partId = parseInt(id || '0');

    const { data: part, isLoading: isPartLoading } = useGetPartByIdQuery(partId);
    const { data: history, isLoading: isHistoryLoading } = useGetInventoryHistoryQuery({ partMasterId: partId });
    const { data: valuation } = useGetInventoryValuationQuery(partId);
    const { data: margin } = useGetPartProfitMarginQuery(partId);
    const [deletePartMaster] = useDeletePartMasterMutation();
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const handleDelete = async () => {
        try {
            await deletePartMaster(partId).unwrap();
            navigate('/inventory');
        } catch (err) {
            console.error('Failed to delete part:', err);
            alert('Failed to delete part. It might be in use by stock or invoices.');
        } finally {
            setIsDeleteModalOpen(false);
        }
    };

    if (isPartLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Synchronizing Part Metadata...</div>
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
                        className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors font-bold text-xs uppercase tracking-widest mb-4"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Catalog
                    </button>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">{part?.partName}</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-blue-600" />
                        Master Resource Ledger / Part Intelligence Node
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate(`/inventory/edit/${partId}`)}
                        className="flex items-center gap-2 h-11 px-6 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-600 uppercase tracking-widest hover:border-blue-500 transition-colors"
                    >
                        <Edit className="w-4 h-4" /> Edit Master
                    </button>
                    <button
                        onClick={() => setIsDeleteModalOpen(true)}
                        className="flex items-center gap-2 h-11 px-6 bg-white border border-red-200 rounded-xl text-xs font-black text-red-600 uppercase tracking-widest hover:bg-red-50 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" /> Decommission
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Specs & Financials */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Identity Card */}
                    <div className="bg-[#020617] rounded-[2rem] p-10 text-white relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
                        <div className="flex items-center gap-8 relative z-10">
                            <div className="w-24 h-24 rounded-3xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-2xl">
                                <QrCode className="w-12 h-12 text-white" />
                            </div>
                            <div>
                                <span className="text-blue-400 font-mono font-black uppercase tracking-[0.2em] text-[12px]">{part?.partNumber}</span>
                                <h2 className="text-3xl font-black tracking-tight mt-1">{part?.partName}</h2>
                                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mt-2">{part?.category?.name} / Compatible: {part?.compatibleModels}</p>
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
                                <p className="text-3xl font-black text-slate-950 tabular-nums">₹{valuation?.inventoryValue?.toLocaleString() || '0.00'}</p>
                                <p className="text-[10px] text-slate-500 mt-2 font-bold italic">Based on WAC x Global Quantity</p>
                            </div>
                            <div className="ent-card p-8 bg-blue-50/50 border-blue-100">
                                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">Current Profit Margin</p>
                                <p className="text-3xl font-black text-slate-950 tabular-nums">{margin?.profitMarginPercentage || '0'}%</p>
                                <p className="text-[10px] text-slate-500 mt-2 font-bold italic">Spread between WAC & MSRP</p>
                            </div>
                        </div>
                    </section>

                    {/* Technical Specs */}
                    <section className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm">
                        <div className="flex items-center gap-2 mb-8">
                            <Settings className="w-4 h-4 text-blue-600" />
                            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Technical Data</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="ent-card p-6 bg-slate-50 border-slate-100">
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Internal ID</div>
                                <p className="text-sm font-black text-slate-900 font-mono">PM-{part?.id?.toString().padStart(5, '0')}</p>
                            </div>
                            <div className="ent-card p-6 bg-slate-50 border-slate-100">
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Reorder Point</div>
                                <p className="text-sm font-black text-slate-900">Automatic</p>
                            </div>
                            <div className="ent-card p-6 bg-slate-50 border-slate-100">
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Min. Stock</div>
                                <p className="text-sm font-black text-slate-900">{part?.minimumStockLevel || 10} Units</p>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Right Column: Transaction History */}
                <div className="space-y-8">
                    <section className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm h-full">
                        <div className="flex items-center gap-2 mb-10">
                            <Activity className="w-4 h-4 text-blue-600" />
                            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Stock Transaction Ledger</h3>
                        </div>
                        <div className="space-y-10 relative before:absolute before:inset-y-0 before:left-3 before:w-px before:bg-slate-100">
                            {isHistoryLoading ? (
                                <div className="text-[10px] font-black uppercase text-slate-400">Loading History...</div>
                            ) : (history?.length ?? 0) > 0 ? history?.map((log: any) => (
                                <div key={log.id} className="relative flex gap-8 pl-10">
                                    <div className="absolute left-0 w-6 h-6 rounded-lg bg-white border-2 border-slate-200 flex items-center justify-center z-10 transition-transform group-hover:scale-110">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[13px] font-black text-slate-900 uppercase tracking-tight">{log.type}</span>
                                            <span className="text-[10px] font-black text-slate-400 tabular-nums uppercase">{new Date(log.transactionDate).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-[12px] text-slate-500 font-bold mt-1 leading-snug">{log.remarks}</p>
                                        <p className="text-[11px] text-blue-600 font-black mt-2 uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded-md inline-block">Qty Delta: {log.deltaQuantity > 0 ? '+' : ''}{log.deltaQuantity}</p>
                                    </div>
                                </div>
                            )) : (
                                <div className="py-12 text-center text-slate-400 font-bold text-[11px] uppercase tracking-widest bg-slate-50 rounded-2xl border border-dashed border-slate-200">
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
                title="Decommission Part"
                message={`Are you sure you want to decommission "${part?.partName}"? This will remove it from the global catalog and all associated stock records.`}
                confirmText="Permanently Delete"
            />
        </div>
    );
};

export default PartDetailsPage;
