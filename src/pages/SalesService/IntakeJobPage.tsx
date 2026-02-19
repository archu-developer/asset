import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Wrench,
    ArrowLeft,
    Building2,
    Users,
    Car,
    FileText,
    Zap
} from 'lucide-react';
import {
    useGetCustomersQuery
} from '../../store/api/salesAndServiceApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { useGetAssetsQuery } from '../../store/api/inventoryApiSlice';
import { useInitiateIntakeMutation } from '../../store/services/serviceJobService';
import SearchableSelect from '../../components/ui/SearchableSelect';


const IntakeJobPage = () => {
    const navigate = useNavigate();
    const { data: customers } = useGetCustomersQuery();
    const { data: branches } = useGetBranchesQuery();
    const [initiateIntake, { isLoading: isCreating }] = useInitiateIntakeMutation();

    const [error, setError] = React.useState<string | null>(null);
    const [newJob, setNewJob] = React.useState({
        branchId: '',
        customerId: '',
        vehicleNumber: '',
        assetId: '',
        failureCategory: '',
        physicalCondition: '',
        complaint: '',
        diagnosis: ''
    });

    const { data: assets } = useGetAssetsQuery(
        newJob.branchId ? { locationType: 2, locationId: parseInt(newJob.branchId) } : undefined, // 2 = Branch
        { skip: !newJob.branchId }
    );

    const handleCreateJob = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        try {
            await initiateIntake({
                branchId: parseInt(newJob.branchId),
                customerId: parseInt(newJob.customerId),
                vehicleId: 0,
                vehicleNumberInput: newJob.vehicleNumber,
                assetId: parseInt(newJob.assetId),
                complaint: newJob.complaint,
                failureCategory: parseInt(newJob.failureCategory),
                physicalCondition: newJob.physicalCondition
            }).unwrap();
            navigate('/service-jobs');
        } catch (err: any) {
            const msg = err?.data?.message || err?.data?.Message || err?.message || 'An unexpected error occurred. Please try again.';
            setError(msg);
            console.error('Failed to initiate intake:', err);
        }
    };

    const failureCategories = [
        { value: '0', label: 'Wear and Tear' },
        { value: '1', label: 'Manufacturing Defect' },
        { value: '2', label: 'Accidental Damage' },
        { value: '3', label: 'Software Issue' },
        { value: '4', label: 'Electrical Failure' },
        { value: '5', label: 'Other' }
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/service-jobs')}
                        className="p-3 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-950 rounded-2xl shadow-sm border border-slate-200 transition-all active:scale-95"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Initiate Service Intake</h1>
                        <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1 flex items-center gap-2">
                            <Wrench className="w-3.5 h-3.5 text-primary-500" />
                            Security Protocol / Job Card Deployment
                        </p>
                    </div>
                </div>
            </div>

            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3">
                    <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                        <Zap className="w-4 h-4 text-red-600" />
                    </div>
                    <p className="text-sm font-bold text-red-800">{error}</p>
                </div>
            )}

            <form onSubmit={handleCreateJob} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Configuration Panel */}
                <div className="lg:col-span-12">
                    <div className="ent-card bg-white border-slate-200 shadow-xl shadow-slate-200/50">
                        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                            <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">Job Metadata Configuration</h3>
                        </div>

                        <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1">
                                    <Building2 className="w-3.5 h-3.5 text-primary-500" />
                                    Operational Branch
                                </label>
                                <SearchableSelect
                                    options={branches?.map(b => ({ value: b.id, label: b.name })) || []}
                                    value={newJob.branchId}
                                    onChange={(val) => setNewJob({ ...newJob, branchId: val.toString() })}
                                    placeholder="Select Branch..."
                                    required
                                />
                            </div>

                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1">
                                    <Users className="w-3.5 h-3.5 text-primary-500" />
                                    Retail Client
                                </label>
                                <SearchableSelect
                                    options={customers?.map(c => ({ value: c.id, label: c.name })) || []}
                                    value={newJob.customerId}
                                    onChange={(val) => setNewJob({ ...newJob, customerId: val.toString() })}
                                    placeholder="Select Customer..."
                                    required
                                />
                            </div>

                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1">
                                    <Car className="w-3.5 h-3.5 text-primary-500" />
                                    Active Vehicle Unit
                                </label>
                                <input
                                    type="text"
                                    className="w-full h-12 bg-slate-50 border border-slate-200 rounded-xl px-4 text-sm font-bold outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all placeholder:text-slate-400"
                                    placeholder="Enter Vehicle Registration Number..."
                                    value={newJob.vehicleNumber}
                                    onChange={(e) => setNewJob({ ...newJob, vehicleNumber: e.target.value })}
                                    required
                                    disabled={!newJob.customerId}
                                />
                            </div>
                        </div>

                        {/* Defective Part Identification */}
                        <div className="p-8 border-t border-slate-100 bg-slate-50/30">
                            <h4 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em] mb-6">Defective Part Identification</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="space-y-4">
                                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1">
                                        <Zap className="w-3.5 h-3.5 text-primary-500" />
                                        Select Asset (Part)
                                    </label>
                                    <SearchableSelect
                                        options={assets?.map(a => ({ value: a.id, label: `${a.assetCode} - ${a.serialNumber}` })) || []}
                                        value={newJob.assetId}
                                        onChange={(val) => setNewJob({ ...newJob, assetId: val.toString() })}
                                        placeholder="Select Defective Asset..."
                                        required
                                        disabled={!newJob.branchId}
                                    />
                                </div>

                                <div className="space-y-4">
                                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1">
                                        <FileText className="w-3.5 h-3.5 text-primary-500" />
                                        Failure Category
                                    </label>
                                    <SearchableSelect
                                        options={failureCategories}
                                        value={newJob.failureCategory}
                                        onChange={(val) => setNewJob({ ...newJob, failureCategory: val.toString() })}
                                        placeholder="Select Failure Type..."
                                        required
                                    />
                                </div>

                                <div className="space-y-4">
                                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1">
                                        <FileText className="w-3.5 h-3.5 text-primary-500" />
                                        Physical Condition
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full h-12 bg-slate-50 border border-slate-200 rounded-xl px-4 text-sm font-bold outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all placeholder:text-slate-400"
                                        placeholder="e.g., Scratched, Dented, Burnt..."
                                        value={newJob.physicalCondition}
                                        onChange={(e) => setNewJob({ ...newJob, physicalCondition: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="p-8 space-y-8 bg-slate-50/30 border-t border-slate-100">
                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1">
                                    <FileText className="w-3.5 h-3.5 text-primary-500" />
                                    Primary Complaint Observations
                                </label>
                                <textarea
                                    className="w-full bg-white border border-slate-200 rounded-2xl p-6 text-sm font-bold outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 h-32 transition-all placeholder:text-slate-300 shadow-inner"
                                    placeholder="Execute deep technical diagnosis description..."
                                    value={newJob.complaint}
                                    onChange={(e) => setNewJob({ ...newJob, complaint: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="flex justify-end gap-4">
                                <button
                                    type="button"
                                    onClick={() => navigate('/service-jobs')}
                                    className="px-8 h-14 rounded-2xl bg-white text-slate-800 text-xs font-black uppercase tracking-widest border border-slate-200 hover:bg-slate-50 transition-all"
                                >
                                    De-prioritize
                                </button>
                                <button
                                    type="submit"
                                    disabled={isCreating}
                                    className="px-12 h-14 rounded-2xl bg-slate-900 text-white text-xs font-black uppercase tracking-widest shadow-2xl shadow-slate-900/10 hover:bg-primary-500 transition-all flex items-center gap-3 active:scale-95 disabled:opacity-70"
                                >
                                    {isCreating ? <Zap className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                                    Authorize Service Protocol
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default IntakeJobPage;
