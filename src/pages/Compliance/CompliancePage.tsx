import React, { useState } from 'react';
import {
    ShieldCheck,
    Download,
    Clock,
    Terminal,
    AlertTriangle,
    Activity,
    Shield,
    Plus,
    QrCode
} from 'lucide-react';
import {
    useGetNonCompliantAssetsQuery,
    useGetAuditCyclesQuery,
    useCreateAuditCycleMutation,
    useRecordAuditVerificationMutation
} from '../../store/api/complianceApiSlice';
import { useGetAssetsQuery } from '../../store/api/assetApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';

const CompliancePage = () => {
    const { data: nonCompliantAssets, isLoading: isLoadingNC } = useGetNonCompliantAssetsQuery();
    const { data: auditCycles, isLoading: isLoadingCycles } = useGetAuditCyclesQuery();
    const { data: assets } = useGetAssetsQuery();
    const { data: branches } = useGetBranchesQuery();

    const [createCycle] = useCreateAuditCycleMutation();
    const [recordVerification] = useRecordAuditVerificationMutation();

    const [isCreateCycleModalOpen, setIsCreateCycleModalOpen] = useState(false);
    const [cycleData, setCycleData] = useState({ name: '', branchId: '', startDate: '', endDate: '' });

    const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
    const [verificationData, setVerificationData] = useState({
        auditCycleId: 0,
        assetId: 0,
        isFound: true,
        conditionAtAudit: 'Excellent',
        scannedQRId: '',
        gpsLocation: '',
        discrepancyNotes: ''
    });

    const handleCreateCycle = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createCycle({
                ...cycleData,
                branchId: cycleData.branchId ? parseInt(cycleData.branchId) : null,
                startDate: new Date(cycleData.startDate).toISOString(),
                endDate: new Date(cycleData.endDate).toISOString()
            }).unwrap();
            setIsCreateCycleModalOpen(false);
            setCycleData({ name: '', branchId: '', startDate: '', endDate: '' });
        } catch (err) {
            console.error('Audit Cycle Creation Error:', err);
        }
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await recordVerification(verificationData).unwrap();
            setIsVerifyModalOpen(false);
            setVerificationData({
                auditCycleId: 0,
                assetId: 0,
                isFound: true,
                conditionAtAudit: 'Excellent',
                scannedQRId: '',
                gpsLocation: '',
                discrepancyNotes: ''
            });
        } catch (err) {
            console.error('Audit Verification Error:', err);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Action Hub */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Governance & Audit</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Shield className="w-3.5 h-3.5 text-blue-600" />
                        Regulatory Oversight / Physical Verification Node
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsCreateCycleModalOpen(true)}
                        className="btn-secondary h-11 px-5"
                    >
                        <Plus className="w-4 h-4" /> Initialize Audit Cycle
                    </button>
                    <button
                        onClick={() => setIsVerifyModalOpen(true)}
                        className="btn-primary h-11 px-6 shadow-blue-500/20"
                    >
                        <QrCode className="w-4 h-4" /> Live Verification
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Active Audit Stream */}
                <div className="lg:col-span-8 space-y-6">
                    {isLoadingCycles ? (
                        <div className="ent-card p-12 text-center text-slate-400 font-bold uppercase tracking-widest">Synchronizing Audit Datastream...</div>
                    ) : (auditCycles?.length ?? 0) === 0 ? (
                        <div className="ent-card p-12 text-center space-y-4 bg-slate-50 border-dashed border-2 border-slate-200">
                            <Shield className="w-12 h-12 text-slate-300 mx-auto" />
                            <p className="font-black text-slate-600 uppercase tracking-widest">No Active Audit Cycles Detected</p>
                            <button onClick={() => setIsCreateCycleModalOpen(true)} className="btn-primary h-10 px-6">Initialize First Cycle</button>
                        </div>
                    ) : auditCycles?.map((audit) => (
                        <div key={audit.id} className="ent-card p-8 space-y-8 bg-white/50 backdrop-blur-md relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2 group-hover:bg-blue-500/10 transition-colors" />

                            <div className="flex items-start justify-between relative z-10">
                                <div>
                                    <span className="font-mono text-[10px] font-black text-blue-600 bg-blue-50/50 px-2.5 py-1 rounded border border-blue-100 uppercase tracking-widest">CYC-{audit.id.toString().padStart(4, '0')}</span>
                                    <h3 className="text-2xl font-black text-slate-900 mt-4 tracking-tight uppercase">{audit.name}</h3>
                                    <p className="text-[11px] text-slate-500 font-black uppercase tracking-widest mt-1.5 flex items-center gap-2">
                                        <Activity className="w-3.5 h-3.5 text-blue-400" /> Status: {audit.status}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <div className="px-3 py-1 bg-slate-900 text-white rounded text-[10px] font-black uppercase tracking-widest">Active Pipeline</div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-2 relative z-10">
                                <div className="bg-white/40 p-5 rounded-2xl border border-slate-200/50 shadow-sm backdrop-blur-sm">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Start Date</p>
                                    <p className="text-sm font-black text-slate-950 mt-2">{new Date(audit.startDate).toLocaleDateString()}</p>
                                </div>
                                <div className="bg-white/40 p-5 rounded-2xl border border-slate-200/50 shadow-sm backdrop-blur-sm">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">End Date</p>
                                    <p className="text-sm font-black text-slate-950 mt-2">{new Date(audit.endDate).toLocaleDateString()}</p>
                                </div>
                                <div className="bg-white/40 p-5 rounded-2xl border border-slate-200/50 shadow-sm backdrop-blur-sm">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Regional Node</p>
                                    <p className="text-sm font-black text-slate-950 mt-2">{audit.targetBranch?.name || 'All Branches'}</p>
                                </div>
                                <div className="bg-blue-50/40 p-5 rounded-2xl border border-blue-200/50 shadow-sm backdrop-blur-sm flex flex-col justify-center">
                                    <button className="btn-primary h-10 px-4 text-[10px] font-black uppercase">Verify Nodes</button>
                                </div>
                            </div>

                            <div className="pt-6 flex items-center justify-between border-t border-slate-100/50 relative z-10">
                                <p className="text-[11px] font-black text-slate-500 flex items-center gap-2 uppercase tracking-tight">
                                    <Clock className="w-4 h-4 text-orange-500" /> Compliance Hardline: {new Date(audit.endDate).toDateString()}
                                </p>
                                <button className="text-[11px] font-black text-blue-600 uppercase tracking-[0.2em] hover:text-blue-700 flex items-center gap-2 group/btn">
                                    Audit Intelligence <Terminal className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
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
                                Systemic volatility detected. {nonCompliantAssets?.length || 0} non-compliant nodes identified in the global registry.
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
                                { label: 'Audit Chain Sync', status: 'Active', color: 'emerald' },
                                { label: 'Compliance Health', status: nonCompliantAssets?.length === 0 ? 'Optimal' : 'Compromised', color: nonCompliantAssets?.length === 0 ? 'emerald' : 'red' },
                                { label: 'Physical Bindings', status: 'Locked', color: 'emerald' },
                            ].map((stat, i) => (
                                <div key={i} className="flex items-center justify-between border-b border-blue-100/50 pb-4">
                                    <span className="text-[13px] font-bold text-slate-600">{stat.label}</span>
                                    <span className={`text-[11px] font-black uppercase text-${stat.color}-600 bg-${stat.color}-50 px-2 py-0.5 rounded`}>{stat.status}</span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8 pt-6 border-t border-blue-100">
                            <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest text-center">Protocol Registry v1.0.4</p>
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

            {/* Modals */}
            {isCreateCycleModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 bg-slate-50">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-xl font-black text-slate-900 tracking-tight">Audit Cycle Genesis</h3>
                                <button onClick={() => setIsCreateCycleModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Protocol Scheduling System</p>
                        </div>
                        <form onSubmit={handleCreateCycle} className="p-8 space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Cycle Designation</label>
                                <input
                                    type="text"
                                    className="ent-input h-12 bg-slate-50 border-slate-200"
                                    placeholder="e.g., Q2 Regional Technical Audit 2026"
                                    value={cycleData.name}
                                    onChange={e => setCycleData({ ...cycleData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Regional Scope</label>
                                <select
                                    className="ent-input h-12 bg-slate-50 border-slate-200 appearance-none"
                                    value={cycleData.branchId}
                                    onChange={e => setCycleData({ ...cycleData, branchId: e.target.value })}
                                >
                                    <option value="">Global Network (All Branches)</option>
                                    {branches?.map(b => (
                                        <option key={b.id} value={b.id}>{b.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Start Lock</label>
                                    <input
                                        type="date"
                                        className="ent-input h-12 bg-slate-50 border-slate-200"
                                        value={cycleData.startDate}
                                        onChange={e => setCycleData({ ...cycleData, startDate: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">End Hardline</label>
                                    <input
                                        type="date"
                                        className="ent-input h-12 bg-slate-50 border-slate-200"
                                        value={cycleData.endDate}
                                        onChange={e => setCycleData({ ...cycleData, endDate: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setIsCreateCycleModalOpen(false)} className="flex-1 h-12 rounded-xl text-xs font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50">Abort</button>
                                <button type="submit" className="flex-1 h-12 rounded-xl text-xs font-black uppercase tracking-widest bg-blue-600 text-white shadow-xl">Engage Cycle</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isVerifyModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 bg-[#020617] text-white">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-xl font-black tracking-tight">Node Verification</h3>
                                <button onClick={() => setIsVerifyModalOpen(false)} className="text-white/40 hover:text-white">
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>
                            <p className="text-xs font-bold text-blue-400 uppercase tracking-widest">Physical Integrity Seal</p>
                        </div>
                        <form onSubmit={handleVerify} className="p-8 space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Audit Context</label>
                                <select
                                    className="ent-input h-12 bg-slate-50 border-slate-200"
                                    value={verificationData.auditCycleId}
                                    onChange={e => setVerificationData({ ...verificationData, auditCycleId: parseInt(e.target.value) })}
                                    required
                                >
                                    <option value="0">Select Active Cycle...</option>
                                    {auditCycles?.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Target Node</label>
                                <select
                                    className="ent-input h-12 bg-slate-50 border-slate-200"
                                    value={verificationData.assetId}
                                    onChange={e => setVerificationData({ ...verificationData, assetId: parseInt(e.target.value) })}
                                    required
                                >
                                    <option value="0">Identify Asset Node...</option>
                                    {assets?.map(a => (
                                        <option key={a.id} value={a.id}>{a.assetCode} - {a.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Discovery Result</label>
                                    <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200">
                                        <button
                                            type="button"
                                            onClick={() => setVerificationData({ ...verificationData, isFound: true })}
                                            className={cn("flex-1 h-10 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", verificationData.isFound ? "bg-emerald-600 text-white shadow-lg" : "text-slate-400")}
                                        >FOUND</button>
                                        <button
                                            type="button"
                                            onClick={() => setVerificationData({ ...verificationData, isFound: false })}
                                            className={cn("flex-1 h-10 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", !verificationData.isFound ? "bg-red-600 text-white shadow-lg" : "text-slate-400")}
                                        >MISSING</button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Technical State</label>
                                    <select
                                        className="ent-input h-12 bg-slate-50 border-slate-200"
                                        value={verificationData.conditionAtAudit}
                                        onChange={e => setVerificationData({ ...verificationData, conditionAtAudit: e.target.value })}
                                    >
                                        <option>Excellent</option>
                                        <option>Good</option>
                                        <option>Fair</option>
                                        <option>Requires Repair</option>
                                        <option>Critical Failure</option>
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Discrepancy Intelligence</label>
                                <textarea
                                    className="ent-input h-24 bg-slate-50 border-slate-200 p-4"
                                    placeholder="Log anomalies or local node discrepancies..."
                                    value={verificationData.discrepancyNotes}
                                    onChange={e => setVerificationData({ ...verificationData, discrepancyNotes: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setIsVerifyModalOpen(false)} className="flex-1 h-12 rounded-xl text-xs font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50">Abort</button>
                                <button type="submit" className="flex-1 h-12 rounded-xl text-xs font-black uppercase tracking-widest bg-blue-600 text-white shadow-xl">Seal Verification</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// Simplified CN
function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ');
}

// Mock XCircle if not available (though it should be)
const XCircle = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

export default CompliancePage;
