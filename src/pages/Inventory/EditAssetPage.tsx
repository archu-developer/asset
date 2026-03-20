import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Shield,
    Calendar,
    Save,
    Loader2,
    ArrowLeft,
    Activity,
    Lock
} from 'lucide-react';
import {
    useGetAssetByIdQuery,
    useUpdateAssetMutation,
    useGetPartByIdQuery
} from '../../store/api/inventoryApiSlice';

const EditAssetPage = () => {
    const { assetId } = useParams<{ assetId: string }>();
    const navigate = useNavigate();
    const id = parseInt(assetId || '0');

    const { data: asset, isLoading: isAssetLoading } = useGetAssetByIdQuery(id);
    const { data: assetMaster } = useGetPartByIdQuery(asset?.assetMasterId, { skip: !asset?.assetMasterId });
    const [updateAsset] = useUpdateAssetMutation();

    const [formData, setFormData] = useState({
        warrantyProvider: '',
        warrantyStartDate: '',
        warrantyEndDate: '',
        insuranceProvider: '',
        insurancePolicyNumber: '',
        insuranceStartDate: '',
        insuranceEndDate: '',
    });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (asset) {
            setFormData({
                warrantyProvider: asset.warrantyProvider || '',
                warrantyStartDate: asset.warrantyStartDate ? new Date(asset.warrantyStartDate).toISOString().split('T')[0] : '',
                warrantyEndDate: asset.warrantyEndDate ? new Date(asset.warrantyEndDate).toISOString().split('T')[0] : '',
                insuranceProvider: asset.insuranceProvider || '',
                insurancePolicyNumber: asset.insurancePolicyNumber || '',
                insuranceStartDate: asset.insuranceStartDate ? new Date(asset.insuranceStartDate).toISOString().split('T')[0] : '',
                insuranceEndDate: asset.insuranceEndDate ? new Date(asset.insuranceEndDate).toISOString().split('T')[0] : '',
            });
        }
    }, [asset]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            // Convert empty strings to null so the backend DateTime? fields parse correctly
            const body = {
                warrantyProvider: formData.warrantyProvider || null,
                warrantyStartDate: formData.warrantyStartDate || null,
                warrantyEndDate: formData.warrantyEndDate || null,
                insuranceProvider: formData.insuranceProvider || null,
                insurancePolicyNumber: formData.insurancePolicyNumber || null,
                insuranceStartDate: formData.insuranceStartDate || null,
                insuranceEndDate: formData.insuranceEndDate || null,
            };
            await updateAsset({ id, ...body }).unwrap();
            navigate(`/inventory/view/${asset.assetMasterId}`);
        } catch (error: any) {
            console.error('Failed to update asset:', error);
            alert(error?.data?.message || 'Failed to update asset details.');
        } finally {
            setIsSaving(false);
        }
    };

    if (isAssetLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                    <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-700">Accessing Asset Ledger...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-slate-800 hover:text-primary-500 transition-colors font-bold text-xs uppercase tracking-widest mb-4"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Resources
                    </button>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Modify Asset Ledger</h1>
                    <p className="text-[11px] text-slate-700 font-bold uppercase tracking-[0.2em] mt-2 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-primary-500" />
                        Security & Protection Protocols / {asset?.assetCode}
                    </p>
                </div>
                <div className="h-20 w-20 rounded-3xl bg-slate-50 border border-slate-200 flex items-center justify-center shadow-sm">
                    <Activity className="w-10 h-10 text-primary-500" />
                </div>
            </div>

            {/* Asset Identity Card */}
            <div className="bg-[#020617] rounded-[2rem] p-8 text-white relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                    <div>
                        <span className="text-primary-400 font-mono font-black uppercase tracking-[0.2em] text-[10px]">Resource ID</span>
                        <h2 className="text-xl font-black tracking-tight mt-1">{asset?.assetCode}</h2>
                        <div className="flex items-center gap-2 mt-4">
                            <Lock className="w-3.5 h-3.5 text-slate-500" />
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Serial: {asset?.serialNumber}</span>
                        </div>
                    </div>
                    <div className="md:text-right">
                        <span className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Associated Master Asset</span>
                        <p className="text-lg font-black mt-1 text-white">{assetMaster?.assetName}</p>
                        <p className="text-[10px] text-primary-400 font-mono font-bold mt-1 uppercase">{assetMaster?.assetNumber}</p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Warranty Section */}
                <div className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm space-y-8">
                    <div className="flex items-center gap-4">
                        <div className="w-1.5 h-6 bg-primary-500 rounded-full" />
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em]">Warranty Specifications</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="md:col-span-2">
                            <label className="block text-[10px] font-black text-slate-700 uppercase tracking-widest mb-3 px-1">Warranty Provider / OEM Vendor</label>
                            <input
                                type="text"
                                className="ent-input w-full h-14 bg-slate-50 border-slate-200 focus:bg-white text-sm font-bold px-6"
                                value={formData.warrantyProvider}
                                onChange={(e) => setFormData({ ...formData, warrantyProvider: e.target.value })}
                                placeholder="e.g., Bajaj Auto Ltd / Reliance General"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-slate-700 uppercase tracking-widest mb-3 px-1">Coverage Activation Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                <input
                                    type="date"
                                    className="ent-input w-full h-14 pl-14 bg-slate-50 border-slate-200 focus:bg-white text-sm font-bold"
                                    value={formData.warrantyStartDate}
                                    onChange={(e) => setFormData({ ...formData, warrantyStartDate: e.target.value })}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-slate-700 uppercase tracking-widest mb-3 px-1">Coverage Expiration Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                <input
                                    type="date"
                                    className="ent-input w-full h-14 pl-14 bg-slate-50 border-slate-200 focus:bg-white text-sm font-bold"
                                    value={formData.warrantyEndDate}
                                    onChange={(e) => setFormData({ ...formData, warrantyEndDate: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Insurance Section */}
                <div className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm space-y-8">
                    <div className="flex items-center gap-4">
                        <div className="w-1.5 h-6 bg-emerald-500 rounded-full" />
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em]">Insurance Protection Protocol</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <label className="block text-[10px] font-black text-slate-700 uppercase tracking-widest mb-3 px-1">Carrier Organization</label>
                            <input
                                type="text"
                                className="ent-input w-full h-14 bg-slate-50 border-slate-200 focus:bg-white text-sm font-bold px-6"
                                value={formData.insuranceProvider}
                                onChange={(e) => setFormData({ ...formData, insuranceProvider: e.target.value })}
                                placeholder="Provider Name"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-slate-700 uppercase tracking-widest mb-3 px-1">Policy Identifier</label>
                            <input
                                type="text"
                                className="ent-input w-full h-14 bg-slate-50 border-slate-200 focus:bg-white text-sm font-bold px-6 font-mono uppercase"
                                value={formData.insurancePolicyNumber}
                                onChange={(e) => setFormData({ ...formData, insurancePolicyNumber: e.target.value })}
                                placeholder="POL-XXXXXX"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-slate-700 uppercase tracking-widest mb-3 px-1">Policy Effective Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                <input
                                    type="date"
                                    className="ent-input w-full h-14 pl-14 bg-slate-50 border-slate-200 focus:bg-white text-sm font-bold"
                                    value={formData.insuranceStartDate}
                                    onChange={(e) => setFormData({ ...formData, insuranceStartDate: e.target.value })}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-slate-700 uppercase tracking-widest mb-3 px-1">Policy Maturity Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                <input
                                    type="date"
                                    className="ent-input w-full h-14 pl-14 bg-slate-50 border-slate-200 focus:bg-white text-sm font-bold"
                                    value={formData.insuranceEndDate}
                                    onChange={(e) => setFormData({ ...formData, insuranceEndDate: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex gap-6 items-center pt-4">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="flex-1 h-16 rounded-[1.5rem] border border-slate-200 text-xs font-black text-slate-600 uppercase tracking-widest hover:bg-slate-50 transition-all"
                    >
                        Discard Changes
                    </button>
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="flex-[2] h-16 rounded-[1.5rem] bg-[#020617] text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-slate-900 transition-all shadow-2xl shadow-slate-300 flex items-center justify-center gap-4 disabled:opacity-70 group"
                    >
                        {isSaving ? (
                            <Loader2 className="w-6 h-6 animate-spin" />
                        ) : (
                            <>
                                <Save className="w-6 h-6 group-hover:scale-110 transition-transform" />
                                Commit Ledger Updates
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditAssetPage;
