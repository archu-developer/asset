import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ChevronLeft,
    Save,
    Loader2,
    Package,
    AlertCircle
} from 'lucide-react';
import {
    useGetProcurementRequestsQuery,
    useReceiveProcurementAssetsMutation
} from '../../store/api/procurementApiSlice';

interface AssetCreationDto {
    partMasterId: number;
    serialNumber: string;
    warrantyProvider?: string;
    warrantyStartDate?: string;
    warrantyEndDate?: string;
    insuranceProvider?: string;
    insurancePolicyNumber?: string;
    insuranceStartDate?: string;
    insuranceEndDate?: string;
    purchaseCost?: number;
}

const ReceiveProcurementPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { data: requests, isLoading: isFetching } = useGetProcurementRequestsQuery();
    const [receiveAssets, { isLoading: isSubmitting }] = useReceiveProcurementAssetsMutation();

    const [assets, setAssets] = useState<AssetCreationDto[]>([]);
    const [error, setError] = useState('');

    const procurementRequest = requests?.find((r: any) => r.id === Number(id));

    useEffect(() => {
        if (procurementRequest) {
            const qty = procurementRequest.quantity || 1;
            const initialAssets = Array.from({ length: qty }).map(() => ({
                partMasterId: procurementRequest.partMasterId || 0,
                serialNumber: '',
                warrantyProvider: '',
                warrantyStartDate: '',
                warrantyEndDate: '',
                purchaseCost: (procurementRequest.estimatedCost && procurementRequest.quantity)
                    ? procurementRequest.estimatedCost / procurementRequest.quantity
                    : 0
            }));
            setAssets(initialAssets);
        }
    }, [procurementRequest]);

    const handleChange = (index: number, field: keyof AssetCreationDto, value: string) => {
        const newAssets = [...assets];
        newAssets[index] = { ...newAssets[index], [field]: value };
        setAssets(newAssets);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (assets.some(a => !a.serialNumber)) {
            setError('All serial numbers are required.');
            return;
        }

        const serials = assets.map(a => a.serialNumber);
        if (new Set(serials).size !== serials.length) {
            setError('Duplicate serial numbers in the list.');
            return;
        }

        const sanitizedAssets = assets.map(a => ({
            ...a,
            warrantyStartDate: a.warrantyStartDate || null,
            warrantyEndDate: a.warrantyEndDate || null,
            insuranceStartDate: a.insuranceStartDate || null,
            insuranceEndDate: a.insuranceEndDate || null,
        }));

        try {
            await receiveAssets({ id: Number(id), assets: sanitizedAssets }).unwrap();
            navigate('/procurement');
        } catch (err: any) {
            const errorMessage = err.data?.message || err.message || 'Failed to submit.';
            setError(errorMessage);
        }
    };

    if (isFetching) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (!procurementRequest) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-center px-4">
                <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Requisition Not Found</h2>
                <p className="text-slate-500 font-bold mt-2">The requested procurement protocol could not be located.</p>
                <button onClick={() => navigate('/procurement')} className="mt-6 flex items-center gap-2 text-blue-600 font-black uppercase text-xs tracking-widest hover:underline">
                    <ChevronLeft className="w-4 h-4" /> Back to Ledger
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/procurement')}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
                    >
                        <ChevronLeft className="w-5 h-5 text-slate-600" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Asset Induction</h1>
                        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                            <Package className="w-3.5 h-3.5 text-blue-600" />
                            Provisioning Protocol / REQ #{procurementRequest.requestNumber}
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Summary Card */}
                <div className="lg:col-span-4">
                    <div className="ent-card overflow-hidden sticky top-8 bg-white border-slate-200/60 shadow-sm">
                        <div className="bg-[#0f172a] p-6 text-white text-center">
                            <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-3 block">Induction Summary</span>
                            <div className="p-3 bg-white/10 rounded-xl inline-block mb-4">
                                <Package className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-xl font-black uppercase tracking-tight mb-2">{procurementRequest.itemDescription}</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                <span className="text-[10px] font-black text-slate-400 uppercase">Quantity Units</span>
                                <span className="text-sm font-black text-slate-700">{procurementRequest.quantity}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                <span className="text-[10px] font-black text-slate-400 uppercase">Unit Valuation</span>
                                <span className="text-sm font-black text-slate-700">₹{(procurementRequest.estimatedCost / procurementRequest.quantity).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                <span className="text-[10px] font-black text-slate-400 uppercase">Total Exposure</span>
                                <span className="text-sm font-black text-blue-600 italic">₹{procurementRequest.estimatedCost?.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Form */}
                <div className="lg:col-span-8 space-y-6">
                    {error && (
                        <div className="p-4 bg-red-50 text-red-600 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-3 border border-red-100 shadow-sm">
                            <AlertCircle className="w-5 h-5" />
                            {error}
                        </div>
                    )}

                    <div className="ent-card p-6 bg-white border-slate-200/60 shadow-sm">
                        <form id="receive-form" onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-12 gap-4 text-[10px] font-black uppercase tracking-wider text-slate-400 px-2 pb-2">
                                <div className="col-span-1">#</div>
                                <div className="col-span-4">Serial Identifier</div>
                                <div className="col-span-7">Warranty Configuration</div>
                            </div>

                            <div className="space-y-4">
                                {assets.map((asset, index) => (
                                    <div key={index} className="grid grid-cols-12 gap-4 items-start p-4 bg-slate-50/50 rounded-xl border border-slate-100/50 hover:border-blue-200 transition-all">
                                        <div className="col-span-1 pt-2 text-center font-black text-slate-300 text-sm">
                                            {String(index + 1).padStart(2, '0')}
                                        </div>
                                        <div className="col-span-4">
                                            <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block">Serial Number</label>
                                            <input
                                                type="text"
                                                placeholder="REQUIRED"
                                                className="w-full h-10 px-3 text-sm font-black text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 uppercase tabular-nums shadow-sm"
                                                value={asset.serialNumber}
                                                onChange={(e) => handleChange(index, 'serialNumber', e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="col-span-7 grid grid-cols-2 gap-3">
                                            <div className="col-span-2">
                                                <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block">Warranty Provider</label>
                                                <input
                                                    type="text"
                                                    placeholder="VENDOR/OEM"
                                                    className="w-full h-10 px-3 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 shadow-sm"
                                                    value={asset.warrantyProvider}
                                                    onChange={(e) => handleChange(index, 'warrantyProvider', e.target.value)}
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block">Start Date</label>
                                                <input
                                                    type="date"
                                                    className="w-full h-10 px-2 text-xs font-black text-slate-600 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 shadow-sm"
                                                    value={asset.warrantyStartDate}
                                                    onChange={(e) => handleChange(index, 'warrantyStartDate', e.target.value)}
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block">End Date</label>
                                                <input
                                                    type="date"
                                                    className="w-full h-10 px-2 text-xs font-black text-slate-600 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 shadow-sm"
                                                    value={asset.warrantyEndDate}
                                                    onChange={(e) => handleChange(index, 'warrantyEndDate', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                                <p className="text-[10px] font-bold text-slate-400 uppercase">
                                    Total Induction: <span className="text-slate-900 font-black">{assets.length} Assets</span>
                                </p>
                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => navigate('/procurement')}
                                        className="px-6 h-11 text-slate-500 font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 rounded-xl transition-all"
                                        disabled={isSubmitting}
                                    >
                                        Cancel Induction
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-8 h-11 bg-[#004DA8] text-white font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-[#003d85] shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2 group"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <>
                                                <Save className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                                Authorize Entry
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReceiveProcurementPage;
