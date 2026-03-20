import { useState } from 'react';
import { BarChart2, Wrench, AlertTriangle, Clock, IndianRupee } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useGetMaintenanceReportQuery } from '../../store/api/maintenanceApiSlice';

const tabs = [
    { id: 'serviced', label: 'Serviced This Month', icon: Wrench },
    { id: 'upcoming', label: 'Upcoming Schedule', icon: Clock },
    { id: 'overdue', label: 'Overdue Tasks', icon: AlertTriangle },
    { id: 'cost', label: 'Cost Per Asset', icon: IndianRupee },
];

const MaintenanceReport = () => {
    const [activeTab, setActiveTab] = useState('serviced');
    const today = new Date();
    const [month, setMonth] = useState(today.getMonth() + 1);
    const [year, setYear] = useState(today.getFullYear());

    const { data: report, isLoading } = useGetMaintenanceReportQuery({ month, year });

    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
    const fmtCurrency = (amount: number) => amount ? amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }) : '₹0';

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            );
        }

        if (!report) return <div className="flex items-center justify-center py-16 text-slate-400 text-sm font-bold">No data available</div>;

        if (activeTab === 'serviced') {
            const items = report.servicedThisMonth || [];
            return items.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm font-bold">No services this month</div>
            ) : (
                <table className="ent-table">
                    <thead><tr><th>Asset</th><th>Service Date</th><th>Type</th><th>Technician</th><th className="text-right">Cost</th></tr></thead>
                    <tbody>
                        {items.map((item: any, i: number) => (
                            <tr key={i} className="hover:bg-slate-50/50">
                                <td><p className="text-xs font-bold text-slate-900">{item.assetName}</p><p className="text-[10px] text-slate-400 font-mono">{item.assetCode}</p></td>
                                <td className="text-xs text-slate-600">{fmtDate(item.serviceDate)}</td>
                                <td><span className={cn('ent-badge', item.serviceType === 'Preventive' ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-orange-100 text-orange-700 border-orange-200')}>{item.serviceType}</span></td>
                                <td className="text-xs text-slate-600">{item.technicianName || '—'}</td>
                                <td className="text-xs text-right font-bold text-slate-800">{fmtCurrency(item.cost)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            );
        }

        if (activeTab === 'upcoming') {
            const items = report.upcomingSchedule || [];
            return items.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm font-bold">No upcoming maintenance</div>
            ) : (
                <table className="ent-table">
                    <thead><tr><th>Asset</th><th>Frequency</th><th>Next Service Date</th><th>Technician</th></tr></thead>
                    <tbody>
                        {items.map((item: any, i: number) => (
                            <tr key={i} className="hover:bg-slate-50/50">
                                <td><p className="text-xs font-bold text-slate-900">{item.assetName}</p><p className="text-[10px] text-slate-400 font-mono">{item.assetCode}</p></td>
                                <td className="text-xs text-slate-600">{item.maintenanceFrequency}</td>
                                <td className="text-xs text-slate-600">{fmtDate(item.nextServiceDate)}</td>
                                <td className="text-xs text-slate-600">{item.assignedTechnician || '—'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            );
        }

        if (activeTab === 'overdue') {
            const items = report.overdueTasks || [];
            return items.length === 0 ? (
                <div className="text-center py-12 text-emerald-600 font-bold text-sm">No overdue tasks</div>
            ) : (
                <table className="ent-table">
                    <thead><tr><th>Asset</th><th>Next Service Date</th><th>Days Overdue</th><th>Technician</th></tr></thead>
                    <tbody>
                        {items.map((item: any, i: number) => (
                            <tr key={i} className="bg-red-50/30 hover:bg-red-50/50">
                                <td><p className="text-xs font-bold text-slate-900">{item.assetName}</p><p className="text-[10px] text-slate-400 font-mono">{item.assetCode}</p></td>
                                <td className="text-xs text-red-600 font-bold">{fmtDate(item.nextServiceDate)}</td>
                                <td><span className="ent-badge bg-red-100 text-red-700 border-red-200">{item.daysOverdue}d overdue</span></td>
                                <td className="text-xs text-slate-600">{item.assignedTechnician || '—'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            );
        }

        if (activeTab === 'cost') {
            const items = report.costPerAsset || [];
            return items.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm font-bold">No cost data available</div>
            ) : (
                <table className="ent-table">
                    <thead><tr><th>Asset</th><th className="text-right">Total Cost</th><th className="text-right">Services Count</th><th className="text-right">Avg Cost</th></tr></thead>
                    <tbody>
                        {items.sort((a: any, b: any) => b.totalCost - a.totalCost).map((item: any, i: number) => (
                            <tr key={i} className="hover:bg-slate-50/50">
                                <td><p className="text-xs font-bold text-slate-900">{item.assetName}</p><p className="text-[10px] text-slate-400 font-mono">{item.assetCode}</p></td>
                                <td className="text-xs text-right font-black text-slate-900">{fmtCurrency(item.totalCost)}</td>
                                <td className="text-xs text-right text-slate-600">{item.servicesCount}</td>
                                <td className="text-xs text-right text-slate-600">{fmtCurrency(item.avgCost)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            );
        }

        return null;
    };

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Maintenance Report</h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                        <BarChart2 className="w-3.5 h-3.5 text-primary-500" />
                        Comprehensive maintenance analytics
                    </p>
                </div>
                <div className="flex gap-2">
                    <select value={month} onChange={e => setMonth(Number(e.target.value))} className="ent-input w-36">
                        {['January','February','March','April','May','June','July','August','September','October','November','December'].map((m, i) => (
                            <option key={i} value={i + 1}>{m}</option>
                        ))}
                    </select>
                    <input type="number" value={year} onChange={e => setYear(Number(e.target.value))} className="ent-input w-24" min="2020" max="2099" />
                </div>
            </div>

            {/* Summary Cards */}
            {report && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                        { label: 'Serviced', value: report.servicedThisMonth?.length || 0, icon: Wrench, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                        { label: 'Upcoming', value: report.upcomingSchedule?.length || 0, icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
                        { label: 'Overdue', value: report.overdueTasks?.length || 0, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
                        { label: 'Total Cost', value: fmtCurrency(report.totalCost || 0), icon: IndianRupee, color: 'text-primary-600', bg: 'bg-primary-50' },
                    ].map(card => (
                        <div key={card.label} className="ent-card p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <div className={cn('p-1.5 rounded-lg', card.bg)}>
                                    <card.icon className={cn('w-4 h-4', card.color)} />
                                </div>
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{card.label}</p>
                            </div>
                            <p className="text-xl font-black text-slate-900">{card.value}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Tabs */}
            <div className="border-b border-slate-200">
                <div className="flex gap-1 overflow-x-auto">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                'flex items-center gap-2 px-4 py-2.5 text-xs font-black whitespace-nowrap border-b-2 transition-all',
                                activeTab === tab.id
                                    ? 'border-primary-500 text-primary-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                            )}
                        >
                            <tab.icon className="w-3.5 h-3.5" />
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tab Content */}
            <div className="ent-table-container">
                {renderContent()}
            </div>
        </div>
    );
};

export default MaintenanceReport;
