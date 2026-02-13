import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
    LayoutDashboard,
    Package,
    GitBranch,
    Users,
    LogOut,
    ChevronLeft,
    User,
    Settings,
    ShoppingCart,
    ArrowLeftRight,
    ClipboardCheck,
    Cpu,
    Landmark,
    Wrench,
    Menu,
    QrCode
} from 'lucide-react';
import { logout } from '../store/slices/authSlice';
import { type RootState } from '../store';
import { cn } from '../utils/cn';

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const location = useLocation();
    const dispatch = useDispatch();
    const { user } = useSelector((state: RootState) => state.auth);

    // Auto-close sidebar on smaller screens
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
            } else {
                setIsSidebarOpen(true);
            }
        };
        window.addEventListener('resize', handleResize);
        handleResize();
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Close mobile menu on route change
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [location.pathname]);

    const navigationGroups = [
        {
            title: null,
            items: [{ name: 'Dashboard', href: '/', icon: LayoutDashboard }]
        },
        {
            title: 'RETAIL & SALES',
            items: [
                { name: 'Stock Transfer', href: '/sales', icon: ArrowLeftRight },
                { name: 'Organization', href: '/branches', icon: GitBranch },
            ]
        },
        {
            title: 'OPERATIONS',
            items: [
                { name: 'Stock Inventory', href: '/inventory', icon: Package },
                { name: 'Asset Registry', href: '/inventory/assets', icon: QrCode },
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
            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[50] lg:hidden animate-in fade-in duration-300"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* High-End Sidebar */}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 bg-[#020617] text-white transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] z-[60] shrink-0 border-r border-white/5 shadow-2xl lg:static flex flex-col",
                    isSidebarOpen || isMobileMenuOpen ? "w-[280px] translate-x-0" : "w-[0px] lg:w-[80px] -translate-x-full lg:translate-x-0",
                    isMobileMenuOpen && "translate-x-0 w-[280px]"
                )}
            >
                {/* Branding Layer */}
                <div className="h-16 flex items-center px-6 border-b border-white/5 bg-white/5 backdrop-blur-md shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 transform group-hover:scale-105 transition-transform">
                            <Cpu className="w-5 h-5 text-white" />
                        </div>
                        {(isSidebarOpen || isMobileMenuOpen) && (
                            <div className="flex flex-col">
                                <span className="font-black text-sm tracking-tighter uppercase whitespace-nowrap">Bajaj ERP</span>
                                <span className="text-[9px] font-bold text-blue-500 uppercase tracking-[0.2em] leading-none">Command v3.0</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Intelligent Navigation */}
                <nav className="flex-1 py-6 overflow-y-auto px-3 space-y-6 custom-scrollbar">
                    {navigationGroups.map((group, idx) => (
                        <div key={idx} className="space-y-1.5">
                            {group.title && (isSidebarOpen || isMobileMenuOpen) && (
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
                                        title={!isSidebarOpen && !isMobileMenuOpen ? item.name : ""}
                                    >
                                        <item.icon className={cn(
                                            "w-5 h-5 shrink-0 transition-transform group-hover:scale-110",
                                            isActive ? "text-white" : "text-slate-500 group-hover:text-blue-400"
                                        )} />
                                        {(isSidebarOpen || isMobileMenuOpen) && (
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
                <div className="p-4 bg-white/5 border-t border-white/5 shrink-0">
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="hidden lg:flex w-full items-center gap-3 text-slate-500 hover:text-white transition-all px-4 py-2 rounded-lg hover:bg-white/5 group"
                    >
                        <ChevronLeft className={cn("w-5 h-5 transition-transform duration-500", !isSidebarOpen && "rotate-180")} />
                        {isSidebarOpen && <span className="text-[12px] font-bold uppercase tracking-widest text-slate-400 group-hover:text-white text-left">Minimize Node</span>}
                    </button>
                    {(isSidebarOpen || isMobileMenuOpen) && (
                        <div className="mt-4 p-3 bg-red-500/10 rounded-xl border border-red-500/10 mb-2">
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 text-red-400 hover:text-red-300 transition-all font-bold"
                            >
                                <LogOut className="w-5 h-5" />
                                <span className="text-[12px] uppercase tracking-[0.1em]">Terminate</span>
                            </button>
                        </div>
                    )}
                </div>
            </aside>

            {/* Viewport Core */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                {/* Visual Accent Overlay */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 z-[70] opacity-80" />

                {/* Premium Control Header */}
                <header className="h-16 bg-white/80 backdrop-blur-xl border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shrink-0 z-30 shadow-sm shadow-slate-200/50">
                    <div className="flex items-center gap-4">
                        <button
                            className="lg:hidden p-2 hover:bg-slate-100 rounded-xl transition-colors"
                            onClick={() => setIsMobileMenuOpen(true)}
                        >
                            <Menu className="w-6 h-6 text-slate-600" />
                        </button>
                        <div className="hidden sm:block h-8 w-px bg-slate-200"></div>
                        <h2 className="font-black text-slate-900 tracking-tight hidden md:block">Inventory Command Hub</h2>
                    </div>

                    <div className="flex items-center gap-3 md:gap-6">
                        <div className="flex items-center gap-2 md:gap-4 pl-2 group cursor-pointer">
                            <div className="text-right hidden sm:block">
                                <p className="text-[13px] font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors uppercase">{user?.name || 'Administrator'}</p>
                                <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest mt-0.5">Bajaj Enterprise Root</p>
                            </div>
                            <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-slate-900 flex items-center justify-center border-2 border-white shadow-lg shadow-slate-200 transform group-hover:scale-110 transition-transform">
                                <User className="w-5 h-5 text-white" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Primary Interaction Layer */}
                <main className="flex-1 overflow-y-auto p-4 md:p-10 relative bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed opacity-100">
                    <div className="max-w-[1600px] mx-auto min-h-full">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
