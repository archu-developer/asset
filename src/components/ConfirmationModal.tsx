import React from 'react';
import { AlertCircle, X } from 'lucide-react';

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'warning' | 'info';
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    type = 'danger'
}) => {
    if (!isOpen) return null;

    const getTypeStyles = () => {
        switch (type) {
            case 'danger':
                return {
                    icon: <AlertCircle className="w-8 h-8 text-red-500" />,
                    bg: 'bg-red-50',
                    border: 'border-red-100',
                    button: 'bg-red-600 hover:bg-red-700 shadow-red-500/20'
                };
            default:
                return {
                    icon: <AlertCircle className="w-8 h-8 text-primary-500" />,
                    bg: 'bg-primary-50',
                    border: 'border-primary-100',
                    button: 'bg-primary-500 hover:bg-primary-600 shadow-primary-500/20'
                };
        }
    };

    const styles = getTypeStyles();

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-fade-in">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-white/90 backdrop-blur-xl border border-white/40 w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-scale-in">
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-700 hover:text-slate-950 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="p-10">
                    <div className={`w-16 h-16 ${styles.bg} ${styles.border} border rounded-[1.5rem] flex items-center justify-center mb-8`}>
                        {styles.icon}
                    </div>

                    <h3 className="text-2xl font-black text-slate-950 tracking-tight mb-3">
                        {title}
                    </h3>

                    <p className="text-slate-800 font-bold text-sm leading-relaxed mb-10">
                        {message}
                    </p>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <button
                            onClick={onConfirm}
                            className={`flex-1 h-12 rounded-2xl text-[11px] font-black uppercase tracking-widest text-white transition-all shadow-lg active:scale-95 ${styles.button}`}
                        >
                            {confirmText}
                        </button>
                        <button
                            onClick={onClose}
                            className="flex-1 h-12 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-950 bg-slate-100 hover:bg-slate-200 transition-all active:scale-95"
                        >
                            {cancelText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;
