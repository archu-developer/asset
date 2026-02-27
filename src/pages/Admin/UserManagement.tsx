import { useState } from 'react';
import {
    Users, Plus, Search, Shield, GitBranch, Trash2, KeyRound,
    Loader2, X, Mail, Lock, Eye, EyeOff
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';
import {
    useGetUsersQuery,
    useCreateUserMutation,
    useUpdateUserMutation,
    useDeleteUserMutation,
    useResetPasswordMutation,
} from '../../store/api/userApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';

interface UserFormData {
    name: string;
    email: string;
    password: string;
    role: string;
    branchId: number | null;
}

const UserManagement = () => {
    const { data: users, isLoading } = useGetUsersQuery();
    const { data: branches } = useGetBranchesQuery();
    const [createUser, { isLoading: isCreating }] = useCreateUserMutation();
    const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();
    const [deleteUser] = useDeleteUserMutation();
    const [resetPassword, { isLoading: isResetting }] = useResetPasswordMutation();
    const { addToast } = useToast();

    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState<any>(null);
    const [resetModal, setResetModal] = useState<{ open: boolean; userId: number | null; userName: string }>({ open: false, userId: null, userName: '' });
    const [newPasswordValue, setNewPasswordValue] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [deleteModal, setDeleteModal] = useState<{ open: boolean; userId: number | null; userName: string }>({ open: false, userId: null, userName: '' });

    const [form, setForm] = useState<UserFormData>({
        name: '', email: '', password: '', role: 'StoreKeeper', branchId: null,
    });

    const openCreateModal = () => {
        setEditingUser(null);
        setForm({ name: '', email: '', password: '', role: 'StoreKeeper', branchId: null });
        setShowModal(true);
    };

    const openEditModal = (user: any) => {
        setEditingUser(user);
        setForm({
            name: user.name,
            email: user.email,
            password: '',
            role: user.role,
            branchId: user.branchId,
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingUser) {
                await updateUser({ id: editingUser.id, name: form.name, email: form.email, role: form.role, branchId: form.branchId }).unwrap();
                addToast('User updated successfully', 'success');
            } else {
                await createUser(form).unwrap();
                addToast('User created successfully', 'success');
            }
            setShowModal(false);
        } catch (err: any) {
            addToast(err?.data?.message || 'Operation failed', 'error');
        }
    };

    const handleDelete = async () => {
        if (!deleteModal.userId) return;
        try {
            await deleteUser(deleteModal.userId).unwrap();
            addToast('User deleted', 'success');
            setDeleteModal({ open: false, userId: null, userName: '' });
        } catch (err: any) {
            addToast(err?.data?.message || 'Delete failed', 'error');
        }
    };

    const handleResetPassword = async () => {
        if (!resetModal.userId || !newPasswordValue) return;
        try {
            await resetPassword({ id: resetModal.userId, newPassword: newPasswordValue }).unwrap();
            addToast('Password reset successfully', 'success');
            setResetModal({ open: false, userId: null, userName: '' });
            setNewPasswordValue('');
        } catch (err: any) {
            addToast(err?.data?.message || 'Reset failed', 'error');
        }
    };

    const filteredUsers = users?.filter((u: any) =>
        u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.role?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">User Management</h1>
                    <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                        <Users className="w-4 h-4 text-primary-500" />
                        Manage system users and access
                    </p>
                </div>
                <button onClick={openCreateModal} className="flex items-center gap-2 px-6 h-11 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-xl shadow-slate-900/10">
                    <Plus className="w-4 h-4" /> New User
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="ent-card p-5 bg-white flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center"><Users className="w-6 h-6 text-indigo-600" /></div>
                    <div>
                        <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Total Users</p>
                        <p className="text-2xl font-black text-slate-950">{users?.length || 0}</p>
                    </div>
                </div>
                <div className="ent-card p-5 bg-white flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center"><Shield className="w-6 h-6 text-emerald-600" /></div>
                    <div>
                        <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Admins</p>
                        <p className="text-2xl font-black text-slate-950">{users?.filter((u: any) => u.scope === 'GLOBAL').length || 0}</p>
                    </div>
                </div>
                <div className="ent-card p-5 bg-white flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center"><GitBranch className="w-6 h-6 text-amber-600" /></div>
                    <div>
                        <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Branch Users</p>
                        <p className="text-2xl font-black text-slate-950">{users?.filter((u: any) => u.scope === 'BRANCH').length || 0}</p>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="ent-card p-3 bg-slate-50 border-slate-200/60">
                <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                    <input
                        type="text"
                        placeholder="Search users by name, email, or role..."
                        className="ent-input pl-11 h-12 bg-white border-transparent focus:border-primary-500 shadow-sm w-full"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Users Table */}
            <div className="ent-table-container overflow-hidden border border-slate-200/60 shadow-2xl shadow-slate-200/50 bg-white">
                <table className="ent-table">
                    <thead>
                        <tr>
                            <th className="px-8 py-5">User</th>
                            <th>Role</th>
                            <th>Scope</th>
                            <th>Branch</th>
                            <th className="text-right px-8">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan={5} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" /></td></tr>
                        ) : filteredUsers?.length === 0 ? (
                            <tr><td colSpan={5} className="text-center py-12 text-slate-500 font-bold text-sm">No users found</td></tr>
                        ) : (
                            filteredUsers?.map((user: any) => (
                                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-8 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white text-xs font-black">
                                                {user.name?.charAt(0)?.toUpperCase() || 'U'}
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900">{user.name}</p>
                                                <p className="text-[11px] font-bold text-slate-500">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="text-xs font-black text-slate-700 uppercase">{user.role}</span>
                                    </td>
                                    <td>
                                        <span className={cn(
                                            "ent-badge",
                                            user.scope === 'GLOBAL' ? "ent-badge-blue" : "ent-badge-green"
                                        )}>
                                            {user.scope === 'GLOBAL' ? <Shield className="w-3 h-3 mr-1" /> : <GitBranch className="w-3 h-3 mr-1" />}
                                            {user.scope}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="text-xs font-bold text-slate-700">{user.branchName || '—'}</span>
                                    </td>
                                    <td className="text-right px-8">
                                        <div className="flex items-center justify-end gap-1">
                                            <button onClick={() => openEditModal(user)} className="p-2 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 rounded-lg transition-colors" title="Edit">
                                                <Mail className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => { setResetModal({ open: true, userId: user.id, userName: user.name }); setNewPasswordValue(''); }} className="p-2 hover:bg-amber-50 text-slate-700 hover:text-amber-600 rounded-lg transition-colors" title="Reset Password">
                                                <KeyRound className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => setDeleteModal({ open: true, userId: user.id, userName: user.name })} className="p-2 hover:bg-red-50 text-slate-700 hover:text-red-600 rounded-lg transition-colors" title="Delete">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowModal(false)} />
                    <div className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-scale-in">
                        <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100">
                            <h3 className="text-lg font-black text-slate-950">{editingUser ? 'Edit User' : 'Create New User'}</h3>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-xl"><X className="w-5 h-5" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-8 space-y-5">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-950 uppercase tracking-widest">Full Name</label>
                                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="ent-input h-11 w-full" required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-950 uppercase tracking-widest">Email</label>
                                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="ent-input h-11 w-full" required />
                            </div>
                            {!editingUser && (
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-950 uppercase tracking-widest">Password</label>
                                    <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="ent-input h-11 w-full" required />
                                </div>
                            )}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-950 uppercase tracking-widest">Role</label>
                                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="ent-input h-11 w-full">
                                    <option value="Admin">Admin</option>
                                    <option value="StoreKeeper">Store Keeper</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-950 uppercase tracking-widest">Branch (for Branch Users)</label>
                                <select value={form.branchId ?? ''} onChange={(e) => setForm({ ...form, branchId: e.target.value ? Number(e.target.value) : null })} className="ent-input h-11 w-full">
                                    <option value="">No Branch (Global Admin)</option>
                                    {branches?.map((b: any) => (
                                        <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="submit" disabled={isCreating || isUpdating} className="flex-1 h-11 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-colors flex items-center justify-center gap-2">
                                    {(isCreating || isUpdating) ? <Loader2 className="w-4 h-4 animate-spin" /> : (editingUser ? 'Update User' : 'Create User')}
                                </button>
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 h-11 border-2 border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest text-slate-950 hover:bg-slate-50 transition-colors">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Reset Password Modal */}
            {resetModal.open && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setResetModal({ open: false, userId: null, userName: '' })} />
                    <div className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl p-8 animate-scale-in">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center"><KeyRound className="w-6 h-6 text-amber-500" /></div>
                            <div>
                                <h3 className="text-lg font-black text-slate-950">Reset Password</h3>
                                <p className="text-xs text-slate-500 font-bold">For: {resetModal.userName}</p>
                            </div>
                        </div>
                        <div className="space-y-2 mb-6">
                            <label className="text-xs font-bold text-slate-950 uppercase tracking-widest">New Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={newPasswordValue}
                                    onChange={(e) => setNewPasswordValue(e.target.value)}
                                    className="ent-input h-11 w-full pr-10"
                                    placeholder="Enter new password"
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={handleResetPassword} disabled={isResetting || !newPasswordValue} className="flex-1 h-11 bg-amber-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-amber-600 transition-colors flex items-center justify-center gap-2">
                                {isResetting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Reset Password'}
                            </button>
                            <button onClick={() => setResetModal({ open: false, userId: null, userName: '' })} className="flex-1 h-11 border-2 border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest text-slate-950 hover:bg-slate-50 transition-colors">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteModal.open && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setDeleteModal({ open: false, userId: null, userName: '' })} />
                    <div className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl p-8 animate-scale-in text-center">
                        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Trash2 className="w-8 h-8 text-red-600" />
                        </div>
                        <h3 className="text-xl font-black text-slate-900">Delete User?</h3>
                        <p className="text-sm text-slate-800 mt-2 font-medium">
                            Are you sure you want to delete <span className="font-bold">"{deleteModal.userName}"</span>? This cannot be undone.
                        </p>
                        <div className="flex gap-3 mt-6">
                            <button onClick={() => setDeleteModal({ open: false, userId: null, userName: '' })} className="flex-1 h-11 border-2 border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest text-slate-950 hover:bg-slate-50 transition-colors">Cancel</button>
                            <button onClick={handleDelete} className="flex-1 h-11 bg-red-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-700 transition-colors shadow-lg shadow-red-500/30">Yes, Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagement;
