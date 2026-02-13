import React, { useState } from 'react';
import { X, ArrowRightLeft, Building2, Loader2 } from 'lucide-react';
import { useTransferAssetsMutation } from '../../store/api/inventoryApiSlice';

interface Asset {
    id: number;
    assetCode: string;
    serialNumber: string;
    partMaster?: {
        partName: string;
    };
}

interface TransferAssetsModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedAssets: Asset[];
    onSuccess: () => void;
}

const TransferAssetsModal: React.FC<TransferAssetsModalProps> = ({ isOpen, onClose, selectedAssets, onSuccess }) => {
    const [targetLocationId, setTargetLocationId] = useState('');
    const [remarks, setRemarks] = useState('');
    const [error, setError] = useState('');

    // For now, hardcode target types to Branch. 
    // In a full app, we might select Location Type (Branch/Employee/Vendor).
    // We'll assume Branch-to-Branch transfer for this MVP.
    const targetLocationType = 2; // Branch

    const [transferAssets, { isLoading }] = useTransferAssetsMutation();

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!targetLocationId) {
            setError('Please leave a target branch ID.');
            return;
        }

        try {
            await transferAssets({
                assetIds: selectedAssets.map(a => a.id),
                toLocationType: targetLocationType,
                toLocationId: parseInt(targetLocationId),
                remarks: remarks || 'Stock Transfer'
            }).unwrap();
            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.data?.message || err.message || 'Transfer failed');
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose} />

            <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div>
                        <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                            <ArrowRightLeft className="w-5 h-5 text-blue-600" />
                            Transfer Assets
                        </h3>
                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1">
                            Moving {selectedAssets.length} unit{selectedAssets.length !== 1 ? 's' : ''}
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200/50 rounded-xl transition-colors">
                        <X className="w-5 h-5 text-slate-400" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto">
                    {/* Selected Assets Summary */}
                    <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100">
                        <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">Selected Items</p>
                        <div className="max-h-[100px] overflow-y-auto space-y-1 pr-2 custom-scrollbar">
                            {selectedAssets.map(asset => (
                                <div key={asset.id} className="flex justify-between items-center text-[11px]">
                                    <span className="font-bold text-slate-700">{asset.assetCode}</span>
                                    <span className="font-mono text-slate-500">{asset.serialNumber}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4">
                        {/* Target Location Input - In real app, this would be a dropdown of Branches */}
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider">Target Branch ID</label>
                            <div className="relative">
                                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="number"
                                    required
                                    className="ent-input pl-11"
                                    placeholder="Enter Destination Branch ID..."
                                    value={targetLocationId}
                                    onChange={(e) => setTargetLocationId(e.target.value)}
                                />
                            </div>
                            <p className="text-[10px] text-slate-400 font-medium">Enter '2' for North Branch, '3' for South Branch.</p>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider">Transfer Remarks</label>
                            <textarea
                                className="ent-input py-3 min-h-[80px] resize-none"
                                placeholder="Reason for transfer, handling instructions..."
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 text-red-600 text-[11px] font-bold rounded-lg border border-red-100">
                            {error}
                        </div>
                    )}

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="btn-primary w-full h-11 shadow-blue-500/20"
                        >
                            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Transfer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TransferAssetsModal;
