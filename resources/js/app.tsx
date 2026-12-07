import '../css/app.css';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import { PwaProvider } from '@/Components/UI/PwaInstallBanner';
import { ToastProvider } from '@/Components/UI/ToastProvider';

const appName = import.meta.env.VITE_APP_NAME || 'Dayu Bali Grosir';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
            // Silently ignore SW registration errors in unsupported/dev contexts
        });
    });
}

createInertiaApp({
    title: (title) => {
        if (!title) return appName;
        return title.includes(appName) ? title : `${title} — ${appName}`;
    },
    resolve: (name) => {
        const pages = import.meta.glob('./Pages/**/*.tsx', { eager: true }) as Record<
            string,
            { default: React.ComponentType }
        >;
        const page = pages[`./Pages/${name}.tsx`];
        if (!page) {
            throw new Error(`Inertia page not found: ./Pages/${name}.tsx`);
        }
        return page;
    },
    setup({ el, App, props }) {
        createRoot(el).render(
            <ToastProvider>
                <PwaProvider>
                    <App {...props} />
                </PwaProvider>
            </ToastProvider>
        );
    },
    progress: {
        color: '#D6A84B',
        showSpinner: false,
    },
});
