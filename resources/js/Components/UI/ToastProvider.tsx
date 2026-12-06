import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { SharedPageProps } from '@/types';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastMessage {
    id: number;
    message: string;
    variant: ToastVariant;
}

interface ToastContextValue {
    showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue>({
    showToast: () => {},
});

export function useToast() {
    return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const showToast = useCallback((message: string, variant: ToastVariant = 'info') => {
        const id = Date.now() + Math.floor(Math.random() * 1000);
        setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
        window.setTimeout(() => {
            setToasts((prev) => prev.filter((item) => item.id !== id));
        }, 4200);
    }, []);

    const dismiss = (id: number) => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className="fixed bottom-4 right-4 z-[90] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        role="alert"
                        className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg backdrop-blur-sm transition-all ${
                            toast.variant === 'success'
                                ? 'border-emerald-200 bg-white text-[#174D38]'
                                : toast.variant === 'error'
                                ? 'border-rose-200 bg-white text-rose-800'
                                : 'border-amber-200 bg-white text-[#242424]'
                        }`}
                    >
                        {toast.variant === 'success' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#36865B]" />}
                        {toast.variant === 'error' && <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />}
                        {toast.variant === 'info' && <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D6A84B]" />}
                        <span className="flex-1 font-medium leading-snug">{toast.message}</span>
                        <button
                            type="button"
                            onClick={() => dismiss(toast.id)}
                            aria-label="Tutup notifikasi"
                            className="rounded p-0.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function FlashWatcher() {
    const { flash } = usePage<SharedPageProps>().props;
    const { showToast } = useToast();

    useEffect(() => {
        if (flash?.success) showToast(flash.success, 'success');
    }, [flash?.success, showToast]);

    useEffect(() => {
        if (flash?.error) showToast(flash.error, 'error');
    }, [flash?.error, showToast]);

    useEffect(() => {
        if (flash?.info) showToast(flash.info, 'info');
    }, [flash?.info, showToast]);

    return null;
}
