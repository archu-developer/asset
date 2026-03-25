import { useState } from 'react';
import { UserCheck, Plus, Pencil, Trash2, Loader2, X, Phone, Mail, Wrench } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import {
    useGetTechniciansQuery,
    useCreateTechnicianMutation,
    useUpdateTechnicianMutation,
    useDeleteTechnicianMutation,
} from '../../store/api/serviceIntakeApiSlice';

interface TechnicianForm {
    name: string;
    phone: string;
    email: string;
    specialization: string;
}

const emptyForm: TechnicianForm = { name: '', phone: '', email: '', specialization: '' };

const TechnicianManagement = () => {
    const { addToast } = useToast();
    const { data: technicians, isLoading } = useGetTechniciansQuery();
    const [createTechnician, { isLoading: isCreating }] = useCreateTechnicianMutation();
    const [updateTechnician, { isLoading: isUpdating }] = useUpdateTechnicianMutation();
    const [deleteTechnician, { isLoading: isDeleting }] = useDeleteTechnicianMutation();

    const [showModal, setShowModal] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [form, setForm] = useState<TechnicianForm>(emptyForm);
    const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

    const openCreate = () => {
        setEditId(null);
        setForm(emptyForm);
        setShowModal(true);
    };

    const openEdit = (tech: any) => {
        setEditId(tech.id);
        setForm({
            name: tech.name || '',
            phone: tech.phone || '',
            email: tech.email || '',
            specialization: tech.specialization || '',
        });
        setShowModal(true);
    };

    const handleSubmit = async () => {
        if (!form.name.trim()) {
            addToast('Technician name is required', 'warning');
            return;
        }
        try {
            if (editId) {
                await updateTechnician({ id: editId, ...form }).unwrap();
                addToast('Technician updated successfully', 'success');
            } else {
                await createTechnician(form).unwrap();
                addToast('Technician created successfully', 'success');
            }
            setShowModal(false);
            setForm(emptyForm);
            setEditId(null);
        } catch (err: any) {
            addToast(err?.data?.message || 'Operation failed', 'error');
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await deleteTechnician(id).unwrap();
            addToast('Technician deleted', 'success');
            setDeleteConfirm(null);
        } catch (err: any) {
            addToast(err?.data?.message || 'Delete failed', 'error');
        }
    };

    if (isLoading) {
        return (
            <div className="h-[60vh] flex flex-col items-center justify-center gap-4 text-slate-400">
                <Loader2 className="w-10 h-10 animate-spin text-primary-500" />
                <p className="text-sm font-black uppercase tracking-[0.2em]">Loading technicians...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-6">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <UserCheck className="w-6 h-6 text-primary-500" />
                        Technician Management
                    </h1>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                        Manage on-site repair technicians
                    </p>
                </div>
                <button
                    onClick={openCreate}
                    className="h-11 px-6 bg-primary-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-600 transition-all flex items-center gap-2 shadow-lg shadow-primary-500/20 active:scale-95"
                >
                    <Plus className="w-4 h-4" /> Add Technician
                </button>
            </div>

            {/* Grid */}
            {!technicians?.length ? (
                <div className="ent-card p-12 bg-white text-center">
                    <UserCheck className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-sm font-black text-slate-400 uppercase tracking-widest">No technicians found</p>
                    <p className="text-xs text-slate-400 mt-2">Add your first technician to get started.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {technicians.map((tech: any) => (
                        <div key={tech.id} className="ent-card p-6 bg-white space-y-4 hover:border-slate-300 transition-colors group">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-11 h-11 rounded-2xl bg-primary-50 border border-primary-100 flex items-center justify-center shrink-0">
                                        <UserCheck className="w-5 h-5 text-primary-500" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-black text-slate-900 leading-tight">{tech.name}</p>
                                        {tech.specialization && (
                                            <p className="text-[10px] font-bold text-primary-500 mt-0.5 flex items-center gap-1">
                                                <Wrench className="w-3 h-3" /> {tech.specialization}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => openEdit(tech)}
                                        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors"
                                    >
                                        <Pencil className="w-3.5 h-3.5 text-slate-400" />
                                    </button>
                                    <button
                                        onClick={() => setDeleteConfirm(tech.id)}
                                        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 transition-colors"
                                    >
                                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2 pt-2 border-t border-slate-50">
                                {tech.phone && (
                                    <p className="text-[11px] font-bold text-slate-500 flex items-center gap-2">
                                        <Phone className="w-3 h-3 text-slate-400" /> {tech.phone}
                                    </p>
                                )}
                                {tech.email && (
                                    <p className="text-[11px] font-bold text-slate-500 flex items-center gap-2">
                                        <Mail className="w-3 h-3 text-slate-400" /> {tech.email}
                                    </p>
                                )}
                                {!tech.phone && !tech.email && (
                                    <p className="text-[10px] text-slate-300 italic">No contact info</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-white/60 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-6 border-b border-slate-100">
                            <h2 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em]">
                                {editId ? 'Edit Technician' : 'Add Technician'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors">
                                <X className="w-4 h-4 text-slate-400" />
                            </button>
                        </div>

                        <div className="p-6 space-y-5">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest ml-1">Name *</label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    className="ent-input h-11 w-full text-sm font-bold"
                                    placeholder="Technician name"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest ml-1">Phone</label>
                                <input
                                    type="text"
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                    className="ent-input h-11 w-full text-sm font-bold"
                                    placeholder="Phone number"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest ml-1">Email</label>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    className="ent-input h-11 w-full text-sm font-bold"
                                    placeholder="Email address"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest ml-1">Specialization</label>
                                <input
                                    type="text"
                                    value={form.specialization}
                                    onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                                    className="ent-input h-11 w-full text-sm font-bold"
                                    placeholder="e.g. Electrical, Mechanical, IT Hardware"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-100">
                            <button
                                onClick={() => setShowModal(false)}
                                className="h-11 px-6 bg-slate-100 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={isCreating || isUpdating}
                                className="h-11 px-6 bg-primary-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-600 transition-all flex items-center gap-2 shadow-lg shadow-primary-500/20 disabled:opacity-50"
                            >
                                {(isCreating || isUpdating) ? <Loader2 className="w-4 h-4 animate-spin" /> : editId ? 'Update' : 'Create'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirm && (
                <div className="fixed inset-0 bg-white/60 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
                        <div className="p-6 space-y-4 text-center">
                            <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center mx-auto">
                                <Trash2 className="w-6 h-6 text-red-500" />
                            </div>
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.15em]">Delete Technician?</h3>
                            <p className="text-xs text-slate-500 font-medium">This action cannot be undone. The technician will be permanently removed.</p>
                        </div>
                        <div className="flex items-center gap-3 p-6 border-t border-slate-100">
                            <button
                                onClick={() => setDeleteConfirm(null)}
                                className="flex-1 h-11 bg-slate-100 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleDelete(deleteConfirm)}
                                disabled={isDeleting}
                                className="flex-1 h-11 bg-red-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-500/20 disabled:opacity-50"
                            >
                                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TechnicianManagement;
