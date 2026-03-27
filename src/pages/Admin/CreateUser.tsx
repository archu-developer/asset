import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Save,
    Loader2,
    UserPlus,
    Mail,
    Lock,
    Eye,
    EyeOff,
    Shield,
    GitBranch,
    User,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useCreateUserMutation, useGetRolesQuery } from '../../store/api/userApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';

// Main-branch roles get GLOBAL scope; SubBranchManager gets BRANCH scope
const GLOBAL_SCOPE_ROLES = ['Admin', 'StaffManager', 'TechnicalStaff', 'Finance'];

const CreateUser = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { data: branches } = useGetBranchesQuery();
    const { data: roles } = useGetRolesQuery();
    const [createUser, { isLoading }] = useCreateUserMutation();

    const [showPassword, setShowPassword] = useState(false);
    const [form, setForm] = useState({
        username: '',
        email: '',
        password: '',
        roleId: 4,
        branchId: null as number | null,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const selectedRole = roles?.find((r: any) => r.id === form.roleId);
    const isGlobalRole = !!(selectedRole && GLOBAL_SCOPE_ROLES.includes(selectedRole.name));
    const mainBranch = branches?.find((b: any) =>
        b.organizationType?.toLowerCase() === 'main' ||
        b.organizationType?.toLowerCase() === 'mainbranch' ||
        b.name?.toLowerCase().includes('rk groups')
    );
    const subBranches = branches?.filter((b: any) =>
        b.organizationType?.toLowerCase() !== 'main' &&
        b.organizationType?.toLowerCase() !== 'mainbranch' &&
        !b.name?.toLowerCase().includes('rk groups')
    ) || [];

    // Auto-assign main branch for global-scope roles
    useEffect(() => {
        if (isGlobalRole && mainBranch && form.branchId !== mainBranch.id) {
            setForm(f => ({ ...f, branchId: mainBranch.id }));
        }
    }, [isGlobalRole, mainBranch?.id]); // eslint-disable-line react-hooks/exhaustive-deps

    const validate = () => {
        const errs: Record<string, string> = {};
        if (!form.username.trim()) errs.username = 'Name is required';
        if (!form.email.trim()) errs.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email format';
        if (!form.password) errs.password = 'Password is required';
        else if (form.password.length < 6) errs.password = 'Minimum 6 characters';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        try {
            await createUser(form).unwrap();
            addToast('User created successfully', 'success');
            navigate('/admin/users');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to create user', 'error');
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/admin/users')}
                    className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Create New User</h1>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">
                        Add a new user to the system
                    </p>
                </div>
            </div>

            {/* Form Card */}
            <form onSubmit={handleSubmit} className="ent-card bg-white p-8 space-y-6">
                {/* User Info Section */}
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                        <UserPlus className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">User Information</h2>
                        <p className="text-xs text-slate-500 font-medium">Basic details and credentials</p>
                    </div>
                </div>

                {/* Full Name */}
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">Full Name</label>
                    <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            value={form.username}
                            onChange={(e) => setForm({ ...form, username: e.target.value })}
                            className="ent-input h-11 w-full pl-11"
                            placeholder="Enter full name"
                        />
                    </div>
                    {errors.username && <p className="text-xs text-red-500 font-medium">{errors.username}</p>}
                </div>

                {/* Email */}
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">Email Address</label>
                    <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            className="ent-input h-11 w-full pl-11"
                            placeholder="user@example.com"
                        />
                    </div>
                    {errors.email && <p className="text-xs text-red-500 font-medium">{errors.email}</p>}
                </div>

                {/* Password */}
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">Password</label>
                    <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type={showPassword ? 'text' : 'password'}
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            className="ent-input h-11 w-full pl-11 pr-11"
                            placeholder="Minimum 6 characters"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                    {errors.password && <p className="text-xs text-red-500 font-medium">{errors.password}</p>}
                </div>

                {/* Role & Branch Section */}
                <div className="flex items-center gap-3 pb-4 pt-2 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                        <Shield className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">Role & Access</h2>
                        <p className="text-xs text-slate-500 font-medium">Define permissions and branch assignment</p>
                    </div>
                </div>

                {/* Role */}
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">Role</label>
                    <select
                        value={form.roleId}
                        onChange={(e) => setForm({ ...form, roleId: Number(e.target.value), branchId: null })}
                        className="ent-input h-11 w-full"
                    >
                        <optgroup label="── Main Branch (RK GROUPS) ──">
                            {roles?.filter((r: any) => GLOBAL_SCOPE_ROLES.includes(r.name)).map((r: any) => (
                                <option key={r.id} value={r.id}>{r.name} — {r.description}</option>
                            ))}
                        </optgroup>
                        <optgroup label="── Sub-Branch ──">
                            {roles?.filter((r: any) => !GLOBAL_SCOPE_ROLES.includes(r.name)).map((r: any) => (
                                <option key={r.id} value={r.id}>{r.name} — {r.description}</option>
                            ))}
                        </optgroup>
                    </select>
                </div>

                {/* Branch Assignment — conditional on role */}
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                        <GitBranch className="w-3.5 h-3.5" /> Branch Assignment
                    </label>
                    {isGlobalRole ? (
                        <>
                            {/* Main-branch roles: fixed to RK GROUPS */}
                            <div className="h-11 bg-indigo-50 border border-indigo-200 rounded-xl px-4 flex items-center gap-3">
                                <Shield className="w-4 h-4 text-indigo-500" />
                                <span className="text-sm font-bold text-indigo-700">{mainBranch?.name ?? 'RK GROUPS (Main Branch)'}</span>
                                <span className="ml-auto text-[9px] font-black bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full uppercase tracking-widest">Global Scope</span>
                            </div>
                            <p className="text-[11px] text-slate-400 font-medium">
                                This role has system-wide access across all branches.
                                {/* Auto-assign to main branch on save */}
                            </p>
                        </>
                    ) : (
                        <>
                            <select
                                value={form.branchId ?? ''}
                                onChange={(e) => setForm({ ...form, branchId: e.target.value ? Number(e.target.value) : null })}
                                className="ent-input h-11 w-full"
                            >
                                <option value="">Select Sub-Branch *</option>
                                {subBranches.map((b: any) => (
                                    <option key={b.id} value={b.id}>{b.name} ({b.code || `BR-${b.id}`})</option>
                                ))}
                            </select>
                            <div className="flex items-center gap-2 mt-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-100">
                                <GitBranch className="w-3.5 h-3.5 text-emerald-500" />
                                <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wide">Branch Scope — access limited to assigned sub-branch only</span>
                            </div>
                        </>
                    )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 pt-4">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex-1 h-11 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-all flex items-center justify-center gap-2 shadow-xl shadow-slate-900/10"
                    >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Create User</>}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/admin/users')}
                        className="flex-1 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateUser;
