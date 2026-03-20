import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetAssetUnitDetailQuery, useUpdateAssetUnitStatusMutation } from '../../store/api/assetLifecycleApiSlice';
import { useCreateInsuranceExtensionMutation } from '../../store/api/insuranceExtensionApiSlice';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../utils/cn';
import { getImageUrl } from '../../utils/imageUrl';
import {
    ArrowLeft, Shield, ShieldCheck, Clock, MapPin, CreditCard,
    Calendar, FileText, Image, History, X, AlertTriangle, BookOpen
} from 'lucide-react';

const statusColor: Record<string, string> = {
    Available: 'bg-emerald-100 text-emerald-700',
    Assigned: 'bg-blue-100 text-blue-700',
    InService: 'bg-orange-100 text-orange-700',
    Returned: 'bg-slate-100 text-slate-700',
    Retired: 'bg-red-100 text-red-700',
    Transferred: 'bg-indigo-100 text-indigo-700',
};

const eventIcon: Record<string, string> = {
    Procured: '📦', Transferred: '🚚', Rented: '🏷️', Returned: '↩️',
    Serviced: '🔧', Replaced: '🔄', InsuranceExtended: '🛡️', EmiPayment: '💳',
    EmiCreated: '📋', Retired: '🚫',
};

const getInsuranceAlert = (days: number | null | undefined) => {
    if (days == null) return null;
    if (days <= 0) return { color: 'bg-red-500 text-white', label: 'EXPIRED' };
    if (days <= 15) return { color: 'bg-red-500 text-white', label: `${days}d remaining` };
    if (days <= 30) return { color: 'bg-orange-400 text-white', label: `${days}d remaining` };
    if (days <= 90) return { color: 'bg-yellow-400 text-yellow-900', label: `${days}d remaining` };
    return { color: 'bg-emerald-100 text-emerald-700', label: `${days}d remaining` };
};

const AssetUnitDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { data: asset, isLoading } = useGetAssetUnitDetailQuery(Number(id));
    const [createExtension, { isLoading: isCreating }] = useCreateInsuranceExtensionMutation();
    const [updateStatus, { isLoading: isUpdatingStatus }] = useUpdateAssetUnitStatusMutation();
    const [activeTab, setActiveTab] = useState('overview');
    const [showInsuranceModal, setShowInsuranceModal] = useState(false);
    const [showRetireModal, setShowRetireModal] = useState(false);
    const [retireReason, setRetireReason] = useState('');
    const [extForm, setExtForm] = useState({ requestedNewEndDate: '', newPolicyNumber: '', insuranceProvider: '', notes: '' });

    if (isLoading) return (
        <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    if (!asset) return (
        <div className="text-center py-24">
            <p className="text-slate-500 font-bold">Asset unit not found.</p>
            <button onClick={() => navigate(-1)} className="mt-4 btn-primary text-xs px-4 py-2">Go Back</button>
        </div>
    );

    const insuranceAlert = getInsuranceAlert(asset.insuranceRemainingDays);
    const warrantyAlert = getInsuranceAlert(asset.warrantyRemainingDays);

    const handleSubmitExtension = async () => {
        if (!extForm.requestedNewEndDate) return;
        try {
            await createExtension({
                assetUnitId: asset.id,
                requestedNewEndDate: extForm.requestedNewEndDate,
                newPolicyNumber: extForm.newPolicyNumber || undefined,
                insuranceProvider: extForm.insuranceProvider || undefined,
                notes: extForm.notes || undefined,
            }).unwrap();
            addToast('Insurance extension request submitted', 'success');
            setShowInsuranceModal(false);
            setExtForm({ requestedNewEndDate: '', newPolicyNumber: '', insuranceProvider: '', notes: '' });
            navigate('/branch/insurance-extensions');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to submit request', 'error');
        }
    };

    const handleRetire = async () => {
        if (!retireReason.trim()) return;
        try {
            await updateStatus({ id: asset!.id, status: 'Retired', reason: retireReason }).unwrap();
            addToast('Asset unit marked as retired', 'success');
            setShowRetireModal(false);
            setRetireReason('');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to update status', 'error');
        }
    };

    const tabs = [
        { key: 'overview', label: 'Overview', icon: FileText },
        { key: 'insurance', label: 'Insurance History', icon: BookOpen },
        { key: 'lifecycle', label: 'Lifecycle', icon: History },
        { key: 'images', label: 'Images', icon: Image },
        { key: 'rental', label: 'Rental', icon: CreditCard },
        { key: 'emi', label: 'EMI', icon: Calendar },
    ];

    const fmtDate = (d: string | null | undefined) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-slate-100 transition">
                    <ArrowLeft className="w-5 h-5 text-slate-600" />
                </button>
                <div className="flex-1">
                    <h1 className="text-xl font-black text-slate-900">{asset.assetName}</h1>
                    <p className="text-xs font-mono font-bold text-slate-500">{asset.serialNumber} · {asset.assetNumber}</p>
                </div>
                <span className={cn("px-3 py-1 rounded-full text-xs font-black uppercase", statusColor[asset.status] || 'bg-slate-100 text-slate-600')}>
                    {asset.status}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700 uppercase">
                    {asset.purchaseType}
                </span>
                {asset.status !== 'Retired' && (
                    <button
                        onClick={() => setShowRetireModal(true)}
                        className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-[10px] font-black uppercase tracking-widest transition-colors border border-red-200"
                    >
                        <AlertTriangle className="w-3 h-3" /> Mark Faulty/Retire
                    </button>
                )}
            </div>

            {/* Info Cards Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Location */}
                <div className="ent-card p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <MapPin className="w-4 h-4 text-primary-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Current Branch</span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">{asset.branchName}</p>
                </div>

                {/* Insurance */}
                <div className="ent-card p-4">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <Shield className="w-4 h-4 text-blue-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Insurance</span>
                        </div>
                        {insuranceAlert && (
                            <span className={cn("text-[9px] font-black px-2 py-0.5 rounded-full", insuranceAlert.color)}>
                                {insuranceAlert.label}
                            </span>
                        )}
                    </div>
                    <p className="text-xs font-bold text-slate-700">{asset.insurancePolicyNumber || 'No policy'}</p>
                    <p className="text-[10px] text-slate-500">{fmtDate(asset.insuranceStartDate)} — {fmtDate(asset.insuranceEndDate)}</p>
                    <button onClick={() => setShowInsuranceModal(true)} className="mt-2 text-[10px] font-bold text-primary-500 hover:underline">
                        Extend Insurance
                    </button>
                </div>

                {/* Warranty */}
                <div className="ent-card p-4">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-emerald-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Warranty</span>
                        </div>
                        {warrantyAlert && (
                            <span className={cn("text-[9px] font-black px-2 py-0.5 rounded-full", warrantyAlert.color)}>
                                {warrantyAlert.label}
                            </span>
                        )}
                    </div>
                    <p className="text-[10px] text-slate-500">{fmtDate(asset.warrantyStartDate)} — {fmtDate(asset.warrantyEndDate)}</p>
                </div>

                {/* Created */}
                <div className="ent-card p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Procured</span>
                    </div>
                    <p className="text-sm font-bold text-slate-700">{fmtDate(asset.createdAt)}</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
                {tabs.map(tab => (
                    <button key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={cn(
                            "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all",
                            activeTab === tab.key ? "bg-white shadow text-slate-900" : "text-slate-500 hover:text-slate-700"
                        )}>
                        <tab.icon className="w-3.5 h-3.5" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="ent-card">
                {activeTab === 'overview' && (
                    <div className="p-6 space-y-4">
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4">Asset Information</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                            {[
                                ['Serial Number', asset.serialNumber],
                                ['Asset Number', asset.assetNumber],
                                ['Asset Name', asset.assetName],
                                ['Status', asset.status],
                                ['Purchase Type', asset.purchaseType],
                                ['Current Branch', asset.branchName],
                                ['Insurance Policy', asset.insurancePolicyNumber || '—'],
                                ['Insurance Expiry', fmtDate(asset.insuranceEndDate)],
                                ['Warranty Expiry', fmtDate(asset.warrantyEndDate)],
                            ].map(([label, value]) => (
                                <div key={label as string}>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
                                    <p className="font-bold text-slate-800">{value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'insurance' && (
                    <div className="p-6 space-y-6">
                        {/* Current */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-3">Current Insurance & Warranty</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                                    <p className="text-[10px] font-black text-blue-700 uppercase tracking-widest mb-2">Insurance</p>
                                    {asset.insurancePolicyNumber ? (
                                        <>
                                            <p className="text-sm font-black text-slate-900">{asset.insuranceProvider || '—'}</p>
                                            <p className="text-xs font-mono text-primary-600 mt-0.5">#{asset.insurancePolicyNumber}</p>
                                            <p className="text-[10px] text-slate-500 mt-1">{fmtDate(asset.insuranceStartDate)} → {fmtDate(asset.insuranceEndDate)}</p>
                                        </>
                                    ) : (
                                        <p className="text-sm text-slate-400 font-bold">Not Insured</p>
                                    )}
                                </div>
                                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                                    <p className="text-[10px] font-black text-emerald-700 uppercase tracking-widest mb-2">Warranty</p>
                                    {asset.warrantyEndDate ? (
                                        <>
                                            <p className="text-sm font-black text-slate-900">{asset.warrantyProvider || 'Standard Warranty'}</p>
                                            <p className="text-[10px] text-slate-500 mt-1">{fmtDate(asset.warrantyStartDate)} → {fmtDate(asset.warrantyEndDate)}</p>
                                        </>
                                    ) : (
                                        <p className="text-sm text-slate-400 font-bold">No Warranty</p>
                                    )}
                                </div>
                            </div>
                        </div>
                        {/* Insurance History */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-3">Insurance History</h3>
                            {(asset.insuranceHistories?.length ?? 0) === 0 ? (
                                <p className="text-sm text-slate-400 text-center py-6">No previous insurance records.</p>
                            ) : (
                                <div className="space-y-2">
                                    {asset.insuranceHistories.map((h: any) => (
                                        <div key={h.id} className="flex items-start justify-between gap-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
                                            <div>
                                                <p className="text-xs font-black text-slate-800">{h.insuranceProvider || 'N/A'}</p>
                                                {h.insurancePolicyNumber && <p className="text-[10px] font-mono text-primary-500">#{h.insurancePolicyNumber}</p>}
                                                <p className="text-[10px] text-slate-400 mt-0.5">{fmtDate(h.insuranceStartDate)} → {fmtDate(h.insuranceEndDate)}</p>
                                                {h.remarks && <p className="text-[9px] text-slate-400 italic">{h.remarks}</p>}
                                            </div>
                                            <span className="text-[9px] font-black text-slate-400 whitespace-nowrap shrink-0">Archived {fmtDate(h.archivedAt)}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        {/* Warranty History */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-3">Warranty History</h3>
                            {(asset.warrantyHistories?.length ?? 0) === 0 ? (
                                <p className="text-sm text-slate-400 text-center py-6">No previous warranty records.</p>
                            ) : (
                                <div className="space-y-2">
                                    {asset.warrantyHistories.map((h: any) => (
                                        <div key={h.id} className="flex items-start justify-between gap-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
                                            <div>
                                                <p className="text-xs font-black text-slate-800">{h.warrantyProvider || 'N/A'}</p>
                                                <p className="text-[10px] text-slate-400 mt-0.5">{fmtDate(h.warrantyStartDate)} → {fmtDate(h.warrantyEndDate)}</p>
                                                {h.remarks && <p className="text-[9px] text-slate-400 italic">{h.remarks}</p>}
                                            </div>
                                            <span className="text-[9px] font-black text-slate-400 whitespace-nowrap shrink-0">Archived {fmtDate(h.archivedAt)}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'lifecycle' && (
                    <div className="p-6">
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4">Lifecycle Timeline</h3>
                        {asset.lifecycleEvents?.length === 0 ? (
                            <p className="text-sm text-slate-400 text-center py-8">No lifecycle events recorded.</p>
                        ) : (
                            <div className="relative">
                                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200" />
                                <div className="space-y-4">
                                    {asset.lifecycleEvents?.map((event: any) => (
                                        <div key={event.id} className="relative flex items-start gap-4 pl-10">
                                            <div className="absolute left-2.5 top-1 w-3 h-3 rounded-full bg-white border-2 border-primary-500 z-10" />
                                            <div className="flex-1 bg-slate-50 rounded-lg p-3">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold text-slate-900">
                                                        {eventIcon[event.eventType] || '📌'} {event.eventType}
                                                    </span>
                                                    <span className="text-[10px] text-slate-400 font-mono">{fmtDate(event.createdAt)}</span>
                                                </div>
                                                <p className="text-xs text-slate-600 mt-1">{event.description}</p>
                                                {event.branchName && (
                                                    <p className="text-[10px] text-slate-400 mt-0.5">@ {event.branchName}</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'images' && (
                    <div className="p-6">
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4">Transfer / Condition Images</h3>
                        {asset.transferImages?.length === 0 ? (
                            <p className="text-sm text-slate-400 text-center py-8">No images uploaded.</p>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                {asset.transferImages?.map((img: any) => (
                                    <div key={img.id} className="group relative aspect-square rounded-lg overflow-hidden border border-slate-200">
                                        <img src={getImageUrl(img.imageUrl)}
                                            alt={img.caption || 'Transfer image'}
                                            className="w-full h-full object-cover" />
                                        {img.caption && (
                                            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] p-1.5 font-bold">
                                                {img.caption}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'rental' && (
                    <div className="p-6">
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4">Rental History</h3>
                        {asset.rentalHistory?.length === 0 ? (
                            <p className="text-sm text-slate-400 text-center py-8">No rental agreements.</p>
                        ) : (
                            <div className="space-y-3">
                                {asset.rentalHistory?.map((rental: any) => (
                                    <div key={rental.id} className="border border-slate-200 rounded-lg p-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-xs font-bold text-slate-900">{rental.branchName}</span>
                                            <span className={cn("text-[10px] font-black px-2 py-0.5 rounded-full",
                                                rental.status === 'Active' ? 'bg-emerald-100 text-emerald-700' :
                                                rental.status === 'Returned' ? 'bg-slate-100 text-slate-700' :
                                                'bg-red-100 text-red-700')}>
                                                {rental.status}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-3 gap-2 text-[10px]">
                                            <div><span className="text-slate-400">Period:</span> <span className="font-bold">{fmtDate(rental.rentalStartDate)} — {fmtDate(rental.rentalEndDate)}</span></div>
                                            <div><span className="text-slate-400">Monthly:</span> <span className="font-bold">{rental.monthlyAmount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span></div>
                                            <div><span className="text-slate-400">Penalty:</span> <span className="font-bold">{rental.penaltyAmount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'emi' && (
                    <div className="p-6">
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4">EMI Schedules</h3>
                        {asset.emiSchedules?.length === 0 ? (
                            <p className="text-sm text-slate-400 text-center py-8">No EMI schedules.</p>
                        ) : (
                            <div className="space-y-4">
                                {asset.emiSchedules?.map((emi: any) => (
                                    <div key={emi.id} className="border border-slate-200 rounded-lg overflow-hidden">
                                        <div className="p-4 bg-slate-50 flex items-center justify-between">
                                            <div>
                                                <span className="text-xs font-bold text-slate-900">{emi.branchName}</span>
                                                <span className={cn("ml-2 text-[10px] font-black px-2 py-0.5 rounded-full",
                                                    emi.status === 'Active' ? 'bg-blue-100 text-blue-700' :
                                                    emi.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                                                    'bg-red-100 text-red-700')}>
                                                    {emi.status}
                                                </span>
                                            </div>
                                            <div className="text-right text-[10px]">
                                                <span className="text-slate-400">Paid:</span> <span className="font-bold">{emi.paidCount}/{emi.totalInstallments}</span>
                                                {emi.overdueCount > 0 && <span className="ml-2 text-red-600 font-bold">{emi.overdueCount} overdue</span>}
                                            </div>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-xs">
                                                <thead>
                                                    <tr className="bg-slate-50/50">
                                                        <th className="px-3 py-2 text-left font-bold text-slate-500">#</th>
                                                        <th className="px-3 py-2 text-left font-bold text-slate-500">Due Date</th>
                                                        <th className="px-3 py-2 text-right font-bold text-slate-500">Amount</th>
                                                        <th className="px-3 py-2 text-right font-bold text-slate-500">Penalty</th>
                                                        <th className="px-3 py-2 text-center font-bold text-slate-500">Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {emi.payments?.map((p: any) => (
                                                        <tr key={p.id} className={cn(
                                                            p.status === 'Overdue' ? 'bg-red-50' : p.status === 'Paid' ? 'bg-emerald-50/30' : ''
                                                        )}>
                                                            <td className="px-3 py-2 font-bold">{p.installmentNumber}</td>
                                                            <td className="px-3 py-2">{fmtDate(p.dueDate)}</td>
                                                            <td className="px-3 py-2 text-right font-mono">{p.amount?.toLocaleString('en-IN')}</td>
                                                            <td className="px-3 py-2 text-right font-mono text-red-600">{p.penaltyAmount > 0 ? p.penaltyAmount?.toLocaleString('en-IN') : '—'}</td>
                                                            <td className="px-3 py-2 text-center">
                                                                <span className={cn("text-[9px] font-black px-2 py-0.5 rounded-full",
                                                                    p.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                                                                    p.status === 'Overdue' ? 'bg-red-100 text-red-700' :
                                                                    'bg-yellow-100 text-yellow-700')}>
                                                                    {p.status}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Retire / Mark Faulty Modal */}
            {showRetireModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-[2rem] p-8 w-full max-w-md shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5 text-red-500" />
                                <h2 className="text-[13px] font-black text-slate-900 uppercase tracking-tight">Mark Asset as Retired</h2>
                            </div>
                            <button onClick={() => setShowRetireModal(false)}
                                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center">
                                <X className="w-4 h-4 text-slate-600" />
                            </button>
                        </div>
                        <div className="p-4 bg-red-50 border border-red-200 rounded-xl mb-6">
                            <p className="text-[11px] font-black text-red-700 uppercase tracking-widest">Unit: {asset.serialNumber}</p>
                            <p className="text-[11px] text-red-600 font-bold mt-1">
                                This marks the asset as retired/faulty. Stock will be updated accordingly.
                                Use Transfers to replace it from main warehouse stock.
                            </p>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Reason for Retirement *</label>
                                <textarea
                                    rows={3}
                                    placeholder="e.g. Faulty hardware, Beyond repair, End of life..."
                                    value={retireReason}
                                    onChange={e => setRetireReason(e.target.value)}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-[12px] font-bold text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-red-300"
                                />
                            </div>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={handleRetire}
                                disabled={isUpdatingStatus || !retireReason.trim()}
                                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white text-[11px] font-black uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50"
                            >
                                {isUpdatingStatus ? 'Processing...' : 'Confirm Retirement'}
                            </button>
                            <button
                                onClick={() => setShowRetireModal(false)}
                                className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-black uppercase tracking-widest rounded-xl"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Insurance Extension Request Modal */}
            {showInsuranceModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-[2rem] p-8 w-full max-w-lg shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <Shield className="w-5 h-5 text-primary-500" />
                                <h2 className="text-[13px] font-black text-slate-900 uppercase tracking-tight">Request Insurance Extension</h2>
                            </div>
                            <button onClick={() => setShowInsuranceModal(false)}
                                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
                                <X className="w-4 h-4 text-slate-600" />
                            </button>
                        </div>
                        <div className="space-y-1 mb-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset Unit</p>
                            <p className="text-[12px] font-black text-slate-900 font-mono">{asset.serialNumber}</p>
                            {asset.insuranceEndDate && (
                                <p className="text-[11px] text-slate-500 font-bold">Current expiry: {fmtDate(asset.insuranceEndDate)}</p>
                            )}
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">New Insurance End Date *</label>
                                <input type="date" value={extForm.requestedNewEndDate}
                                    onChange={e => setExtForm(f => ({ ...f, requestedNewEndDate: e.target.value }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Insurance Provider</label>
                                    <input type="text" placeholder="e.g. LIC, HDFC..." value={extForm.insuranceProvider}
                                        onChange={e => setExtForm(f => ({ ...f, insuranceProvider: e.target.value }))}
                                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">New Policy Number</label>
                                    <input type="text" placeholder="Policy #..." value={extForm.newPolicyNumber}
                                        onChange={e => setExtForm(f => ({ ...f, newPolicyNumber: e.target.value }))}
                                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Notes</label>
                                <textarea rows={2} placeholder="Any additional notes..." value={extForm.notes}
                                    onChange={e => setExtForm(f => ({ ...f, notes: e.target.value }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-[12px] font-bold text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-primary-300" />
                            </div>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button onClick={handleSubmitExtension} disabled={isCreating || !extForm.requestedNewEndDate}
                                className="flex-1 py-3 bg-primary-500 hover:bg-primary-600 text-white text-[11px] font-black uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50">
                                {isCreating ? 'Submitting...' : 'Submit Request'}
                            </button>
                            <button onClick={() => setShowInsuranceModal(false)}
                                className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-black uppercase tracking-widest rounded-xl transition-colors">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AssetUnitDetail;
