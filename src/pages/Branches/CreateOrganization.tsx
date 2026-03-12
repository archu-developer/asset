import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Building2,
    Phone,
    Mail,
    User,
    FileText,
    ArrowLeft,
    Save,
    Loader2,
    CheckCircle2,
    AlertCircle,
    KeyRound,
    Eye,
    EyeOff
} from 'lucide-react';
import { cn } from '../../utils/cn';
import {
    useCreateBranchMutation,
    useUpdateBranchMutation,
    useGetBranchesQuery,
    useGetDistrictsQuery
} from '../../store/api/organizationApiSlice';

// Tamil Nadu Districts
const TAMIL_NADU_DISTRICTS = [
    'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore',
    'Dharmapuri', 'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram',
    'Kanyakumari', 'Karur', 'Krishnagiri', 'Madurai', 'Mayiladuthurai',
    'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur', 'Pudukkottai',
    'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi',
    'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli',
    'Tirupathur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur',
    'Vellore', 'Viluppuram', 'Virudhunagar'
];

const ORGANIZATION_TYPES = [
    'Warehouse',
    'Branch Office',
    'Service Center',
    'Distribution Center',
    'Regional Office',
    'Sales Office'
];

const CreateOrganization = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = Boolean(id);

    const [createBranch, { isLoading: isCreating }] = useCreateBranchMutation();
    const [updateBranch, { isLoading: isUpdating }] = useUpdateBranchMutation();
    const { data: branches } = useGetBranchesQuery();
    const { data: districtsList } = useGetDistrictsQuery();

    // Find existing branch if in edit mode
    const existingBranch = isEditMode ? branches?.find((b: any) => b.id === Number(id)) : null;

    const isLoading = isCreating || isUpdating;

    const [formData, setFormData] = useState({
        name: '',
        code: '',
        districtId: '',
        location: '',
        contactPerson: '',
        phoneNumber: '',
        email: '',
        secondaryContact: '',
        organizationType: 'Warehouse',
        notes: '',
        loginEmail: '',
        loginPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (existingBranch) {
            let districtName = '';
            if (existingBranch.districtId) {
                if (typeof existingBranch.districtId === 'number' && districtsList) {
                    const district = districtsList.find((d: any) => d.id === existingBranch.districtId);
                    districtName = district ? district.name : '';
                } else {
                    districtName = existingBranch.districtId.toString();
                }
            }

            setFormData({
                name: existingBranch.name || '',
                code: existingBranch.code || '',
                districtId: districtName,
                location: existingBranch.location || '',
                contactPerson: existingBranch.contactPerson || '',
                phoneNumber: existingBranch.phoneNumber || '',
                email: existingBranch.email || '',
                secondaryContact: existingBranch.secondaryContact || '',
                organizationType: existingBranch.organizationType || 'Warehouse',
                notes: existingBranch.notes || '',
                loginEmail: '',
                loginPassword: ''
            });
        }
    }, [existingBranch, districtsList]);

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showSuccess, setShowSuccess] = useState(false);

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Organization name is required';
        }

        if (!formData.code.trim()) {
            newErrors.code = 'Organization code is required';
        }

        // if (!formData.districtId) {
        //     newErrors.districtId = 'Please select a district';
        // } 
        // We might skip district validation in Edit if we can't recover the name easily,
        // but user should select it if updating.

        if (!formData.districtId && !isEditMode) {
            newErrors.districtId = 'Please select a district';
        }

        if (!formData.location.trim()) {
            newErrors.location = 'Branch Address is required';
        }

        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Invalid email format';
        }

        if (formData.phoneNumber && !/^\+?[\d\s-()]{10,15}$/.test(formData.phoneNumber)) {
            newErrors.phoneNumber = 'Invalid phone number format (10-15 digits allowed)';
        }

        // Login credentials validation (create mode only)
        if (!isEditMode) {
            if (!formData.loginEmail.trim()) {
                newErrors.loginEmail = 'Login email is required';
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.loginEmail)) {
                newErrors.loginEmail = 'Invalid email format';
            }

            if (!formData.loginPassword.trim()) {
                newErrors.loginPassword = 'Password is required';
            } else if (formData.loginPassword.length < 6) {
                newErrors.loginPassword = 'Password must be at least 6 characters';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {
            const dataToSubmit: any = {
                name: formData.name,
                code: formData.code,
                location: formData.location,
                districtId: formData.districtId || 'Unknown', // Fallback
                contactPerson: formData.contactPerson || undefined,
                phoneNumber: formData.phoneNumber || undefined,
                email: formData.email || undefined,
                secondaryContact: formData.secondaryContact || undefined,
                organizationType: formData.organizationType || undefined,
                notes: formData.notes || undefined
            };

            if (!isEditMode && formData.loginEmail && formData.loginPassword) {
                dataToSubmit.loginEmail = formData.loginEmail;
                dataToSubmit.loginPassword = formData.loginPassword;
            }

            if (isEditMode && id) {
                await updateBranch({ id: Number(id), data: dataToSubmit }).unwrap();
            } else {
                await createBranch(dataToSubmit as any).unwrap();
            }

            setShowSuccess(true);
            setTimeout(() => {
                navigate('/branches');
            }, 1500);
        } catch (err: any) {
            console.error('Failed to save organization:', err);
            setErrors({ submit: err?.data?.message || 'Failed to save organization. Please try again.' });
        }
    };

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // Clear error for this field
        if (errors[field]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };

    if (showSuccess) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="text-center space-y-4 animate-in zoom-in-95 duration-300">
                    <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/30">
                        <CheckCircle2 className="w-10 h-10 text-white" />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900">Organization {isEditMode ? 'Updated' : 'Created'} Successfully!</h2>
                    <p className="text-sm text-slate-800 font-bold">Redirecting to organization list...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-12">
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
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">{isEditMode ? 'Edit Organization' : 'Create New Organization'}</h1>
                        <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-primary-500" />
                            {isEditMode ? 'Update Organization Details' : 'District-Based Organization Setup'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="w-full">
                <div className="ent-card p-8 bg-white space-y-8">
                    {/* Error Alert */}
                    {errors.submit && (
                        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
                            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                            <p className="text-sm font-bold text-red-900">{errors.submit}</p>
                        </div>
                    )}

                    {/* Basic Information */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                            <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center">
                                <Building2 className="w-5 h-5 text-white" />
                            </div>
                            <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Basic Information</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Organization Name */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">
                                    Organization Name *
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => handleChange('name', e.target.value)}
                                    placeholder="e.g., Chennai Main Warehouse"
                                    className={cn(
                                        "w-full h-12 px-4 bg-slate-50 border-2 rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary-500/10 transition-all outline-none",
                                        errors.name ? "border-red-500 focus:border-red-600" : "border-slate-200 focus:border-primary-500"
                                    )}
                                />
                                {errors.name && (
                                    <p className="text-xs font-bold text-red-600 ml-1">{errors.name}</p>
                                )}
                            </div>

                            {/* Organization Code */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">
                                    Organization Code *
                                </label>
                                <input
                                    type="text"
                                    value={formData.code}
                                    onChange={(e) => handleChange('code', e.target.value)}
                                    placeholder="e.g., CH-WH-01"
                                    className={cn(
                                        "w-full h-12 px-4 bg-slate-50 border-2 rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary-500/10 transition-all outline-none",
                                        errors.code ? "border-red-500 focus:border-red-600" : "border-slate-200 focus:border-primary-500"
                                    )}
                                />
                                {errors.code && (
                                    <p className="text-xs font-bold text-red-600 ml-1">{errors.code}</p>
                                )}
                            </div>

                            {/* District Selection */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">
                                    District *
                                </label>
                                <select
                                    value={formData.districtId}
                                    onChange={(e) => handleChange('districtId', e.target.value)}
                                    className={cn(
                                        "w-full h-12 px-4 bg-slate-50 border-2 rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary-500/10 transition-all outline-none appearance-none",
                                        errors.districtId ? "border-red-500 focus:border-red-600" : "border-slate-200 focus:border-primary-500"
                                    )}
                                >
                                    <option value="">Select District...</option>
                                    {TAMIL_NADU_DISTRICTS.map((district, index) => (
                                        <option key={index} value={district}>{district}</option>
                                    ))}
                                </select>
                                {errors.districtId && (
                                    <p className="text-xs font-bold text-red-600 ml-1">{errors.districtId}</p>
                                )}
                            </div>

                            {/* Organization Type */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">
                                    Organization Type
                                </label>
                                <select
                                    value={formData.organizationType}
                                    onChange={(e) => handleChange('organizationType', e.target.value)}
                                    className="w-full h-12 px-4 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none appearance-none"
                                >
                                    {ORGANIZATION_TYPES.map(type => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Full Address */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">
                                Branch Address *
                            </label>
                            <textarea
                                value={formData.location}
                                onChange={(e) => handleChange('location', e.target.value)}
                                placeholder="Enter complete address with landmarks"
                                rows={3}
                                className={cn(
                                    "w-full px-4 py-3 bg-slate-50 border-2 rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary-500/10 transition-all outline-none resize-none",
                                    errors.location ? "border-red-500 focus:border-red-600" : "border-slate-200 focus:border-primary-500"
                                )}
                            />
                            {errors.location && (
                                <p className="text-xs font-bold text-red-600 ml-1">{errors.location}</p>
                            )}
                        </div>
                    </div>

                    {/* Contact Information */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
                                <User className="w-5 h-5 text-white" />
                            </div>
                            <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Contact Information</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Primary Contact Person */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">
                                    Primary Contact Person
                                </label>
                                <input
                                    type="text"
                                    value={formData.contactPerson}
                                    onChange={(e) => handleChange('contactPerson', e.target.value)}
                                    placeholder="e.g., John Doe"
                                    className="w-full h-12 px-4 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none"
                                />
                            </div>

                            {/* Phone Number */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">
                                    Phone Number
                                </label>
                                <div className="relative">
                                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                                    <input
                                        type="tel"
                                        value={formData.phoneNumber}
                                        onChange={(e) => handleChange('phoneNumber', e.target.value)}
                                        placeholder="+91 98765 43210"
                                        maxLength={15}
                                        className={cn(
                                            "w-full h-12 pl-11 pr-4 bg-slate-50 border-2 rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary-500/10 transition-all outline-none",
                                            errors.phoneNumber ? "border-red-500 focus:border-red-600" : "border-slate-200 focus:border-primary-500"
                                        )}
                                    />
                                </div>
                                {errors.phoneNumber && (
                                    <p className="text-xs font-bold text-red-600 ml-1">{errors.phoneNumber}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => handleChange('email', e.target.value)}
                                        placeholder="contact@example.com"
                                        className={cn(
                                            "w-full h-12 pl-11 pr-4 bg-slate-50 border-2 rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary-500/10 transition-all outline-none",
                                            errors.email ? "border-red-500 focus:border-red-600" : "border-slate-200 focus:border-primary-500"
                                        )}
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-xs font-bold text-red-600 ml-1">{errors.email}</p>
                                )}
                            </div>

                            {/* Secondary Contact */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">
                                    Secondary Contact
                                </label>
                                <input
                                    type="text"
                                    value={formData.secondaryContact}
                                    onChange={(e) => handleChange('secondaryContact', e.target.value)}
                                    placeholder="Alternative contact person"
                                    className="w-full h-12 px-4 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Login Credentials (Create only) */}
                    {!isEditMode && (
                        <div className="space-y-6">
                            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                                <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center">
                                    <KeyRound className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Login Credentials</h2>
                                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Branch user account created automatically</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Login Email */}
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">
                                        Login Email *
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                                        <input
                                            type="email"
                                            value={formData.loginEmail}
                                            onChange={(e) => handleChange('loginEmail', e.target.value)}
                                            placeholder="branch.user@company.com"
                                            className={cn(
                                                "w-full h-12 pl-11 pr-4 bg-slate-50 border-2 rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary-500/10 transition-all outline-none",
                                                errors.loginEmail ? "border-red-500 focus:border-red-600" : "border-slate-200 focus:border-primary-500"
                                            )}
                                        />
                                    </div>
                                    {errors.loginEmail && (
                                        <p className="text-xs font-bold text-red-600 ml-1">{errors.loginEmail}</p>
                                    )}
                                </div>

                                {/* Login Password */}
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">
                                        Password *
                                    </label>
                                    <div className="relative">
                                        <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={formData.loginPassword}
                                            onChange={(e) => handleChange('loginPassword', e.target.value)}
                                            placeholder="Min 6 characters"
                                            className={cn(
                                                "w-full h-12 pl-11 pr-12 bg-slate-50 border-2 rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary-500/10 transition-all outline-none",
                                                errors.loginPassword ? "border-red-500 focus:border-red-600" : "border-slate-200 focus:border-primary-500"
                                            )}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                    {errors.loginPassword && (
                                        <p className="text-xs font-bold text-red-600 ml-1">{errors.loginPassword}</p>
                                    )}
                                </div>
                            </div>

                            <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl">
                                <p className="text-[10px] font-bold text-amber-700">
                                    A branch-scoped user will be created with these credentials. The user will be prompted to change their password on first login.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Additional Notes */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center">
                                <FileText className="w-5 h-5 text-white" />
                            </div>
                            <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Additional Information</h2>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] ml-1">
                                Notes / Remarks
                            </label>
                            <textarea
                                value={formData.notes}
                                onChange={(e) => handleChange('notes', e.target.value)}
                                placeholder="Any additional information or special instructions..."
                                rows={4}
                                className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none resize-none"
                            />
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-6 flex gap-4">
                        <button
                            type="button"
                            onClick={() => navigate('/branches')}
                            className="flex-1 h-12 border-2 border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest text-slate-950 hover:bg-slate-50 hover:border-slate-300 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-3 h-12 bg-primary-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-600 transition-all shadow-lg shadow-primary-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    {isEditMode ? 'Updating Organization...' : 'Creating Organization...'}
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4" />
                                    {isEditMode ? 'Update Organization' : 'Create Organization'}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CreateOrganization;
