import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { Download, Share, X } from 'lucide-react';
import { BrandMark } from '@/Components/UI/BrandLogo';
import type { SharedPageProps } from '@/types';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PwaContextValue {
    canInstall: boolean;
    isInstalled: boolean;
    isIosPromptAvailable: boolean;
    promptInstall: () => Promise<void>;
    showIosHint: boolean;
    dismissBanner: () => void;
    closeIosHint: () => void;
    bannerDismissed: boolean;
}

const DISMISS_STORAGE_KEY = 'dbg_pwa_prompt_dismissed_until';

const PwaContext = createContext<PwaContextValue>({
    canInstall: false,
    isInstalled: false,
    isIosPromptAvailable: false,
    promptInstall: async () => {},
    showIosHint: false,
    dismissBanner: () => {},
    closeIosHint: () => {},
    bannerDismissed: true,
});

export function usePwaInstall() {
    return useContext(PwaContext);
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [isInstalled, setIsInstalled] = useState(false);
    const [isIos, setIsIos] = useState(false);
    const [showIosHint, setShowIosHint] = useState(false);
    const [bannerDismissed, setBannerDismissed] = useState(true);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const standalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
        setIsInstalled(standalone);

        const ua = window.navigator.userAgent.toLowerCase();
        const iosDevice = /iphone|ipad|ipod/.test(ua) && !standalone;
        setIsIos(iosDevice);

        try {
            const until = Number(window.localStorage.getItem(DISMISS_STORAGE_KEY) || '0');
            setBannerDismissed(Date.now() < until);
        } catch {
            setBannerDismissed(false);
        }

        const onBeforeInstall = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e as BeforeInstallPromptEvent);
        };

        const onAppInstalled = () => {
            setIsInstalled(true);
            setDeferredPrompt(null);
        };

        window.addEventListener('beforeinstallprompt', onBeforeInstall);
        window.addEventListener('appinstalled', onAppInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', onBeforeInstall);
            window.removeEventListener('appinstalled', onAppInstalled);
        };
    }, []);

    const dismissBanner = useCallback(() => {
        setBannerDismissed(true);
        try {
            const sevenDays = Date.now() + 7 * 24 * 60 * 60 * 1000;
            window.localStorage.setItem(DISMISS_STORAGE_KEY, String(sevenDays));
        } catch {
            // ignore storage errors
        }
    }, []);

    const promptInstall = useCallback(async () => {
        if (deferredPrompt) {
            await deferredPrompt.prompt();
            const choice = await deferredPrompt.userChoice;
            if (choice.outcome === 'accepted') {
                setDeferredPrompt(null);
            }
            return;
        }
        if (isIos) {
            setShowIosHint(true);
        }
    }, [deferredPrompt, isIos]);

    return (
        <PwaContext.Provider
            value={{
                canInstall: Boolean(deferredPrompt) && !isInstalled,
                isInstalled,
                isIosPromptAvailable: isIos && !isInstalled && !deferredPrompt,
                promptInstall,
                showIosHint,
                dismissBanner,
                closeIosHint: () => setShowIosHint(false),
                bannerDismissed,
            }}
        >
            {children}
        </PwaContext.Provider>
    );
}

export function PwaFloatingBanner() {
    const { store } = usePage<SharedPageProps>().props;
    const { canInstall, isInstalled, bannerDismissed, dismissBanner, promptInstall, showIosHint, closeIosHint } =
        usePwaInstall();

    if (isInstalled) return null;

    return (
        <>
            {canInstall && !bannerDismissed && (
                <div className="fixed bottom-20 left-4 right-4 z-[60] mx-auto max-w-md rounded-2xl border border-neutral-200 bg-white/95 p-3.5 shadow-xl backdrop-blur-md md:bottom-6 md:left-auto md:right-6">
                    <div className="flex items-center gap-3">
                        <BrandMark size="sm" logo={store.logo} name={store.name} />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-[#1D2320]">
                                Pasang Aplikasi {store.name}
                            </p>
                            <p className="truncate text-[11px] text-neutral-500">
                                Akses lebih cepat &amp; nyaman langsung dari layar utama
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={promptInstall}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#1E4D3B] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#2D6A52]"
                        >
                            <Download className="h-3.5 w-3.5" />
                            Pasang
                        </button>
                        <button
                            type="button"
                            onClick={dismissBanner}
                            aria-label="Tutup ajakan pasang aplikasi"
                            className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            )}

            {showIosHint && (
                <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 p-4 backdrop-blur-xs sm:items-center">
                    <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <BrandMark size="sm" logo={store.logo} name={store.name} />
                                <div>
                                    <h3 className="text-sm font-semibold text-[#1D2320]">
                                        Pasang {store.name} di iPhone/iPad
                                    </h3>
                                    <p className="text-[11px] text-neutral-500">Tambahkan ke Layar Utama Safari</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={closeIosHint}
                                className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-100"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <ol className="mt-4 space-y-2 text-xs leading-relaxed text-neutral-600">
                            <li className="flex items-center gap-2">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F5F2EB] text-[11px] font-semibold text-[#1E4D3B]">
                                    1
                                </span>
                                <span>
                                    Ketuk tombol <Share className="mx-0.5 inline h-3.5 w-3.5 text-[#1E4D3B]" />{' '}
                                    <strong>Bagikan (Share)</strong> di bilah Safari.
                                </span>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F5F2EB] text-[11px] font-semibold text-[#1E4D3B]">
                                    2
                                </span>
                                <span>
                                    Pilih <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.
                                </span>
                            </li>
                        </ol>
                    </div>
                </div>
            )}
        </>
    );
}
