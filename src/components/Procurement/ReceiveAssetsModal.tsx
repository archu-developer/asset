import React, { useState } from 'react';
import { X, Save, Loader2 } from 'lucide-react';

interface AssetCreationDto {
    assetMasterId: number;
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

interface ReceiveAssetsModalProps {
    isOpen: boolean;
    onClose: () => void;
    procurementRequest: any; // Type strictly if possible
    onSubmit: (assets: AssetCreationDto[]) => Promise<void>;
}

const ReceiveAssetsModal: React.FC<ReceiveAssetsModalProps> = ({
    isOpen,
    onClose,
    procurementRequest,
    onSubmit
}) => {
    const [assets, setAssets] = useState<AssetCreationDto[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    // Initialize with empty slots based on quantity?
    // Or let user add them?
    // Requirement: "For each entered serial number: Create a new Asset record"
    // Quantity validation is enforced in backend. Front end should help.

    React.useEffect(() => {
        if (isOpen && procurementRequest) {
            const qty = procurementRequest.quantity || 1;
            const initialAssets = Array.from({ length: qty }).map(() => ({
                assetMasterId: procurementRequest.assetMasterId || 0,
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
    }, [isOpen, procurementRequest]);

    const handleChange = (index: number, field: keyof AssetCreationDto, value: string) => {
        const newAssets = [...assets];
        newAssets[index] = { ...newAssets[index], [field]: value };
        setAssets(newAssets);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Basic Validation
        if (assets.some(a => !a.serialNumber)) {
            setError('All serial numbers are required.');
            return;
        }

        // Check duplicates in form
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

        setIsSubmitting(true);
        try {
            await onSubmit(sanitizedAssets as any);
            onClose();
        } catch (err: any) {
            const errorMessage = err.data?.message || err.message || 'Failed to submit.';
            setError(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-md p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Receive Assets</h2>
                        <p className="text-xs text-slate-800 font-bold uppercase tracking-wider mt-1">
                            REQ #{procurementRequest?.requestNumber} • {procurementRequest?.itemDescription}
                        </p>
                    </div>
                    <button onClick={onClose} className="text-slate-700 hover:text-slate-950">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto flex-1 bg-slate-50/50">
                    {error && (
                        <div className="mb-4 p-4 bg-red-50 text-red-600 rounded-lg text-xs font-bold uppercase tracking-wider">
                            {error}
                        </div>
                    )}

                    <form id="receive-form" onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-12 gap-4 text-[10px] font-black uppercase tracking-wider text-slate-700 px-2">
                            <div className="col-span-1">#</div>
                            <div className="col-span-3">Serial Number</div>
                            <div className="col-span-3">Warranty</div>
                            <div className="col-span-5">Dates (Start - End)</div>
                        </div>

                        {assets.map((asset, index) => (
                            <div key={index} className="grid grid-cols-12 gap-4 items-start p-2 bg-white rounded-lg border border-slate-200 shadow-sm">
                                <div className="col-span-1 pt-2 text-center font-mono text-slate-700 text-sm">
                                    {index + 1}
                                </div>
                                <div className="col-span-3">
                                    <input
                                        type="text"
                                        placeholder="Serial Number"
                                        className="w-full h-9 px-3 text-sm font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-primary-500 uppercase"
                                        value={asset.serialNumber}
                                        onChange={(e) => handleChange(index, 'serialNumber', e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-span-3">
                                    <input
                                        type="text"
                                        placeholder="Provider (e.g. Dell)"
                                        className="w-full h-9 px-3 text-sm font-medium text-slate-950 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-primary-500"
                                        value={asset.warrantyProvider}
                                        onChange={(e) => handleChange(index, 'warrantyProvider', e.target.value)}
                                    />
                                </div>
                                <div className="col-span-5 flex gap-2">
                                    <input
                                        type="date"
                                        className="w-full h-9 px-2 text-xs font-medium text-slate-950 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-primary-500"
                                        value={asset.warrantyStartDate}
                                        onChange={(e) => handleChange(index, 'warrantyStartDate', e.target.value)}
                                    />
                                    <span className="self-center text-slate-300">-</span>
                                    <input
                                        type="date"
                                        className="w-full h-9 px-2 text-xs font-medium text-slate-950 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-primary-500"
                                        value={asset.warrantyEndDate}
                                        onChange={(e) => handleChange(index, 'warrantyEndDate', e.target.value)}
                                    />
                                </div>
                            </div>
                        ))}
                    </form>
                </div>

                <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-white">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-2.5 text-slate-800 font-bold uppercase tracking-wider text-xs hover:bg-slate-50 rounded-lg transition-colors"
                        disabled={isSubmitting}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="receive-form"
                        className="px-6 py-2.5 bg-primary-500 text-white font-bold uppercase tracking-wider text-xs rounded-lg hover:bg-primary-600 shadow-lg shadow-primary-500/20 transition-all flex items-center gap-2"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Receive Assets</>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ReceiveAssetsModal;
