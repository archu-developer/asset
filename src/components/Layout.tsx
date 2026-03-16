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
    X,
    Store,
    FileText,
    TrendingDown,
    ClipboardCheck,
    BarChart2,
    Shield,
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

    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [location.pathname]);

    const isGlobal = user?.scope === 'GLOBAL';
    const isBranch = user?.scope === 'BRANCH';

    const navigationGroups = [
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
                    { name: 'Insurance Extensions', href: '/admin/insurance-extensions', icon: CreditCard },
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
            {
                title: 'VENDOR MANAGEMENT',
                items: [
                    { name: 'Vendors', href: '/vendors', icon: Store },
                    { name: 'Vendor Contracts', href: '/vendors/contracts', icon: FileText },
                ]
            },
            {
                title: 'PROCUREMENT',
                items: [
                    { name: 'Asset Procurement', href: '/procurement/asset', icon: ShoppingCart },
                ]
            },
            {
                title: 'MAINTENANCE',
                items: [
                    { name: 'AMC', href: '/maintenance/amc', icon: Shield },
                    { name: 'Schedules', href: '/maintenance/schedules', icon: Wrench },
                    { name: 'History', href: '/maintenance/history', icon: History },
                    { name: 'Report', href: '/maintenance/report', icon: BarChart2 },
                ]
            },
            {
                title: 'FINANCIALS',
                items: [
                    { name: 'Depreciation', href: '/depreciation', icon: TrendingDown },
                    { name: 'Audit', href: '/audit', icon: ClipboardCheck },
                ]
            },
        ] : []),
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
                    { name: 'Insurance Extensions', href: '/branch/insurance-extensions', icon: CreditCard },
                ]
            },
            {
                title: 'LIFECYCLE',
                items: [
                    { name: 'Rentals', href: '/lifecycle/rentals', icon: Calendar },
                    { name: 'EMI Schedules', href: '/lifecycle/emi', icon: CreditCard },
                ]
            },
        ] : []),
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

    const isActivePath = (href: string) => {
        if (href === '/') return location.pathname === '/';
        return location.pathname.startsWith(href);
    };

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden font-sans antialiased text-slate-900">
            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[90] lg:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 bg-white text-slate-950 transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] z-[100] shrink-0 border-r border-slate-200/80 lg:static flex flex-col overflow-hidden",
                    isSidebarOpen || isMobileMenuOpen ? "w-[260px] md:w-[264px] translate-x-0" : "w-[0px] lg:w-[72px] -translate-x-full lg:translate-x-0",
                    isMobileMenuOpen && "translate-x-0 w-[260px] md:w-[264px] shadow-2xl"
                )}
            >
                {/* Branding */}
                <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100 bg-white shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 flex items-center justify-center overflow-hidden">
                            <img src="/bajaj_logo.png" alt="Bajaj Logo" className="w-full h-full object-contain" />
                        </div>
                        {(isSidebarOpen || isMobileMenuOpen) && (
                            <span className="font-black text-sm tracking-tight uppercase text-primary-500">RK BAJAJ</span>
                        )}
                    </div>
                    {isMobileMenuOpen && (
                        <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100">
                            <X className="w-4 h-4 text-slate-500" />
                        </button>
                    )}
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-4 overflow-y-auto px-3 space-y-5 custom-scrollbar">
                    {navigationGroups.map((group, idx) => (
                        <div key={idx} className="space-y-0.5">
                            {group.title && (isSidebarOpen || isMobileMenuOpen) && (
                                <div className="px-3 mb-2 mt-1">
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                        {group.title}
                                    </span>
                                </div>
                            )}
                            {group.items.map((item) => {
                                const isActive = isActivePath(item.href);
                                return (
                                    <Link
                                        key={item.name}
                                        to={item.href}
                                        className={cn(
                                            "flex items-center group transition-all px-3 py-2.5 rounded-lg text-[13px] font-semibold relative",
                                            isActive
                                                ? "bg-primary-50 text-primary-600"
                                                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                                        )}
                                        title={!isSidebarOpen && !isMobileMenuOpen ? item.name : ""}
                                    >
                                        <item.icon className={cn(
                                            "w-[18px] h-[18px] shrink-0 transition-colors",
                                            isActive ? "text-primary-500" : "text-slate-400 group-hover:text-slate-600"
                                        )} />
                                        {(isSidebarOpen || isMobileMenuOpen) && (
                                            <span className="ml-3 truncate">{item.name}</span>
                                        )}
                                        {isActive && (
                                            <div className="absolute left-0 top-2 bottom-2 w-[3px] bg-primary-500 rounded-r-full" />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                {/* Footer */}
                <div className="p-3 border-t border-slate-100 shrink-0 space-y-2">
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="hidden lg:flex w-full items-center gap-3 text-slate-500 hover:text-slate-700 transition-all px-3 py-2.5 rounded-lg hover:bg-slate-50"
                    >
                        <ChevronLeft className={cn("w-[18px] h-[18px] transition-transform duration-500", !isSidebarOpen && "rotate-180")} />
                        {isSidebarOpen && <span className="text-[11px] font-bold uppercase tracking-widest">Collapse</span>}
                    </button>
                    {(isSidebarOpen || isMobileMenuOpen) && (
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 text-red-500 hover:text-red-600 hover:bg-red-50 transition-all font-semibold px-3 py-2.5 rounded-lg"
                        >
                            <LogOut className="w-[18px] h-[18px]" />
                            <span className="text-[11px] uppercase tracking-widest">Sign Out</span>
                        </button>
                    )}
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                {/* Top accent line */}
                <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-primary-500 via-primary-400 to-primary-600 z-[70]" />

                {/* Header */}
                <header className="h-16 bg-white border-b border-slate-200/80 flex items-center justify-between px-4 md:px-6 shrink-0 z-30">
                    <div className="flex items-center gap-3">
                        <button
                            className="lg:hidden p-2 hover:bg-slate-50 border border-slate-200 rounded-lg transition-all active:scale-95"
                            onClick={() => setIsMobileMenuOpen(true)}
                        >
                            <Menu className="w-5 h-5 text-slate-700" />
                        </button>
                    </div>

                    <div className="flex items-center gap-3 md:gap-5">
                        <NotificationPanel />
                        <div className="h-8 w-px bg-slate-200 hidden sm:block" />
                        <div className="flex items-center gap-3 group cursor-pointer">
                            <div className="text-right hidden sm:block">
                                <p className="text-[12px] font-bold text-slate-900 leading-tight group-hover:text-primary-500 transition-colors">{user?.email || 'User'}</p>
                                <p className="text-[9px] text-slate-500 font-semibold uppercase tracking-widest mt-0.5">{user?.scope === 'BRANCH' ? user?.branchName || 'Branch User' : 'Admin'}</p>
                            </div>
                            <div className="w-9 h-9 rounded-lg bg-primary-500 flex items-center justify-center shadow-sm shadow-primary-500/20 group-hover:shadow-primary-500/40 transition-shadow">
                                <User className="w-4 h-4 text-white" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
                    <div className="max-w-[1400px] mx-auto min-h-full">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
