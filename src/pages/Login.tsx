import React from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useLoginMutation } from '../store/api/authApiSlice';
import { setCredentials } from '../store/slices/authSlice';
import { Shield, Lock, Mail, ArrowRight, Building2, Globe2, Cpu } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = React.useState('admin@portal.local');
    const [password, setPassword] = React.useState('password');
    const [login, { isLoading }] = useLoginMutation();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const userData = await login({ email, password }).unwrap();
            dispatch(setCredentials(userData));
            navigate('/');
        } catch (err) {
            console.error('Failed to login', err);
        }
    };

    return (
        <div className="min-h-screen flex bg-white font-sans text-slate-900 overflow-hidden">
            {/* Left Side: Branding & Info */}
            <div className="hidden lg:flex lg:w-1/2 bg-slate-950 relative items-center justify-center p-12">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[radial-gradient(circle_at_50%_50%,#0055A5_0,transparent_50%)]" />
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                </div>

                <div className="relative z-10 max-w-lg space-y-12">
                    <div className="flex items-center gap-4 group">
                        <div className="w-14 h-14 bg-primary-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-primary-500/40 transform transition-transform group-hover:rotate-6">
                            <Cpu className="text-white w-8 h-8" />
                        </div>
                        <div>
                            <h2 className="text-3xl font-extrabold text-white tracking-tight font-display italic">BAJAJ</h2>
                            <p className="text-primary-400 font-bold uppercase tracking-[0.2em] text-[10px] mt-1">Enterprise Asset Management</p>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <h1 className="text-5xl font-bold text-white leading-[1.1] font-display">
                            Intelligent Control Over Your <span className="text-primary-500">Asset Network.</span>
                        </h1>
                        <p className="text-slate-700 text-lg leading-relaxed font-medium">
                            The industry standard for orchestrating, distributing, and optimizing global spare parts inventory. Built for scale, security, and absolute precision.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-8 pt-6">
                        <div className="space-y-2">
                            <Globe2 className="w-6 h-6 text-primary-500" />
                            <p className="text-white font-bold">Pan-India Scale</p>
                            <p className="text-slate-800 text-sm">Managing assets across all regional nodes.</p>
                        </div>
                        <div className="space-y-2">
                            <Shield className="w-6 h-6 text-primary-500" />
                            <p className="text-white font-bold">Secure Access</p>
                            <p className="text-slate-800 text-sm">Role-based enterprise security protocols.</p>
                        </div>
                    </div>
                </div>

                <div className="absolute bottom-12 left-12 right-12 flex items-center justify-between text-slate-800 text-xs font-bold uppercase tracking-widest">
                    <span>© 2026 BAJAJ AUTO LIMITED</span>
                    <div className="flex gap-6">
                        <a href="#" className="hover:text-primary-400 transition-colors">Privacy</a>
                        <a href="#" className="hover:text-primary-400 transition-colors">Terms</a>
                    </div>
                </div>
            </div>

            {/* Right Side: Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50">
                <div className="w-full max-w-md space-y-10 animate-fade-in">
                    <div className="lg:hidden flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center shadow-lg">
                            <Cpu className="text-white w-6 h-6" />
                        </div>
                        <span className="font-bold text-xl tracking-tight font-display italic">BAJAJ</span>
                    </div>

                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold text-slate-950 font-display">Welcome Back</h2>
                        <p className="text-slate-800 font-medium">Please enter your enterprise credentials to access the system.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-5">
                            <div className="space-y-2 group">
                                <label className="text-xs font-bold text-slate-950 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-primary-500">Enterprise Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-700 group-focus-within:text-primary-500 transition-colors" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="input-field pl-12"
                                        placeholder="name@company.com"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2 group">
                                <div className="flex items-center justify-between ml-1">
                                    <label className="text-xs font-bold text-slate-950 uppercase tracking-widest transition-colors group-focus-within:text-primary-500">Password</label>
                                    <a href="#" className="text-[10px] font-bold text-primary-500 hover:text-primary-600 uppercase tracking-tighter">Forgot Password?</a>
                                </div>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-700 group-focus-within:text-primary-500 transition-colors" />
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="input-field pl-12"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 bg-primary-50 p-4 rounded-xl border border-primary-100">
                            <Building2 className="w-5 h-5 text-primary-500 shrink-0" />
                            <div>
                                <p className="text-[10px] font-extrabold text-primary-500 uppercase tracking-[0.1em]">Demo Access</p>
                                <p className="text-xs text-primary-800 font-medium">{email} / password</p>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="btn-primary w-full h-12 flex items-center justify-center gap-2 text-base"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <span>Sign in to Dashboard</span>
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="flex items-center gap-4 text-slate-700">
                        <div className="h-px flex-1 bg-slate-200" />
                        <span className="text-[10px] uppercase font-bold tracking-widest">Enterprise Sign-on</span>
                        <div className="h-px flex-1 bg-slate-200" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button className="btn-secondary h-11 text-xs">
                            Azure AD
                        </button>
                        <button className="btn-secondary h-11 text-xs">
                            Okta SSO
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
