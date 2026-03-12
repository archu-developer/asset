import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
    LayoutDashboard,
    Package,
    GitBranch,
    LogOut,
    ChevronLeft,
    User,
    ShoppingCart,
    Menu,
    Users,
    ClipboardList,
    Truck,
    History,
    KeyRound,
    Wrench,
    ScanLine,
    CreditCard,
    Calendar,
} from 'lucide-react';
import NotificationPanel from './NotificationPanel';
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

    const isGlobal = user?.scope === 'GLOBAL';
    const isBranch = user?.scope === 'BRANCH';

    const navigationGroups = [
        // Admin-only sections
        ...(isGlobal ? [
            {
                title: null,
                items: [{ name: 'Dashboard', href: '/', icon: LayoutDashboard }]
            },
            {
                title: 'OPERATIONS',
                items: [
                    { name: 'Organization', href: '/branches', icon: GitBranch },
                    { name: 'Stock Inventory', href: '/inventory', icon: Package },
                    { name: 'Procurement', href: '/procurement', icon: ShoppingCart },
                ]
            },
            {
                title: 'ADMIN',
                items: [
                    { name: 'User Management', href: '/admin/users', icon: Users },
                    { name: 'Asset Requests', href: '/admin/requests', icon: ClipboardList },
                    { name: 'Transfers', href: '/admin/transfers', icon: Truck },
                    { name: 'Service Intakes', href: '/admin/service-intakes', icon: Wrench },
                ]
            },
            {
                title: 'LIFECYCLE',
                items: [
                    { name: 'Asset Units', href: '/lifecycle/units', icon: ScanLine },
                    { name: 'Rentals', href: '/lifecycle/rentals', icon: Calendar },
                    { name: 'EMI Schedules', href: '/lifecycle/emi', icon: CreditCard },
                ]
            },
        ] : []),
        // Branch-only sections
        ...(isBranch ? [
            {
                title: null,
                items: [{ name: 'Dashboard', href: '/', icon: LayoutDashboard }]
            },
            {
                title: 'MY BRANCH',
                items: [
                    { name: 'Branch Stock', href: '/branch/stock', icon: Package },
                    { name: 'My Requests', href: '/branch/requests', icon: ClipboardList },
                    { name: 'Incoming Transfers', href: '/branch/transfers', icon: Truck },
                    { name: 'Transfer History', href: '/branch/history', icon: History },
                    { name: 'Service Intakes', href: '/branch/service-intakes', icon: Wrench },
                ]
            },
            {
                title: 'LIFECYCLE',
                items: [
                    { name: 'Asset Units', href: '/lifecycle/units', icon: ScanLine },
                    { name: 'Rentals', href: '/lifecycle/rentals', icon: Calendar },
                    { name: 'EMI Schedules', href: '/lifecycle/emi', icon: CreditCard },
                ]
            },
        ] : []),
        // Shared
        {
            title: 'ACCOUNT',
            items: [
                { name: 'Change Password', href: '/change-password', icon: KeyRound },
            ]
        },
    ];

    const handleLogout = () => {
        dispatch(logout());
        window.location.href = '/login';
    };

    return (
        <div className="flex h-screen bg-white overflow-hidden font-sans antialiased text-slate-900">
            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[90] lg:hidden animate-in fade-in duration-300"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* High-End Sidebar */}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 bg-white text-slate-950 transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] z-[100] shrink-0 border-r border-slate-200 shadow-xl lg:static flex flex-col overflow-hidden",
                    isSidebarOpen || isMobileMenuOpen ? "w-[260px] md:w-[280px] translate-x-0" : "w-[0px] lg:w-[80px] -translate-x-full lg:translate-x-0",
                    isMobileMenuOpen && "translate-x-0 w-[260px] md:w-[280px]"
                )}
            >
                {/* Branding Layer */}
                <div className="h-16 md:h-20 flex items-center px-6 border-b border-slate-100 bg-white shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center transform group-hover:scale-105 transition-transform overflow-hidden p-1">
                            <img src="/bajaj_logo.png" alt="Bajaj Logo" className="w-full h-full object-contain" />
                        </div>
                        {(isSidebarOpen || isMobileMenuOpen) && (
                            <div className="flex flex-col">
                                <span className="font-bold text-sm md:text-base tracking-tighter uppercase text-primary-500 leading-none">RK BAJAJ</span>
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
                                    <span className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] opacity-50">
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
                                            "flex items-center group transition-all px-4 py-3 rounded-xl text-sm font-bold relative overflow-hidden",
                                            isActive
                                                ? "bg-primary-50 text-primary-500 shadow-sm"
                                                : "text-slate-800 hover:text-slate-900 hover:bg-slate-50"
                                        )}
                                        title={!isSidebarOpen && !isMobileMenuOpen ? item.name : ""}
                                    >
                                        <item.icon className={cn(
                                            "w-5 h-5 shrink-0 transition-transform group-hover:scale-110",
                                            isActive ? "text-primary-500" : "text-slate-700 group-hover:text-primary-500"
                                        )} />
                                        {(isSidebarOpen || isMobileMenuOpen) && (
                                            <span className="ml-3 truncate tracking-tight">{item.name}</span>
                                        )}
                                        {isActive && (
                                            <div className="absolute left-0 top-3 bottom-3 w-1 bg-primary-500 rounded-r-full" />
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
                        className="hidden lg:flex w-full items-center gap-3 text-slate-700 hover:text-primary-500 transition-all px-4 py-3 rounded-xl hover:bg-slate-50 group"
                    >
                        <ChevronLeft className={cn("w-5 h-5 transition-transform duration-500", !isSidebarOpen && "rotate-180")} />
                        {isSidebarOpen && <span className="text-[12px] font-bold uppercase tracking-widest text-inherit text-left">Collapse</span>}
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
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative bg-slate-50">
                {/* Visual Accent Overlay */}
                <div className="absolute top-0 left-0 w-full h-1 bg-primary-500 z-[70]" />

                {/* Premium Control Header */}
                <header className="h-16 md:h-20 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shrink-0 z-30 shadow-sm">
                    <div className="flex items-center gap-4">
                        <button
                            className="lg:hidden p-2 hover:bg-slate-50 border border-slate-200 shadow-sm rounded-xl transition-all active:scale-95 bg-white"
                            onClick={() => setIsMobileMenuOpen(true)}
                        >
                            <Menu className="w-5 h-5 md:w-6 md:h-6 text-slate-900" />
                        </button>
                        <div className="hidden sm:block h-6 md:h-8 w-px bg-slate-200"></div>
                    </div>

                    <div className="flex items-center gap-2 md:gap-6">
                        <NotificationPanel />
                        <div className="flex items-center gap-2 md:gap-4 pl-2 group cursor-pointer">
                            <div className="text-right hidden sm:block">
                                <p className="text-[12px] md:text-[13px] font-black text-slate-900 leading-tight group-hover:text-primary-500 transition-colors uppercase">{user?.email || 'User'}</p>
                                <p className="text-[8px] md:text-[9px] text-primary-500 font-extrabold uppercase tracking-widest mt-0.5">{user?.scope === 'BRANCH' ? user?.branchName || 'Branch User' : 'RK Bajaj Admin'}</p>
                            </div>
                            <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-slate-900 flex items-center justify-center border-2 border-white shadow-lg shadow-slate-200 transform group-hover:scale-110 transition-transform">
                                <User className="w-4 h-4 md:w-5 md:h-5 text-white" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Primary Interaction Layer */}
                <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
                    <div className="max-w-[1600px] mx-auto min-h-full">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
