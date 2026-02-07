import React, { useState } from 'react';
import {
    Calendar,
    ShieldCheck,
    Download,
    CheckCircle2,
    Clock,
    X,
    Terminal,
    Search,
    AlertTriangle,
    FileText,
    Activity,
    Shield
} from 'lucide-react';
import {
    useGetNonCompliantAssetsQuery,
    useVerifyAssetMutation,
    useScheduleAuditMutation
} from '../../store/api/complianceApiSlice';
import { useGetAssetsQuery } from '../../store/api/assetApiSlice';

const CompliancePage = () => {
    const { data: nonCompliantAssets, isLoading: isLoadingNC } = useGetNonCompliantAssetsQuery();
    const { data: assets } = useGetAssetsQuery();
    const [verifyAsset] = useVerifyAssetMutation();
    const [scheduleAudit] = useScheduleAuditMutation();

    const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
    const [verificationData, setVerificationData] = useState({ assetId: 0, isVerified: true, notes: '' });

    const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
    const [scheduleData, setScheduleData] = useState({ assetId: 0, nextAuditDate: '' });

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await verifyAsset(verificationData).unwrap();
            setIsVerifyModalOpen(false);
            setVerificationData({ assetId: 0, isVerified: true, notes: '' });
        } catch (err) {
            console.error('Verification protocol violation:', err);
        }
    };

    const handleSchedule = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await scheduleAudit(scheduleData).unwrap();
            setIsScheduleModalOpen(false);
            setScheduleData({ assetId: 0, nextAuditDate: '' });
        } catch (err) {
            console.error('Scheduling protocol violation:', err);
        }
    };

    const activeAudits = [
        { id: 'AUD-2024-02', title: 'Q1 Physical Verification', branch: 'Mumbai Node', progress: 65, total: 450, found: 290, missing: 5, date: 'Ends Feb 28' },
    ];

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Action Hub */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight text-slate-900">Governance & Audit</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Shield className="w-3.5 h-3.5 text-blue-600" />
                        Regulatory Oversight / Physical Verification Node
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsScheduleModalOpen(true)}
                        className="btn-secondary h-11 px-5"
                    >
                        <Calendar className="w-4 h-4" /> Audit Setup
                    </button>
                    <button
                        onClick={() => setIsVerifyModalOpen(true)}
                        className="btn-primary h-11 px-6 shadow-blue-500/20"
                    >
                        <CheckCircle2 className="w-4 h-4" /> Live Verification
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Active Audit Stream */}
                <div className="lg:col-span-8 space-y-6">
                    {activeAudits.map((audit) => (
                        <div key={audit.id} className="ent-card p-8 space-y-8 bg-white/50 backdrop-blur-md relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2 group-hover:bg-blue-500/10 transition-colors" />

                            <div className="flex items-start justify-between relative z-10">
                                <div>
                                    <span className="font-mono text-[10px] font-black text-blue-600 bg-blue-50/50 px-2.5 py-1 rounded border border-blue-100 uppercase tracking-widest">{audit.id}</span>
                                    <h3 className="text-2xl font-black text-slate-900 mt-4 tracking-tight uppercase">{audit.title}</h3>
                                    <p className="text-[11px] text-slate-500 font-black uppercase tracking-widest mt-1.5 flex items-center gap-2">
                                        <Activity className="w-3.5 h-3.5 text-blue-400" /> Regional Node: {audit.branch}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-4xl font-black text-slate-950 tracking-tighter tabular-nums">{audit.progress}%</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Sync Magnitude</p>
                                </div>
                            </div>

                            <div className="space-y-3 relative z-10">
                                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200 shadow-inner">
                                    <div className="bg-gradient-to-r from-blue-600 via-indigo-500 to-blue-600 h-full rounded-full transition-all duration-1000 group-hover:brightness-110" style={{ width: `${audit.progress}%` }}></div>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-6 pt-2 relative z-10">
                                <div className="bg-white/40 p-5 rounded-2xl border border-slate-200/50 shadow-sm backdrop-blur-sm">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Scoped Nodes</p>
                                    <p className="text-3xl font-black text-slate-950 tabular-nums mt-1">{audit.total}</p>
                                </div>
                                <div className="bg-emerald-50/40 p-5 rounded-2xl border border-emerald-200/50 shadow-sm backdrop-blur-sm">
                                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em]">Verified</p>
                                    <p className="text-3xl font-black text-emerald-950 tabular-nums mt-1">{audit.found}</p>
                                </div>
                                <div className="bg-red-50/40 p-5 rounded-2xl border border-red-200/50 shadow-sm backdrop-blur-sm">
                                    <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em]">Anomalies</p>
                                    <p className="text-3xl font-black text-red-950 tabular-nums mt-1">{audit.missing}</p>
                                </div>
                            </div>

                            <div className="pt-6 flex items-center justify-between border-t border-slate-100/50 relative z-10">
                                <p className="text-[11px] font-black text-slate-500 flex items-center gap-2 uppercase tracking-tight">
                                    <Clock className="w-4 h-4 text-orange-500" /> Compliance Hardline: {audit.date}
                                </p>
                                <button className="text-[11px] font-black text-blue-600 uppercase tracking-[0.2em] hover:text-blue-700 flex items-center gap-2 group/btn">
                                    Enter Audit Protocol <Terminal className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Risk Intelligence */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                    <div className="bg-[#020617] rounded-3xl p-8 text-white space-y-6 shadow-2xl shadow-blue-900/10 border border-white/5 flex flex-col justify-between relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 blur-3xl rounded-full" />
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 rounded-2xl bg-red-500/20 flex items-center justify-center border border-red-500/20">
                                    <AlertTriangle className="w-6 h-6 text-red-500 animate-pulse" />
                                </div>
                                <h3 className="text-sm font-black uppercase tracking-[0.3em]">Critical Integrity Alert</h3>
                            </div>
                            <p className="text-slate-400 text-[14px] font-medium leading-relaxed border-l-2 border-red-500 pl-4 py-2 bg-white/5 rounded-r-xl">
                                Systemic volatility detected in Mumbai Node. 4.2% discrepancy found in high-entropy assets.
                            </p>
                        </div>
                        <button className="w-full bg-red-600 hover:bg-red-700 text-white font-black uppercase text-[11px] h-14 tracking-[0.3em] transition-all rounded-2xl shadow-lg shadow-red-900/20 active:scale-95">
                            Launch High-Impact Verifier
                        </button>
                    </div>

                    <div className="ent-card flex-1 p-8 bg-blue-50/30 border-blue-100 flex flex-col">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6">Security Posture</h3>
                        <div className="space-y-6 flex-1">
                            {[
                                { label: 'Node Encryption', status: 'Active', color: 'emerald' },
                                { label: 'Audit Chain Sync', status: '98.2%', color: 'blue' },
                                { label: 'Physical Bindings', status: 'Locked', color: 'emerald' },
                            ].map((stat, i) => (
                                <div key={i} className="flex items-center justify-between border-b border-blue-100/50 pb-4">
                                    <span className="text-[13px] font-bold text-slate-600">{stat.label}</span>
                                    <span className={`text-[11px] font-black uppercase text-${stat.color}-600 bg-${stat.color}-50 px-2 py-0.5 rounded`}>{stat.status}</span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8 pt-6 border-t border-blue-100">
                            <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest text-center">Global Registry Locked</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Non-Compliance Ledger */}
            <div className="ent-table-container">
                <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
                    <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.3em] flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-blue-600" />
                        Anomalous Segment Discovery
                    </h3>
                    <div className="flex items-center gap-4">
                        <div className="relative group">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                            <input type="text" placeholder="Instance Trace ID..." className="pl-11 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-[12px] font-black focus:border-blue-500 w-56 appearance-none shadow-sm" />
                        </div>
                        <button className="btn-secondary h-10 px-4 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                            <Download className="w-4 h-4" /> Export Ledger
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="ent-table">
                        <thead>
                            <tr>
                                <th className="px-8">Registry Signature</th>
                                <th>Identity Description</th>
                                <th className="text-center">Protocol Violation</th>
                                <th>Last Checksum</th>
                                <th className="text-right px-8">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoadingNC ? (
                                [1, 2, 3].map(i => <tr key={i} className="animate-pulse h-20 bg-slate-50/50" />)
                            ) : nonCompliantAssets?.length === 0 ? (
                                <tr><td colSpan={5} className="p-20 text-center text-slate-400 font-black uppercase tracking-[0.5em] opacity-30">Full Logic Node Integrity Reached</td></tr>
                            ) : nonCompliantAssets?.map(asset => (
                                <tr key={asset.id} className="hover:bg-red-50/30 transition-colors group">
                                    <td className="px-8 font-mono font-black text-red-600 tracking-tighter uppercase whitespace-nowrap">{asset.assetCode}</td>
                                    <td className="font-black text-slate-900 uppercase tracking-tight">{asset.name}</td>
                                    <td className="text-center">
                                        <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-[10px] font-black uppercase tracking-widest border border-red-200 shadow-sm">Audit Overdue</span>
                                    </td>
                                    <td className="text-[12px] font-black text-slate-500 uppercase">{asset.lastAuditDate ? new Date(asset.lastAuditDate).toLocaleDateString() : 'NO HISTORY'}</td>
                                    <td className="text-right px-8">
                                        <button className="btn-primary h-9 px-4 text-[9px] font-black uppercase tracking-[0.2em] transform active:scale-95">Initiate Verification</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modals - Standardized Premium Layout */}
            {isVerifyModalOpen && (
                <>
                    <div className="fixed inset-0 z-[100] bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsVerifyModalOpen(false)} />
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 pointer-events-none">
                        <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 pointer-events-auto">
                            <div className="px-8 py-6 bg-[#020617] text-white flex items-center justify-between border-b border-white/5">
                                <div>
                                    <h2 className="text-sm font-black uppercase tracking-[0.3em]">Execution Protocol</h2>
                                    <p className="text-[10px] text-blue-400 font-bold uppercase mt-1">Live Instance Seal</p>
                                </div>
                                <button onClick={() => setIsVerifyModalOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handleVerify} className="p-8 space-y-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Asset Instance</label>
                                    <select
                                        className="ent-input h-14 font-black bg-slate-50 border-transparent focus:border-blue-500 appearance-none shadow-sm"
                                        value={verificationData.assetId}
                                        onChange={e => setVerificationData({ ...verificationData, assetId: parseInt(e.target.value) })}
                                    >
                                        <option value="0">Select Targeted Node...</option>
                                        {assets?.map(a => (
                                            <option key={a.id} value={a.id}>{a.assetCode} - {a.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex items-center gap-5 bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100 shadow-inner">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                                        <ShieldCheck className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[12px] font-black text-emerald-900 uppercase">Integrity State</p>
                                        <p className="text-[10px] text-emerald-600 font-bold uppercase mt-0.5 tracking-tighter">Physical Instance Confirmed Stable</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        className="w-6 h-6 rounded-lg accent-emerald-600 cursor-pointer"
                                        checked={verificationData.isVerified}
                                        onChange={e => setVerificationData({ ...verificationData, isVerified: e.target.checked })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Inspector Log</label>
                                    <textarea
                                        className="ent-input min-h-[120px] py-4 px-4 font-bold bg-slate-50 border-transparent focus:border-blue-500 shadow-sm"
                                        placeholder="Document physical optical condition, local metadata stickers, and regional node specifics..."
                                        value={verificationData.notes}
                                        onChange={e => setVerificationData({ ...verificationData, notes: e.target.value })}
                                    />
                                </div>
                                <div className="pt-4 flex gap-4">
                                    <button type="button" onClick={() => setIsVerifyModalOpen(false)} className="flex-1 btn-secondary h-14 font-black uppercase text-[11px] tracking-widest rounded-2xl">Abort</button>
                                    <button type="submit" className="flex-2 btn-primary h-14 font-black uppercase text-[11px] tracking-widest rounded-2xl shadow-blue-500/20 px-8">Seal Data Chain</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </>
            )}

            {isScheduleModalOpen && (
                <>
                    <div className="fixed inset-0 z-[100] bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsScheduleModalOpen(false)} />
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 pointer-events-none">
                        <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 pointer-events-auto">
                            <div className="px-8 py-6 bg-[#020617] text-white flex items-center justify-between border-b border-white/5">
                                <div>
                                    <h2 className="text-sm font-black uppercase tracking-[0.3em]">Protocol Scheduler</h2>
                                    <p className="text-[10px] text-blue-400 font-bold uppercase mt-1">Audit Cycle Genesis</p>
                                </div>
                                <button onClick={() => setIsScheduleModalOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handleSchedule} className="p-8 space-y-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Registry Core</label>
                                    <select
                                        className="ent-input h-14 font-black bg-slate-50 border-transparent focus:border-blue-500 appearance-none shadow-sm"
                                        value={scheduleData.assetId}
                                        onChange={e => setScheduleData({ ...scheduleData, assetId: parseInt(e.target.value) })}
                                    >
                                        <option value="0">Define Scope Focus...</option>
                                        {assets?.map(a => (
                                            <option key={a.id} value={a.id}>{a.assetCode} - {a.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Next Calibration Cycle</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-600" />
                                        <input
                                            type="date"
                                            className="ent-input pl-14 h-14 font-black bg-slate-50 border-transparent focus:border-blue-500 shadow-sm"
                                            value={scheduleData.nextAuditDate}
                                            onChange={e => setScheduleData({ ...scheduleData, nextAuditDate: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-blue-500/20">
                                        <FileText className="w-5 h-5" />
                                    </div>
                                    <p className="text-[11px] font-bold text-blue-800 leading-relaxed italic uppercase tracking-tighter">
                                        Note: Scheduling an audit cycle will lock regional metadata until the physical verifier seal is applied.
                                    </p>
                                </div>
                                <div className="pt-4 flex gap-4">
                                    <button type="button" onClick={() => setIsScheduleModalOpen(false)} className="flex-1 btn-secondary h-14 font-black uppercase text-[11px] tracking-widest rounded-2xl">Abort</button>
                                    <button type="submit" className="flex-2 btn-primary h-14 font-black uppercase text-[11px] tracking-widest rounded-2xl shadow-blue-500/20 px-8">Activate Cycle</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default CompliancePage;
