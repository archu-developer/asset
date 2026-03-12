import { useState } from 'react';
import { useGetNotificationsQuery, useGetUnreadCountQuery, useMarkAsReadMutation, useMarkAllAsReadMutation } from '../store/api/notificationApiSlice';
import { cn } from '../utils/cn';
import { Bell, Check, CheckCheck, X } from 'lucide-react';

const typeIcon: Record<string, string> = {
    AssetRequest: '📋', ServiceIntake: '🔧', InsuranceExpiry: '🛡️',
    EmiOverdue: '💳', TransferApproved: '🚚', ServiceUpdate: '🔄',
    InsuranceExtension: '✅', RentalExpiry: '🏷️',
};

const NotificationPanel = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { data: notifications } = useGetNotificationsQuery(undefined, { pollingInterval: 30000 });
    const { data: unreadData } = useGetUnreadCountQuery(undefined, { pollingInterval: 30000 });
    const [markAsRead] = useMarkAsReadMutation();
    const [markAllAsRead] = useMarkAllAsReadMutation();

    const unreadCount = unreadData?.count || 0;

    const handleMarkRead = async (id: number) => {
        await markAsRead(id);
    };

    const handleMarkAllRead = async () => {
        await markAllAsRead(undefined);
    };

    const fmtTime = (d: string) => {
        const date = new Date(d);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMin = Math.floor(diffMs / 60000);
        if (diffMin < 1) return 'Just now';
        if (diffMin < 60) return `${diffMin}m ago`;
        const diffHrs = Math.floor(diffMin / 60);
        if (diffHrs < 24) return `${diffHrs}h ago`;
        const diffDays = Math.floor(diffHrs / 24);
        return `${diffDays}d ago`;
    };

    return (
        <div className="relative">
            <button onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-lg hover:bg-slate-100 transition">
                <Bell className="w-5 h-5 text-slate-600" />
                {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[8px] font-black w-4 h-4 flex items-center justify-center rounded-full animate-pulse">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-[90]" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-2xl border border-slate-200 z-[100] max-h-[500px] flex flex-col">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-700">Notifications</h3>
                            <div className="flex items-center gap-2">
                                {unreadCount > 0 && (
                                    <button onClick={handleMarkAllRead}
                                        className="flex items-center gap-1 text-[10px] font-bold text-primary-500 hover:underline">
                                        <CheckCheck className="w-3 h-3" /> Mark all read
                                    </button>
                                )}
                                <button onClick={() => setIsOpen(false)}>
                                    <X className="w-4 h-4 text-slate-400" />
                                </button>
                            </div>
                        </div>

                        <div className="overflow-y-auto flex-1 custom-scrollbar">
                            {!notifications?.length ? (
                                <div className="flex flex-col items-center justify-center py-12">
                                    <Bell className="w-8 h-8 text-slate-300 mb-2" />
                                    <p className="text-xs font-bold text-slate-400">No notifications</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-50">
                                    {notifications.map((n: any) => (
                                        <div key={n.id}
                                            className={cn(
                                                "px-4 py-3 hover:bg-slate-50 transition cursor-pointer",
                                                !n.isRead && "bg-primary-500/5 border-l-2 border-l-primary-500"
                                            )}
                                            onClick={() => !n.isRead && handleMarkRead(n.id)}>
                                            <div className="flex items-start gap-3">
                                                <span className="text-base mt-0.5">{typeIcon[n.type] || '📌'}</span>
                                                <div className="flex-1 min-w-0">
                                                    <p className={cn("text-xs leading-tight", !n.isRead ? "font-bold text-slate-900" : "text-slate-600")}>
                                                        {n.title}
                                                    </p>
                                                    <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                                                    <p className="text-[9px] text-slate-400 mt-1 font-mono">{fmtTime(n.createdAt)}</p>
                                                </div>
                                                {!n.isRead && (
                                                    <div className="w-2 h-2 rounded-full bg-primary-500 shrink-0 mt-1.5" />
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default NotificationPanel;
