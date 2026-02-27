import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import { useChangePasswordMutation } from '../store/api/userApiSlice';
import { clearMustChangePassword } from '../store/slices/authSlice';
import { useToast } from '../context/ToastContext';
import type { RootState } from '../store';

const ChangePassword = () => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [changePassword, { isLoading }] = useChangePasswordMutation();
    const { user } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { addToast } = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            addToast('Passwords do not match', 'error');
            return;
        }

        if (newPassword.length < 6) {
            addToast('Password must be at least 6 characters', 'error');
            return;
        }

        try {
            await changePassword({ currentPassword, newPassword }).unwrap();
            dispatch(clearMustChangePassword());
            addToast('Password changed successfully', 'success');
            navigate(user?.scope === 'BRANCH' ? '/branch/stock' : '/');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to change password', 'error');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center">
                    <div className="w-16 h-16 bg-amber-50 border border-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <ShieldCheck className="w-8 h-8 text-amber-500" />
                    </div>
                    <h1 className="text-3xl font-black text-slate-950 tracking-tight">Change Password</h1>
                    {user?.mustChangePassword && (
                        <p className="text-sm text-amber-600 font-bold mt-2">
                            Your administrator requires you to change your password before continuing.
                        </p>
                    )}
                    {!user?.mustChangePassword && (
                        <p className="text-sm text-slate-800 font-medium mt-2">
                            Update your account password.
                        </p>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 bg-white p-8 rounded-2xl border border-slate-200 shadow-xl">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-950 uppercase tracking-widest ml-1">Current Password</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-700" />
                            <input
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                className="input-field pl-12"
                                placeholder="Enter current password"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-950 uppercase tracking-widest ml-1">New Password</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-700" />
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="input-field pl-12"
                                placeholder="Enter new password"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-950 uppercase tracking-widest ml-1">Confirm New Password</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-700" />
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="input-field pl-12"
                                placeholder="Confirm new password"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="btn-primary w-full h-12 flex items-center justify-center gap-2 text-base mt-4"
                    >
                        {isLoading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <span>Update Password</span>
                                <ArrowRight className="w-5 h-5" />
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChangePassword;
