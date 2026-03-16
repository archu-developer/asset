import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, ToggleLeft, ToggleRight, Pencil, Store, Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import { useGetVendorsQuery, useToggleVendorStatusMutation } from '../../store/api/vendorApiSlice';

const CATEGORIES = ['Electronics', 'Furniture', 'IT Equipment', 'Office Supplies', 'Vehicles', 'Accessories', 'Maintenance'];

const VendorList = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');

    const { data: vendors, isLoading } = useGetVendorsQuery(
        statusFilter || categoryFilter ? { status: statusFilter || undefined, category: categoryFilter || undefined } : undefined
    );
    const [toggleStatus, { isLoading: isToggling }] = useToggleVendorStatusMutation();

    const filtered = vendors?.filter((v: any) =>
        v.vendorName?.toLowerCase().includes(search.toLowerCase()) ||
        v.contactPerson?.toLowerCase().includes(search.toLowerCase()) ||
        v.email?.toLowerCase().includes(search.toLowerCase()) ||
        v.phone?.toLowerCase().includes(search.toLowerCase())
    ) || [];

    const handleToggle = async (id: number, name: string) => {
        try {
            await toggleStatus(id).unwrap();
            addToast(`Vendor "${name}" status updated`, 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to update status', 'error');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Vendor Management</h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-primary-500" />
                        {filtered.length} vendor{filtered.length !== 1 ? 's' : ''} registered
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => navigate('/vendors/contracts')}
                        className="px-4 h-10 border border-slate-200 text-slate-700 text-xs font-black uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all"
                    >
                        Contracts
                    </button>
                    <button
                        onClick={() => navigate('/vendors/create')}
                        className="flex items-center gap-2 px-5 h-10 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-lg shadow-slate-900/10"
                    >
                        <Plus className="w-4 h-4" /> Add Vendor
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by name, contact, email..."
                        className="ent-input pl-10 w-full"
                    />
                </div>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="ent-input w-full sm:w-40">
                    <option value="">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </select>
                <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="ent-input w-full sm:w-48">
                    <option value="">All Categories</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>

            {/* Table */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <Store className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">No vendors found</p>
                </div>
            ) : (
                <>
                    {/* Desktop Table */}
                    <div className="ent-table-container hidden md:block">
                        <table className="ent-table">
                            <thead>
                                <tr>
                                    <th>Vendor Name</th>
                                    <th>Category</th>
                                    <th>Contact Person</th>
                                    <th>Phone</th>
                                    <th>Email</th>
                                    <th>GST Number</th>
                                    <th className="text-center">Status</th>
                                    <th className="text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((v: any) => (
                                    <tr key={v.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="font-bold text-slate-900 text-xs">{v.vendorName}</td>
                                        <td className="text-xs text-slate-600">{v.vendorCategory || '—'}</td>
                                        <td className="text-xs text-slate-600">{v.contactPerson || '—'}</td>
                                        <td className="text-xs text-slate-600 font-mono">{v.phone || '—'}</td>
                                        <td className="text-xs text-slate-600">{v.email || '—'}</td>
                                        <td className="text-xs font-mono text-slate-600">{v.gstNumber || '—'}</td>
                                        <td className="text-center">
                                            <span className={cn('ent-badge', v.isActive !== false ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200')}>
                                                {v.isActive !== false ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => navigate(`/vendors/edit/${v.id}`)}
                                                    className="p-2 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-lg transition-colors"
                                                    title="Edit"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => handleToggle(v.id, v.vendorName)}
                                                    disabled={isToggling}
                                                    className="p-2 hover:bg-amber-50 text-slate-500 hover:text-amber-600 rounded-lg transition-colors"
                                                    title="Toggle Status"
                                                >
                                                    {isToggling ? (
                                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                    ) : v.isActive !== false ? (
                                                        <ToggleRight className="w-3.5 h-3.5 text-emerald-600" />
                                                    ) : (
                                                        <ToggleLeft className="w-3.5 h-3.5 text-slate-400" />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden space-y-3">
                        {filtered.map((v: any) => (
                            <div key={v.id} className="ent-card p-4">
                                <div className="flex items-start justify-between gap-3 mb-3">
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">{v.vendorName}</p>
                                        <p className="text-[10px] text-slate-500 mt-0.5">{v.vendorCategory}</p>
                                    </div>
                                    <span className={cn('ent-badge', v.isActive !== false ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200')}>
                                        {v.isActive !== false ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                                <div className="text-xs text-slate-600 space-y-1">
                                    {v.contactPerson && <p><span className="text-slate-400">Contact: </span>{v.contactPerson}</p>}
                                    {v.phone && <p><span className="text-slate-400">Phone: </span>{v.phone}</p>}
                                    {v.email && <p><span className="text-slate-400">Email: </span>{v.email}</p>}
                                </div>
                                <div className="flex gap-2 mt-3">
                                    <button
                                        onClick={() => navigate(`/vendors/edit/${v.id}`)}
                                        className="flex-1 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleToggle(v.id, v.vendorName)}
                                        className="flex-1 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50"
                                    >
                                        Toggle Status
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default VendorList;
