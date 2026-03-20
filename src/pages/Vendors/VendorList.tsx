import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ToggleLeft, ToggleRight, Pencil, Package, Loader2, Store, Trash2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import { useGetVendorsQuery, useToggleVendorStatusMutation, useDeleteVendorMutation } from '../../store/api/vendorApiSlice';

const VendorList = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [activeCategory, setActiveCategory] = useState<string>('All');

    const { data: vendors, isLoading } = useGetVendorsQuery(undefined);
    const [toggleStatus, { isLoading: isToggling }] = useToggleVendorStatusMutation();
    const [deleteVendor, { isLoading: isDeleting }] = useDeleteVendorMutation();

    const handleToggle = async (id: number, name: string) => {
        try {
            await toggleStatus(id).unwrap();
            addToast(`Vendor "${name}" status updated`, 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to update status', 'error');
        }
    };

    const handleDelete = async (id: number, name: string) => {
        if (!window.confirm(`Delete vendor "${name}"? This cannot be undone.`)) return;
        try {
            await deleteVendor(id).unwrap();
            addToast(`Vendor "${name}" deleted`, 'success');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to delete vendor', 'error');
        }
    };

    // Build category list from actual vendor data
    const allVendors = vendors || [];
    const categorySet = new Set<string>();
    allVendors.forEach((v: any) => { if (v.vendorCategory) categorySet.add(v.vendorCategory); });
    const categories = ['All', ...Array.from(categorySet).sort()];

    const filtered = activeCategory === 'All'
        ? allVendors
        : allVendors.filter((v: any) => v.vendorCategory === activeCategory);

    const countForCategory = (cat: string) =>
        cat === 'All' ? allVendors.length : allVendors.filter((v: any) => v.vendorCategory === cat).length;

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Vendor Management</h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-primary-500" />
                        {allVendors.length} vendor{allVendors.length !== 1 ? 's' : ''} registered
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

            {/* Category Tabs */}
            {!isLoading && (
                <div className="flex gap-2 flex-wrap">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={cn(
                                'flex items-center gap-2 px-4 h-9 rounded-xl text-xs font-black uppercase tracking-widest transition-all border',
                                activeCategory === cat
                                    ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/10'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400 hover:text-slate-900'
                            )}
                        >
                            {cat}
                            <span className={cn(
                                'text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center',
                                activeCategory === cat ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                            )}>
                                {countForCategory(cat)}
                            </span>
                        </button>
                    ))}
                </div>
            )}

            {/* Content */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="ent-card flex flex-col items-center justify-center py-16">
                    <Store className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-400">
                        {activeCategory === 'All' ? 'No vendors registered yet' : `No vendors in "${activeCategory}"`}
                    </p>
                    <button
                        onClick={() => navigate('/vendors/create')}
                        className="mt-4 flex items-center gap-2 px-4 h-9 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all"
                    >
                        <Plus className="w-3.5 h-3.5" /> Add Vendor
                    </button>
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
                                        <td>
                                            <span className="ent-badge bg-slate-100 text-slate-600 border-slate-200 text-[10px]">
                                                {v.vendorCategory || '—'}
                                            </span>
                                        </td>
                                        <td className="text-xs text-slate-600">{v.contactPerson || '—'}</td>
                                        <td className="text-xs text-slate-600 font-mono">{v.phone || '—'}</td>
                                        <td className="text-xs text-slate-600">{v.email || '—'}</td>
                                        <td className="text-xs font-mono text-slate-600">{v.gstNumber || '—'}</td>
                                        <td className="text-center">
                                            <span className={cn('ent-badge', v.status === 'Active' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200')}>
                                                {v.status || 'Active'}
                                            </span>
                                        </td>
                                        <td className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => navigate(`/vendors/${v.id}/assets`)}
                                                    className="p-2 hover:bg-emerald-50 text-slate-500 hover:text-emerald-600 rounded-lg transition-colors"
                                                    title="Manage Assets"
                                                >
                                                    <Package className="w-3.5 h-3.5" />
                                                </button>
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
                                                    ) : v.status === 'Active' ? (
                                                        <ToggleRight className="w-3.5 h-3.5 text-emerald-600" />
                                                    ) : (
                                                        <ToggleLeft className="w-3.5 h-3.5 text-slate-400" />
                                                    )}
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(v.id, v.vendorName)}
                                                    disabled={isDeleting}
                                                    className="p-2 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-lg transition-colors"
                                                    title="Delete Vendor"
                                                >
                                                    {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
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
                                        <span className="ent-badge bg-slate-100 text-slate-600 border-slate-200 text-[10px] mt-1 inline-block">
                                            {v.vendorCategory}
                                        </span>
                                    </div>
                                    <span className={cn('ent-badge', v.status === 'Active' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200')}>
                                        {v.status || 'Active'}
                                    </span>
                                </div>
                                <div className="text-xs text-slate-600 space-y-1">
                                    {v.contactPerson && <p><span className="text-slate-400">Contact: </span>{v.contactPerson}</p>}
                                    {v.phone && <p><span className="text-slate-400">Phone: </span>{v.phone}</p>}
                                    {v.email && <p><span className="text-slate-400">Email: </span>{v.email}</p>}
                                </div>
                                <div className="flex gap-2 mt-3">
                                    <button
                                        onClick={() => navigate(`/vendors/${v.id}/assets`)}
                                        className="flex-1 py-1.5 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-700 hover:bg-emerald-50"
                                    >
                                        Assets
                                    </button>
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
                                        Toggle
                                    </button>
                                    <button
                                        onClick={() => handleDelete(v.id, v.vendorName)}
                                        className="flex-1 py-1.5 border border-red-200 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50"
                                    >
                                        Delete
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
