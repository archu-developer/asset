import React, { useState } from 'react';
import {
    Plus,
    QrCode,
    XCircle,
    ShieldCheck,
    AlertTriangle
} from 'lucide-react';
import {
    useGetAuditCyclesQuery,
    useCreateAuditCycleMutation,
    useRecordAuditVerificationMutation
} from '../../store/api/inventoryAuditApiSlice';
import { useGetInventoryAlertsQuery } from '../../store/api/inventoryIntelligenceApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';

const CompliancePage = () => {
    const { data: alerts } = useGetInventoryAlertsQuery();
    const { data: auditCycles, isLoading: isLoadingCycles } = useGetAuditCyclesQuery();
    const { data: branches } = useGetBranchesQuery();

    const [createCycle] = useCreateAuditCycleMutation();
    const [recordVerification] = useRecordAuditVerificationMutation();

    const [isCreateCycleModalOpen, setIsCreateCycleModalOpen] = useState(false);
    const [cycleData, setCycleData] = useState({ name: '', branchId: '', startDate: '', endDate: '' });

    const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
    const [verificationData, setVerificationData] = useState({
        auditCycleId: 0,
        partMasterId: 0,
        isFound: true,
        conditionAtAudit: 'Excellent',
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
                partMasterId: 0,
                isFound: true,
                conditionAtAudit: 'Excellent',
                discrepancyNotes: ''
            });
        } catch (err) {
            console.error('Audit Verification Error:', err);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Audit & Governance</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                        Verification Node / Regulatory Integrity Control
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => setIsCreateCycleModalOpen(true)} className="btn-secondary h-11 px-5">
                        <Plus className="w-4 h-4" /> New Cycle
                    </button>
                    <button onClick={() => setIsVerifyModalOpen(true)} className="btn-primary h-11 px-6 shadow-blue-500/20">
                        <QrCode className="w-4 h-4" /> Live Verification
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Cycles */}
                <div className="lg:col-span-8 space-y-6">
                    {isLoadingCycles ? (
                        <div className="ent-card p-12 text-center text-slate-400 font-bold uppercase tracking-widest">Synchronizing Audit Datastream...</div>
                    ) : (auditCycles?.length ?? 0) === 0 ? (
                        <div className="ent-card p-12 text-center bg-slate-50 border-dashed border-2 border-slate-200 rounded-[2rem]">
                            <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                            <p className="font-black text-slate-400 uppercase tracking-widest text-[10px]">No Active Audit Cycles</p>
                        </div>
                    ) : auditCycles?.map((audit: any) => (
                        <div key={audit.id} className="ent-card p-8 bg-white border-slate-200/60 shadow-sm relative overflow-hidden group">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <span className="font-mono text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded">CYC-{audit.id}</span>
                                    <h3 className="text-xl font-black text-slate-900 mt-2 uppercase">{audit.name}</h3>
                                </div>
                                <span className="px-3 py-1 bg-slate-900 text-white rounded text-[10px] font-black uppercase tracking-widest">Active</span>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Timeline</p>
                                    <p className="text-xs font-bold text-slate-800">{new Date(audit.startDate).toLocaleDateString()} - {new Date(audit.endDate).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Target Branch</p>
                                    <p className="text-xs font-bold text-slate-800">{audit.branchId ? `Branch #${audit.branchId} ` : 'Global'}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Integrity Panel */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                    <div className="bg-[#020617] rounded-3xl p-8 text-white">
                        <div className="flex items-center gap-3 mb-6">
                            <AlertTriangle className="w-6 h-6 text-red-500 animate-pulse" />
                            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Integrity Score</h3>
                        </div>
                        <p className="text-2xl font-black tracking-tighter mb-2">94.2%</p>
                        <p className="text-[10px] font-bold text-slate-400 leading-relaxed">
                            {alerts?.length || 0} active anomalies detected in the stock registry. Immediate verification protocols recommended.
                        </p>
                    </div>
                </div>
            </div>

            {/* Verification Table */}
            <div className="ent-card overflow-hidden bg-white border-slate-200/60 shadow-sm mt-8">
                <div className="px-8 py-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                    <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Identity Anomaly Ledger</h3>
                </div>
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th>Part Identity</th>
                            <th>Current Anomaly</th>
                            <th>Severity</th>
                            <th className="text-right px-8">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {alerts?.map((alert: any) => (
                            <tr key={alert.id} className="hover:bg-red-50/30 transition-colors">
                                <td className="font-black text-slate-900 uppercase text-xs">{alert.message}</td>
                                <td className="font-mono text-[10px] text-slate-500">{new Date(alert.createdAt).toLocaleString()}</td>
                                <td>
                                    <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-black uppercase">Critical</span>
                                </td>
                                <td className="text-right px-8">
                                    <button className="text-xs font-black text-blue-600 hover:underline uppercase">Resolve</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Create Cycle Modal */}
            {isCreateCycleModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
                    <div className="w-full max-w-lg bg-white rounded-[2rem] shadow-2xl overflow-hidden p-8">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Audit Genesis</h3>
                            <button onClick={() => setIsCreateCycleModalOpen(false)}><XCircle className="w-6 h-6 text-slate-300" /></button>
                        </div>
                        <form onSubmit={handleCreateCycle} className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Cycle Name</label>
                                <input className="w-full h-12 bg-slate-100 rounded-xl px-4 text-sm font-bold outline-none" value={cycleData.name} onChange={e => setCycleData({ ...cycleData, name: e.target.value })} required />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Node Scope</label>
                                <select className="w-full h-12 bg-slate-100 rounded-xl px-4 text-sm font-bold outline-none appearance-none" value={cycleData.branchId} onChange={e => setCycleData({ ...cycleData, branchId: e.target.value })}>
                                    <option value="">Global Network</option>
                                    {branches?.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Start Date</label>
                                    <input type="date" className="w-full h-12 bg-slate-100 rounded-xl px-4 text-sm font-bold outline-none" value={cycleData.startDate} onChange={e => setCycleData({ ...cycleData, startDate: e.target.value })} required />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">End Date</label>
                                    <input type="date" className="w-full h-12 bg-slate-100 rounded-xl px-4 text-sm font-bold outline-none" value={cycleData.endDate} onChange={e => setCycleData({ ...cycleData, endDate: e.target.value })} required />
                                </div>
                            </div>
                            <button className="w-full h-14 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest mt-4">Engage Protocol</button>
                        </form>
                    </div>
                </div>
            )}

            {/* Verification Modal */}
            {isVerifyModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
                    <div className="w-full max-w-lg bg-white rounded-[2rem] shadow-2xl overflow-hidden p-8">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Live Verification</h3>
                            <button onClick={() => setIsVerifyModalOpen(false)}><XCircle className="w-6 h-6 text-slate-300" /></button>
                        </div>
                        <form onSubmit={handleVerify} className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Audit Cycle</label>
                                <select
                                    className="w-full h-12 bg-slate-100 rounded-xl px-4 text-sm font-bold outline-none appearance-none"
                                    value={verificationData.auditCycleId}
                                    onChange={e => setVerificationData({ ...verificationData, auditCycleId: parseInt(e.target.value) })}
                                    required
                                >
                                    <option value={0}>Select Cycle</option>
                                    {auditCycles?.map((cycle: any) => <option key={cycle.id} value={cycle.id}>{cycle.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Part Master ID</label>
                                <input
                                    type="number"
                                    className="w-full h-12 bg-slate-100 rounded-xl px-4 text-sm font-bold outline-none"
                                    value={verificationData.partMasterId || ''}
                                    onChange={e => setVerificationData({ ...verificationData, partMasterId: parseInt(e.target.value) })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Item Found?</label>
                                <select
                                    className="w-full h-12 bg-slate-100 rounded-xl px-4 text-sm font-bold outline-none appearance-none"
                                    value={verificationData.isFound ? 'true' : 'false'}
                                    onChange={e => setVerificationData({ ...verificationData, isFound: e.target.value === 'true' })}
                                >
                                    <option value="true">Yes</option>
                                    <option value="false">No</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Condition</label>
                                <select
                                    className="w-full h-12 bg-slate-100 rounded-xl px-4 text-sm font-bold outline-none appearance-none"
                                    value={verificationData.conditionAtAudit}
                                    onChange={e => setVerificationData({ ...verificationData, conditionAtAudit: e.target.value })}
                                >
                                    <option value="Excellent">Excellent</option>
                                    <option value="Good">Good</option>
                                    <option value="Fair">Fair</option>
                                    <option value="Poor">Poor</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Discrepancy Notes</label>
                                <textarea
                                    className="w-full h-24 bg-slate-100 rounded-xl px-4 py-3 text-sm font-bold outline-none resize-none"
                                    value={verificationData.discrepancyNotes}
                                    onChange={e => setVerificationData({ ...verificationData, discrepancyNotes: e.target.value })}
                                    placeholder="Optional notes..."
                                />
                            </div>
                            <button type="submit" className="w-full h-14 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest mt-4">Record Verification</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CompliancePage;
