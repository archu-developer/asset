import React, { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
    id: string;
    message: string;
    type: ToastType;
    duration?: number;
}

interface ToastContextType {
    addToast: (message: string, type?: ToastType, duration?: number) => void;
    removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const addToast = useCallback((message: string, type: ToastType = 'info', duration = 3000) => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, { id, message, type, duration }]);

        if (duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, duration);
        }
    }, []);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ addToast, removeToast }}>
            {children}
            <div className="fixed top-20 right-6 z-[2000] flex flex-col gap-3 pointer-events-none">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={`pointer-events-auto flex items-center gap-4 min-w-[300px] p-4 rounded-2xl shadow-xl border backdrop-blur-xl animate-in slide-in-from-right-full duration-300 ${toast.type === 'success'
                            ? 'bg-emerald-500 border-emerald-600 text-white shadow-emerald-500/20'
                            : toast.type === 'error'
                                ? 'bg-red-500 border-red-600 text-white shadow-red-500/20'
                                : toast.type === 'warning'
                                    ? 'bg-amber-500 border-amber-600 text-white shadow-amber-500/20'
                                    : 'bg-slate-800 border-slate-700 text-white shadow-slate-500/20'
                            }`}
                    >
                        <div className={`p-2 rounded-xl ${toast.type === 'success'
                            ? 'bg-white/20 text-white'
                            : toast.type === 'error'
                                ? 'bg-white/20 text-white'
                                : toast.type === 'warning'
                                    ? 'bg-white/20 text-white'
                                    : 'bg-white/20 text-white'
                            }`}>
                            {toast.type === 'success' && <CheckCircle2 className="w-5 h-5" />}
                            {toast.type === 'error' && <AlertCircle className="w-5 h-5" />}
                            {toast.type === 'warning' && <AlertCircle className="w-5 h-5" />}
                            {toast.type === 'info' && <Info className="w-5 h-5" />}
                        </div>
                        <p className="text-sm font-bold tracking-wide flex-1">{toast.message}</p>
                        <button
                            onClick={() => removeToast(toast.id)}
                            className="p-1 hover:bg-white/20 rounded-full transition-colors"
                        >
                            <X className="w-4 h-4 opacity-70 hover:opacity-100 text-white" />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};
