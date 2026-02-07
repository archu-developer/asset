import {
    Globe,
    Server,
    Save,
    Cpu,
    Database,
    Zap,
    Settings,
    ShieldCheck,
    Bell,
    Fingerprint
} from 'lucide-react';
import { cn } from '../../utils/cn';

const SettingsPage = () => {
    return (
        <div className="space-y-8 animate-fade-in relative pb-12 max-w-6xl">
            {/* Action Hub */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight text-slate-900">System Orchestration</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Settings className="w-3.5 h-3.5 text-blue-600" />
                        Core Parameters / Global Protocol Configuration
                    </p>
                </div>
                <button className="btn-primary h-11 px-6 shadow-blue-500/20 group">
                    <Save className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    Commit Global Changes
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Configuration Matrix */}
                <div className="lg:col-span-8 space-y-8">
                    {/* Infrastructure Section */}
                    <div className="ent-card overflow-hidden bg-white/50 backdrop-blur-md">
                        <div className="px-8 py-5 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
                            <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white">
                                <Server className="w-4 h-4" />
                            </div>
                            <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-800">Infrastructure Metadata</h2>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Primary API Gateway</label>
                                <div className="relative">
                                    <Cpu className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input type="text" className="ent-input pl-11 h-12 bg-white/80 border-slate-200 focus:border-blue-500 font-bold" defaultValue="https://api.asset.hq/v1" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Global Node Signature</label>
                                <div className="relative">
                                    <Fingerprint className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input type="text" className="ent-input pl-11 h-12 bg-white/80 border-slate-200 focus:border-blue-500 font-bold" defaultValue="HQ-MASTER-CORE" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Telemetry Sync Cycle (ms)</label>
                                <div className="relative">
                                    <Zap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input type="number" className="ent-input pl-11 h-12 bg-white/80 border-slate-200 focus:border-blue-500 font-bold" defaultValue="5000" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Data Retention Horizon (Days)</label>
                                <div className="relative">
                                    <Database className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input type="number" className="ent-input pl-11 h-12 bg-white/80 border-slate-200 focus:border-blue-500 font-bold" defaultValue="365" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Regional Defaults */}
                    <div className="ent-card overflow-hidden bg-white/50 backdrop-blur-md">
                        <div className="px-8 py-5 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
                            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/10">
                                <Globe className="w-4 h-4" />
                            </div>
                            <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-800">Territorial Defaults</h2>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Universal Currency</label>
                                <select className="ent-input h-12 bg-white/80 border-slate-200 focus:border-blue-500 font-bold appearance-none">
                                    <option>USD ($) - Federal Reserve</option>
                                    <option>EUR (€) - European Central</option>
                                    <option>GBP (£) - Bank of England</option>
                                    <option>SGD ($) - Monetary Authority</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Timezone Node</label>
                                <select className="ent-input h-12 bg-white/80 border-slate-200 focus:border-blue-500 font-bold appearance-none">
                                    <option>UTC (Coordinated Universal Time)</option>
                                    <option>GMT +0:00 (London Node)</option>
                                    <option>SGT +8:00 (Singapore Hub)</option>
                                    <option>PST -8:00 (Pacific Edge)</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Security Posture */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="ent-card p-8 bg-[#020617] text-white border-white/10 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 blur-3xl rounded-full" />

                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center border border-blue-500/20">
                                <ShieldCheck className="w-5 h-5 text-blue-500 shadow-blue-500/20" />
                            </div>
                            <h3 className="text-[11px] font-black uppercase tracking-[0.3em]">Security Protocols</h3>
                        </div>

                        <div className="space-y-6">
                            {[
                                { title: 'Hardware MFA', desc: 'Require YubiKey for SuperAdmins', enabled: true },
                                { title: 'Session Locking', desc: 'Auto-terminate after 30m idle', enabled: true },
                                { title: 'IP Whitelisting', desc: 'Restrict access to corporate VPN', enabled: false },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between group/item">
                                    <div className="flex-1">
                                        <p className="text-[13px] font-bold text-white group-hover:text-blue-400 transition-colors">{item.title}</p>
                                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">{item.desc}</p>
                                    </div>
                                    <button className={cn(
                                        "w-12 h-6 rounded-full relative transition-all duration-300",
                                        item.enabled ? 'bg-blue-600' : 'bg-slate-800'
                                    )}>
                                        <div className={cn(
                                            "absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm",
                                            item.enabled ? 'right-1' : 'left-1'
                                        )} />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="mt-10 pt-6 border-t border-white/5">
                            <button className="w-full h-12 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-[0.3em] rounded-xl border border-white/10 transition-all">
                                Regenerate Security Keys
                            </button>
                        </div>
                    </div>

                    <div className="ent-card p-8 bg-slate-50 border-slate-200/60">
                        <div className="flex items-center gap-3 mb-6">
                            <Bell className="w-5 h-5 text-slate-400" />
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Node Notification Hub</h3>
                        </div>
                        <div className="space-y-4">
                            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                                <p className="text-[12px] font-bold text-slate-800">System Broadcasts</p>
                                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Global Node Access</p>
                            </div>
                            <div className="p-4 bg-white/50 rounded-xl border border-slate-100">
                                <p className="text-[12px] font-bold text-slate-400">Regional Alerts</p>
                                <p className="text-[10px] text-slate-300 font-bold uppercase mt-1">Disabled by Administrator</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
