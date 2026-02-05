/** @jsxImportSource react */
import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
    LayoutDashboard,
    Package,
    GitBranch,
    Users,
    LogOut,
    Menu,
    ChevronLeft,
    Bell,
    Search,
    User,
    Settings,
    Cpu
} from 'lucide-react';
import { logout } from '../store/slices/authSlice';
import { type RootState } from '../store';
import { cn } from '../utils/cn.ts';

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
    const { user } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch();
    const location = useLocation();

    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
        { name: 'Asset Inventory', icon: Package, path: '/assets' },
        { name: 'Infrastructure', icon: GitBranch, path: '/branches' },
        { name: 'Access Control', icon: Users, path: '/users' },
    ];

    const handleLogout = () => {
        dispatch(logout());
    };

    return (
        <div className="min-h-screen flex bg-slate-50 font-sans text-slate-900">
            {/* Sidebar */}
            <aside className={cn(
                "bg-white border-r border-slate-200 transition-all duration-300 ease-in-out flex flex-col fixed inset-y-0 left-0 z-50",
                isSidebarOpen ? "w-72" : "w-20"
            )}>
                <div className="h-20 flex items-center px-6 border-b border-slate-100">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20 shrink-0">
                            <Cpu className="text-white w-6 h-6" />
                        </div>
                        {isSidebarOpen && (
                            <div className="animate-fade-in whitespace-nowrap">
                                <span className="font-bold text-lg tracking-tight text-slate-900 font-display">ASSET HQ</span>
                                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest -mt-1">Solutions</p>
                            </div>
                        )}
                    </div>
                </div>

                <nav className="flex-1 px-4 py-8 space-y-1 overflow-y-auto">
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.name}
                                to={item.path}
                                className={cn(
                                    "flex items-center gap-3.5 px-3.5 py-3 rounded-xl transition-all duration-200 group relative",
                                    isActive
                                        ? "bg-blue-50 text-blue-700 font-semibold"
                                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                )}
                            >
                                <item.icon className={cn(
                                    "w-5 h-5 transition-colors",
                                    isActive ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"
                                )} />
                                {isSidebarOpen && <span className="text-sm">{item.name}</span>}
                                {isActive && (
                                    <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-blue-600 shadow-sm" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-slate-100 space-y-2">
                    <button className="flex items-center gap-3.5 px-3.5 py-3 w-full rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 group">
                        <Settings className="w-5 h-5 text-slate-400 group-hover:text-slate-600" />
                        {isSidebarOpen && <span className="text-sm font-medium">Settings</span>}
                    </button>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3.5 px-3.5 py-3 w-full rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all duration-200 group"
                    >
                        <LogOut className="w-5 h-5 text-slate-400 group-hover:text-red-500" />
                        {isSidebarOpen && <span className="text-sm font-medium">Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className={cn(
                "flex-1 transition-all duration-300 ease-in-out flex flex-col",
                isSidebarOpen ? "ml-72" : "ml-20"
            )}>
                {/* Header */}
                <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-40">
                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-2.5 hover:bg-slate-50 rounded-xl transition-colors text-slate-500 border border-slate-200 shadow-sm bg-white"
                        >
                            {isSidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>

                        <div className="hidden md:flex items-center relative group max-w-sm w-full">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none group-focus-within:text-blue-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search system resources..."
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="p-2.5 hover:bg-slate-50 rounded-xl transition-colors text-slate-500 relative">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-blue-600 border-2 border-white rounded-full"></span>
                        </button>

                        <div className="h-10 w-px bg-slate-200 mx-2"></div>

                        <div className="flex items-center gap-4 pl-2">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold text-slate-900">{user?.email?.split('@')[0]}</p>
                                <p className="text-[10px] text-blue-600 font-extrabold uppercase tracking-widest">{user?.role}</p>
                            </div>
                            <div className="w-11 h-11 rounded-xl bg-slate-900 flex items-center justify-center text-white ring-4 ring-slate-50 border border-slate-800 shadow-lg cursor-pointer hover:scale-105 transition-transform overflow-hidden group">
                                <div className="absolute inset-0 bg-blue-600 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                                <User className="w-5 h-5" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Perspective Page View */}
                <div className="p-8 lg:p-12 overflow-y-auto min-h-[calc(100vh-80px)]">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
