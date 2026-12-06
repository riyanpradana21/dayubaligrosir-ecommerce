import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import type { SharedPageProps } from '@/types';

declare global {
    interface Window {
        Pusher?: typeof Pusher;
        Echo?: Echo<'reverb'>;
    }
}

export function getEchoInstance(reverb?: SharedPageProps['reverb']): Echo<'reverb'> | null {
    if (typeof window === 'undefined' || !reverb?.key) {
        return null;
    }

    if (window.Echo) {
        return window.Echo;
    }

    try {
        window.Pusher = Pusher;
        const scheme = reverb.scheme ?? 'http';
        const port = Number(reverb.port ?? (scheme === 'https' ? 443 : 8080));

        window.Echo = new Echo({
            broadcaster: 'reverb',
            key: reverb.key,
            wsHost: reverb.host ?? window.location.hostname,
            wsPort: port,
            wssPort: port,
            forceTLS: scheme === 'https',
            enabledTransports: ['ws', 'wss'],
        });

        return window.Echo;
    } catch {
        return null;
    }
}
