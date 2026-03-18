import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Building2,
    Phone,
    Mail,
    User,
    FileText,
    ArrowLeft,
    MapPin,
    Pencil,
    Globe,
    Shield,
    Monitor,
    QrCode,
    Package,
    KeyRound,
    Eye,
    EyeOff,
    CheckCircle2,
    Loader2
} from 'lucide-react';
import { useGetBranchesQuery, useGetDistrictsQuery, useSetBranchCredentialsMutation } from '../../store/api/organizationApiSlice';
import { useGetAssetsQuery } from '../../store/api/inventoryApiSlice';
import { useToast } from '../../context/ToastContext';

const BranchDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { addToast } = useToast();
    const { data: branches, isLoading: branchesLoading } = useGetBranchesQuery();
    const { data: districtsList } = useGetDistrictsQuery();
    const { data: assets, isLoading: assetsLoading } = useGetAssetsQuery({ locationType: 2, locationId: Number(id) });
    const [setCredentials, { isLoading: isSettingCredentials }] = useSetBranchCredentialsMutation();

    const [credForm, setCredForm] = useState({ loginEmail: '', loginPassword: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [credErrors, setCredErrors] = useState<Record<string, string>>({});

    const handleSetCredentials = async (e: React.FormEvent) => {
        e.preventDefault();
        const errs: Record<string, string> = {};
        if (!credForm.loginEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credForm.loginEmail)) errs.loginEmail = 'Valid email required';
        if (credForm.loginPassword.length < 6) errs.loginPassword = 'Min 6 characters';
        if (Object.keys(errs).length) { setCredErrors(errs); return; }
        try {
            await setCredentials({ id: Number(id), loginEmail: credForm.loginEmail, loginPassword: credForm.loginPassword }).unwrap();
            addToast('Branch credentials updated successfully', 'success');
            setCredForm({ loginEmail: '', loginPassword: '' });
            setCredErrors({});
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to update credentials', 'error');
        }
    };

    const isLoading = branchesLoading || assetsLoading;
    const branch = branches?.find((b: any) => b.id === Number(id));
    const districtName = districtsList?.find((d: any) => d.id === branch?.districtId)?.name || branch?.districtId;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            </div>
        );
    }

    if (!branch) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <p className="text-slate-800 font-bold">Organization not found.</p>
                <button
                    onClick={() => navigate('/branches')}
                    className="px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all"
                >
                    Back to List
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/branches')}
                        className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-950 hover:text-slate-900"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">{branch.name}</h1>
                        <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-primary-500" />
                            Organization Details View
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => navigate(`/branches/edit/${id}`)}
                    className="flex items-center gap-2 px-6 h-11 bg-indigo-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20"
                >
                    <Pencil className="w-4 h-4" />
                    Edit Organization
                </button>
            </div>

            <div className="max-w-5xl space-y-8">
                {/* ID Card / Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="ent-card p-6 bg-white flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-primary-50 flex items-center justify-center text-primary-500">
                            <Building2 className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Type</p>
                            <p className="text-sm font-black text-slate-900">{branch.organizationType || 'Warehouse'}</p>
                        </div>
                    </div>
                    <div className="ent-card p-6 bg-white flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                            <Globe className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">District</p>
                            <p className="text-sm font-black text-slate-900">{districtName}</p>
                        </div>
                    </div>
                    <div className="ent-card p-6 bg-white flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                            <Shield className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Status</p>
                            <p className="text-sm font-black text-emerald-600">ACTIVE</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Basic Info Card */}
                    <div className="ent-card p-8 bg-white space-y-6">
                        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
                                <FileText className="w-5 h-5 text-white" />
                            </div>
                            <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">General Information</h2>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black text-slate-700 uppercase tracking-[0.2em]">Code</label>
                                <p className="text-base font-bold text-slate-900 font-mono mt-1">{branch.code}</p>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-700 uppercase tracking-[0.2em]">Branch Address</label>
                                <div className="flex gap-2 mt-1">
                                    <MapPin className="w-5 h-5 text-slate-700 flex-shrink-0 mt-0.5" />
                                    <p className="text-sm font-medium text-slate-700 leading-relaxed">{branch.location}</p>
                                </div>
                            </div>
                            {branch.notes && (
                                <div className="pt-4 border-t border-slate-50">
                                    <label className="text-[10px] font-black text-slate-700 uppercase tracking-[0.2em]">Notes</label>
                                    <p className="text-sm text-slate-950 mt-2 bg-slate-50 p-4 rounded-xl">{branch.notes}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Contact Info Card */}
                    <div className="ent-card p-8 bg-white space-y-6">
                        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
                                <User className="w-5 h-5 text-white" />
                            </div>
                            <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Contact Details</h2>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                                    <User className="w-5 h-5 text-slate-800" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-700 uppercase tracking-[0.2em]">Primary Contact</label>
                                    <p className="text-base font-bold text-slate-900 mt-0.5">{branch.contactPerson || 'N/A'}</p>
                                    {branch.secondaryContact && (
                                        <p className="text-xs text-slate-800 mt-1">Alt: {branch.secondaryContact}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                                    <Phone className="w-5 h-5 text-slate-800" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-700 uppercase tracking-[0.2em]">Phone Number</label>
                                    <p className="text-base font-bold text-slate-900 mt-0.5 font-mono">{branch.phoneNumber || 'N/A'}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                                    <Mail className="w-5 h-5 text-slate-800" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-700 uppercase tracking-[0.2em]">Email Address</label>
                                    <p className="text-base font-bold text-slate-900 mt-0.5">{branch.email || 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Login Credentials */}
                <div className="ent-card p-8 bg-white space-y-5">
                    <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                        <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center">
                            <KeyRound className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Branch Login Credentials</h2>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Set or reset the sub-branch manager login</p>
                        </div>
                    </div>
                    <form onSubmit={handleSetCredentials} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Login Email *</label>
                            <input
                                type="email"
                                value={credForm.loginEmail}
                                onChange={e => { setCredForm(p => ({ ...p, loginEmail: e.target.value })); setCredErrors({}); }}
                                placeholder="branch@company.com"
                                className="ent-input w-full"
                            />
                            {credErrors.loginEmail && <p className="text-xs text-red-500">{credErrors.loginEmail}</p>}
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Password *</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={credForm.loginPassword}
                                    onChange={e => { setCredForm(p => ({ ...p, loginPassword: e.target.value })); setCredErrors({}); }}
                                    placeholder="Min 6 characters"
                                    className="ent-input w-full pr-10"
                                />
                                <button type="button" onClick={() => setShowPassword(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            {credErrors.loginPassword && <p className="text-xs text-red-500">{credErrors.loginPassword}</p>}
                        </div>
                        <button type="submit" disabled={isSettingCredentials} className="h-11 bg-amber-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-amber-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20">
                            {isSettingCredentials ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle2 className="w-4 h-4" /> Set Credentials</>}
                        </button>
                    </form>
                    <p className="text-[10px] text-slate-500 font-bold">If this branch already has a user, their password and email will be updated. If not, a new SubBranchManager account is created.</p>
                </div>

                {/* Shared Stocks / Assets Inventory */}
                <div className="ent-card p-0 bg-white shadow-sm overflow-hidden">
                    <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center">
                                <Package className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Shared Stocks</h2>
                                <p className="text-[10px] text-slate-700 font-bold uppercase tracking-widest mt-0.5">Asset units currently deployed at this branch</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="px-3 py-1 bg-primary-100 text-primary-500 text-[10px] font-black rounded-full uppercase tracking-widest">
                                {assets?.length || 0} Units
                            </span>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-[#020617] text-white">
                                <tr>
                                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Asset Code</th>
                                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Asset Name</th>
                                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Serial Number</th>
                                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-[0.2em] opacity-80 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {assetsLoading ? (
                                    <tr><td colSpan={4} className="px-8 py-12 text-center text-[10px] font-black uppercase tracking-widest text-slate-700">Loading Stocks...</td></tr>
                                ) : !assets || assets.length === 0 ? (
                                    <tr><td colSpan={4} className="px-8 py-12 text-center text-[10px] font-black uppercase tracking-widest text-slate-700 italic">No shared stocks found for this branch</td></tr>
                                ) : (
                                    assets.map((asset: any) => (
                                        <tr key={asset.id} className="hover:bg-slate-50 transition-colors group">
                                            <td className="px-8 py-5">
                                                <span className="font-mono text-[11px] font-black text-primary-500 uppercase italic">{asset.assetCode}</span>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
                                                        <Monitor className="w-4 h-4" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-slate-900 leading-none">{asset.assetMaster?.assetName}</p>
                                                        <p className="text-[10px] text-slate-700 font-bold uppercase tracking-tight mt-1">{asset.assetMaster?.assetNumber}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-tight">
                                                    <QrCode className="w-3.5 h-3.5" />
                                                    {asset.serialNumber}
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <button
                                                    onClick={() => navigate(`/inventory/assets/${asset.id}`)}
                                                    className="px-4 py-2 bg-slate-50 text-slate-950 hover:bg-primary-500 hover:text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                                                >
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BranchDetails;
