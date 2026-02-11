import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    GitBranch,
    Plus,
    Search,
    MapPin,
    Activity,
    ChevronRight,
    Building2,
    Shield,
    Globe,
    Zap,
    Server,
    Pencil,
    Trash2,
    Loader2
} from 'lucide-react';
import { cn } from '../../utils/cn';
import {
    useGetRegionsQuery,
    useGetDistrictsQuery,
    useGetBranchesQuery,
    useDeleteBranchMutation
} from '../../store/api/organizationApiSlice';

const OrganizationExplorer = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'REGIONS' | 'DISTRICTS' | 'BRANCHES'>('DISTRICTS');
    const { data: regions, isLoading: regionsLoading, error: regionsError } = useGetRegionsQuery();
    const { data: districts, isLoading: districtsLoading, error: districtsError } = useGetDistrictsQuery();
    const { data: branches, isLoading: branchesLoading, error: branchesError } = useGetBranchesQuery();

    const [deleteBranch, { isLoading: isDeleting }] = useDeleteBranchMutation();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDistrictId, setSelectedDistrictId] = useState<number | null>(null);
    const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: number | null; name: string }>({
        isOpen: false,
        id: null,
        name: ''
    });

    console.log('OrganizationExplorer Render:', {
        regions, regionsLoading, regionsError,
        districts, districtsLoading, districtsError,
        branches, branchesLoading, branchesError
    });

    if (regionsError || districtsError || branchesError) {
        console.error('Organization Data Error:', { regionsError, districtsError, branchesError });
    }

    const stats = [
        { name: 'Service Areas (Districts)', value: districts?.length || 0, icon: MapPin, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        { name: 'Warehouses / Branches', value: branches?.length || 0, icon: GitBranch, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { name: 'Spare Parts Stock', value: '45,820', icon: Shield, color: 'text-amber-600', bg: 'bg-amber-50' },
    ];

    const handleDeleteClick = (id: number, name: string) => {
        setDeleteModal({ isOpen: true, id, name });
    };

    const confirmDelete = async () => {
        if (deleteModal.id) {
            try {
                await deleteBranch(deleteModal.id).unwrap();
                setDeleteModal({ isOpen: false, id: null, name: '' });
            } catch (error) {
                console.error("Failed to delete branch:", error);
                alert("Failed to delete organization. Please try again.");
            }
        }
    };

    const filteredDistricts = districts?.filter(d =>
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        `DST-${d.id}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredBranches = branches?.filter(b => {
        const matchesSearch = b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (b.code && b.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (b.location && b.location.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesDistrict = selectedDistrictId ? b.districtId === selectedDistrictId : true;

        return matchesSearch && matchesDistrict;
    });

    const selectedDistrictName = districts?.find(d => d.id === selectedDistrictId)?.name;

    return (
        <div className="space-y-8 animate-fade-in relative pb-12">

            {/* Delete Confirmation Modal */}
            {deleteModal.isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full animate-in zoom-in-95 duration-200">
                        <div className="flex flex-col items-center text-center space-y-4">
                            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
                                <Trash2 className="w-8 h-8 text-red-600" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-slate-900">Delete Organization?</h3>
                                <p className="text-sm text-slate-500 mt-2 font-medium">
                                    Are you sure you want to delete <span className="text-slate-900 font-bold">"{deleteModal.name}"</span>?
                                    <br />This action cannot be undone.
                                </p>
                            </div>
                            <div className="flex gap-3 w-full pt-2">
                                <button
                                    onClick={() => setDeleteModal({ isOpen: false, id: null, name: '' })}
                                    className="flex-1 h-11 border-2 border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmDelete}
                                    disabled={isDeleting}
                                    className="flex-1 h-11 bg-red-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-700 transition-colors shadow-lg shadow-red-500/30 flex items-center justify-center gap-2"
                                >
                                    {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Yes, Delete'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ... (Action Hub, Pulse, Navigator, Search) ... */}

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Company Structure</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-blue-600" />
                        Districts → Warehouses / Branches
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate('/branches/create')}
                        className="flex items-center gap-2 px-6 h-11 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-blue-600 transition-all shadow-xl shadow-slate-900/10"
                    >
                        <Plus className="w-4 h-4" />
                        Add Location
                    </button>
                </div>
            </div>

            {/* High-Level Pulse */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div key={stat.name} className="ent-card p-5 bg-white flex items-center gap-4 group">
                        <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", stat.bg)}>
                            <stat.icon className={cn("w-6 h-6", stat.color)} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.name}</p>
                            <p className="text-2xl font-black text-slate-950">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Hierarchy Navigator */}
            <div className="ent-card p-1.5 bg-slate-100/50 border-slate-200/60 flex items-center gap-2 max-w-fit">
                {['DISTRICTS', 'BRANCHES'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab as any)}
                        className={cn(
                            "px-6 h-10 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                            activeTab === tab
                                ? "bg-white text-blue-600 shadow-sm border border-slate-200/50"
                                : "text-slate-500 hover:text-slate-900"
                        )}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Intelligent Search Matrix */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder={`Search ${activeTab.toLowerCase()} by name, code or authority...`}
                        className="ent-input pl-11 h-12 bg-white border-transparent focus:border-blue-500 shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                {selectedDistrictId && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-xl animate-in slide-in-from-left-2 transition-all">
                        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest leading-none">
                            Filtering by: {selectedDistrictName || `DST-${selectedDistrictId}`}
                        </span>
                        <button
                            onClick={() => setSelectedDistrictId(null)}
                            className="p-1 hover:bg-indigo-100 rounded-md text-indigo-400 hover:text-indigo-600 transition-colors"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    </div>
                )}
            </div>

            {/* Registry Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {activeTab === 'REGIONS' && regions?.map((r: any) => (
                    // ... (Region Card content)
                    <div key={r.id} className="ent-card p-6 bg-white hover:border-blue-500/30 transition-all group relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-2xl rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg">
                                <Globe className="w-5 h-5" />
                            </div>
                            <span className="font-mono text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 uppercase">REG-{r.id}</span>
                        </div>
                        <h3 className="text-xl font-black text-slate-950 tracking-tight">{r.name}</h3>
                        <p className="text-[11px] text-slate-500 font-bold uppercase mt-1 tracking-tight">Global Operational Zone</p>

                        <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div>
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Compliance</p>
                                    <p className="text-xs font-bold text-slate-900 leading-none mt-1">98.2%</p>
                                </div>
                                <div className="w-px h-6 bg-slate-100" />
                                <div>
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Uptime</p>
                                    <p className="text-xs font-bold text-slate-900 leading-none mt-1">99.9%</p>
                                </div>
                            </div>
                            <button className="p-2 hover:bg-slate-50 rounded-lg transition-colors group/link text-slate-400 hover:text-blue-600">
                                <ChevronRight className="w-5 h-5 group-hover/link:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                ))}

                {activeTab === 'DISTRICTS' && filteredDistricts?.map((d) => (
                    // ... (District Card content)
                    <div
                        key={d.id}
                        onClick={() => {
                            setSelectedDistrictId(d.id);
                            setActiveTab('BRANCHES');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="ent-card p-6 bg-white hover:border-indigo-500/30 transition-all group relative overflow-hidden cursor-pointer"
                    >
                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 blur-2xl rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg">
                                <MapPin className="w-5 h-5" />
                            </div>
                            <span className="font-mono text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 uppercase">DST-{d.id}</span>
                        </div>
                        <h3 className="text-xl font-black text-slate-950 tracking-tight">{d.name}</h3>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-bold uppercase mt-2 tracking-tight">
                            <Globe className="w-3.5 h-3.5 text-slate-400" /> Linked to Region {d.regionId}
                        </div>

                        <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                            <div className="flex -space-x-2">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="w-7 h-7 rounded-lg border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-500 uppercase tabular-nums">U{i}</div>
                                ))}
                            </div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Operations</span>
                        </div>
                    </div>
                ))}

                {activeTab === 'BRANCHES' && filteredBranches?.map((b) => (
                    <div key={b.id} className="ent-card p-6 bg-white hover:border-emerald-500/30 transition-all group relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-2xl rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-lg">
                                <GitBranch className="w-5 h-5" />
                            </div>
                            <span className="font-mono text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase">{b.code || `BR-${b.id}`}</span>
                        </div>
                        <h3 className="text-xl font-black text-slate-950 tracking-tight">{b.name}</h3>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-bold uppercase mt-2 tracking-tight">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" /> {b.location}
                        </div>

                        <div className="space-y-3 mt-6">
                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                                <span>Warehouse Capacity</span>
                                <span className="text-slate-600 font-mono">2,450 / 15,000 Units</span>
                            </div>
                            <div className="w-full bg-slate-50 h-1 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 w-[15%]" />
                            </div>
                        </div>

                        {/* Action Buttons for Card */}
                        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-50">
                            <button
                                onClick={(e) => { e.stopPropagation(); navigate(`/branches/edit/${b.id}`); }}
                                className="flex-1 py-2 rounded-lg bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2"
                            >
                                <Pencil className="w-3 h-3" /> Edit
                            </button>
                            <button
                                onClick={(e) => { e.stopPropagation(); handleDeleteClick(b.id, b.name); }}
                                className="flex-1 py-2 rounded-lg bg-red-50 text-red-600 text-[10px] font-black uppercase hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                            >
                                <Trash2 className="w-3 h-3" /> Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Entity Ledger */}
            <div className="ent-table-container mt-12 overflow-hidden border border-slate-200/60 shadow-2xl shadow-slate-200/50 bg-white">
                <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white">
                            <Zap className="w-4 h-4" />
                        </div>
                        <h3 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em]">Operational Telemetry</h3>
                    </div>
                    <span className="text-[10px] font-black text-emerald-600 flex items-center gap-2 uppercase tracking-widest">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Network Core Active
                    </span>
                </div>
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="px-8 py-5">Entity Chain</th>
                            <th>Current State</th>
                            <th>Resource Matrix</th>
                            <th>Authority Status</th>
                            <th className="text-right px-8">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {((activeTab === 'BRANCHES' ? filteredBranches : branches) || []).slice(0, 5).map((b) => (
                            <tr key={b.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer group" onClick={() => navigate(`/branches/view/${b.id}`)}>
                                <td className="px-8 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all">
                                            <Building2 className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-900">{b.name}</p>
                                            <p className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-tight mt-0.5">
                                                Hierarchy: Dist-{b.districtId} <ChevronRight className="w-2.5 h-2.5 mx-1" /> Branch
                                            </p>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <span className="ent-badge ent-badge-green">
                                        <Activity className="w-3 h-3 mr-1.5" /> STABLE
                                    </span>
                                </td>
                                <td>
                                    <div className="flex items-center gap-2">
                                        <Server className="w-3.5 h-3.5 text-slate-400" />
                                        <span className="text-[11px] font-black text-slate-700 uppercase tracking-widest">Inventory Nodes</span>
                                    </div>
                                </td>
                                <td className="">
                                    <span className="text-[11px] font-mono font-black text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100 uppercase">{b.code || 'ACTIVE'}</span>
                                </td>
                                <td className="text-right px-8">
                                    <div className="flex items-center justify-end gap-2">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); navigate(`/branches/edit/${b.id}`); }}
                                            className="p-2 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors"
                                        >
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleDeleteClick(b.id, b.name); }}
                                            className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default OrganizationExplorer;

