import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
    LayoutDashboard,
    Package,
    GitBranch,
    Users,
    LogOut,
    ChevronLeft,
    Bell,
    Search,
    User,
    Settings,
    ShoppingCart,
    ArrowLeftRight,
    ClipboardCheck,
    Cpu,
    Landmark,
    Wrench,
    Briefcase
} from 'lucide-react';
import { logout } from '../store/slices/authSlice';
import { type RootState } from '../store';
import { cn } from '../utils/cn';

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
    const location = useLocation();
    const dispatch = useDispatch();
    const { user } = useSelector((state: RootState) => state.auth);

    const navigationGroups = [
        {
            title: null,
            items: [{ name: 'Dashboard', href: '/', icon: LayoutDashboard }]
        },
        {
            title: 'RETAIL & SALES',
            items: [
                { name: 'Sales Counter', href: '/sales', icon: Briefcase },
                { name: 'Organization', href: '/branches', icon: GitBranch },
            ]
        },
        {
            title: 'OPERATIONS',
            items: [
                { name: 'Stock Inventory', href: '/inventory', icon: Package },
                { name: 'Procurement', href: '/procurement', icon: ShoppingCart },
                { name: 'Logistics', href: '/movement', icon: ArrowLeftRight },
            ]
        },
        {
            title: 'SERVICE CENTER',
            items: [
                { name: 'Service Jobs', href: '/service-jobs', icon: Wrench },
            ]
        },
        {
            title: 'FINANCE',
            items: [
                { name: 'Financial Intelligence', href: '/financial', icon: Landmark },
            ]
        },
        {
            title: 'GOVERNANCE',
            items: [
                { name: 'Audit & Compliance', href: '/compliance', icon: ClipboardCheck },
            ]
        },
        {
            title: 'ADMINISTRATION',
            items: [
                { name: 'User Management', href: '/users', icon: Users },
                { name: 'System Settings', href: '/settings', icon: Settings },
            ]
        }
    ];

    const handleLogout = () => {
        dispatch(logout());
        window.location.href = '/login';
    };

    return (
        <div className="flex h-screen bg-[#f1f5f9] overflow-hidden font-sans antialiased text-slate-900">
            {/* High-End Sidebar */}
            <aside
                className={cn(
                    "flex flex-col bg-[#020617] text-white transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] z-40 shrink-0 border-r border-white/5 shadow-2xl",
                    isSidebarOpen ? "w-[260px]" : "w-[80px]"
                )}
            >
                {/* Branding Layer */}
                <div className="h-16 flex items-center px-6 border-b border-white/5 bg-white/5 backdrop-blur-md">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 transform group-hover:scale-105 transition-transform">
                            <Cpu className="w-5 h-5 text-white" />
                        </div>
                        {isSidebarOpen && (
                            <div className="flex flex-col">
                                <span className="font-black text-sm tracking-tighter uppercase whitespace-nowrap">Asset Registry</span>
                                <span className="text-[9px] font-bold text-blue-500 uppercase tracking-[0.2em] leading-none">Command v2.1</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Intelligent Navigation */}
                <nav className="flex-1 py-6 overflow-y-auto px-3 space-y-6 custom-scrollbar">
                    {navigationGroups.map((group, idx) => (
                        <div key={idx} className="space-y-1.5">
                            {group.title && isSidebarOpen && (
                                <div className="px-4 mb-2">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] opacity-50">
                                        {group.title}
                                    </span>
                                </div>
                            )}
                            {group.items.map((item) => {
                                const isActive = location.pathname === item.href;
                                return (
                                    <Link
                                        key={item.name}
                                        to={item.href}
                                        className={cn(
                                            "flex items-center group transition-all px-4 py-2.5 rounded-lg text-sm font-bold relative overflow-hidden",
                                            isActive
                                                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                                                : "text-slate-400 hover:text-white hover:bg-white/5"
                                        )}
                                        title={!isSidebarOpen ? item.name : ""}
                                    >
                                        <item.icon className={cn(
                                            "w-5 h-5 shrink-0 transition-transform group-hover:scale-110",
                                            isActive ? "text-white" : "text-slate-500 group-hover:text-blue-400"
                                        )} />
                                        {isSidebarOpen && (
                                            <span className="ml-3 truncate tracking-tight">{item.name}</span>
                                        )}
                                        {isActive && (
                                            <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/30 rounded-l-full" />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                {/* Meta Operations */}
                <div className="p-4 bg-white/5 border-t border-white/5">
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="w-full flex items-center gap-3 text-slate-500 hover:text-white transition-all px-4 py-2 rounded-lg hover:bg-white/5 group"
                    >
                        <ChevronLeft className={cn("w-5 h-5 transition-transform duration-500", !isSidebarOpen && "rotate-180")} />
                        {isSidebarOpen && <span className="text-[12px] font-bold uppercase tracking-widest text-slate-400 group-hover:text-white">Minimize Node</span>}
                    </button>
                    {isSidebarOpen && (
                        <div className="mt-4 p-3 bg-red-500/10 rounded-xl border border-red-500/10">
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 text-red-400 hover:text-red-300 transition-all font-bold"
                            >
                                <LogOut className="w-5 h-5" />
                                <span className="text-[12px] uppercase tracking-[0.1em]">Terminate Session</span>
                            </button>
                        </div>
                    )}
                </div>
            </aside>

            {/* Viewport Core */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                {/* Visual Accent Overlay */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 z-50 opacity-80" />

                {/* Premium Control Header */}
                <header className="h-16 bg-white/80 backdrop-blur-xl border-b border-slate-200 flex items-center justify-between px-8 shrink-0 z-30 shadow-sm shadow-slate-200/50">
                    <div className="flex items-center flex-1 max-w-2xl gap-6">
                        <div className="relative w-full group max-w-sm">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                            <input
                                type="text"
                                placeholder="Universal Asset Discovery..."
                                className="w-full pl-11 pr-4 py-2 bg-slate-100/50 border border-slate-200 rounded-xl text-[13px] 
                                         focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold placeholder:text-slate-400"
                            />
                        </div>
                        <div className="h-8 w-px bg-slate-200"></div>
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Context:</span>
                            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 cursor-pointer hover:border-blue-300 transition-colors">
                                <Globe2 className="w-3.5 h-3.5 text-blue-600" />
                                <select className="bg-transparent border-none text-[12px] font-black text-slate-700 focus:ring-0 p-0 m-0 uppercase tracking-tighter">
                                    <option>System Default (Global)</option>
                                    <option>North America Hub</option>
                                    <option>EMEA Protocol Node</option>
                                    <option>APAC Operations</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <button className="w-10 h-10 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-blue-600 rounded-xl transition-all relative">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white shadow-sm shadow-red-500/40"></span>
                            </button>
                            <button className="w-10 h-10 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-blue-600 rounded-xl transition-all">
                                <Settings className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="h-8 w-px bg-slate-200"></div>
                        <div className="flex items-center gap-4 pl-2 group cursor-pointer">
                            <div className="text-right hidden sm:block">
                                <p className="text-[13px] font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">{user?.name || 'Root Admin'}</p>
                                <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mt-0.5">Global Controller</p>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center border-2 border-white shadow-xl shadow-blue-500/20 transform group-hover:scale-110 transition-transform">
                                <User className="w-5 h-5 text-white" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Primary Interaction Layer */}
                <main className="flex-1 overflow-y-auto p-10 relative bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed opacity-100">
                    <div className="max-w-[1600px] mx-auto min-h-full">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

// Internal icon for Context
const Globe2 = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" />
    </svg>
);

export default Layout;
