import { usePage } from '@inertiajs/react';
import type { SharedPageProps } from '@/types';

interface BrandLogoProps {
    size?: 'sm' | 'md' | 'lg';
    variant?: 'light' | 'dark';
    showText?: boolean;
    subtitle?: string;
    className?: string;
}

export function BrandMark({
    size = 'md',
    logo,
    name = 'Dayu Bali Grosir',
    className = '',
}: {
    size?: 'sm' | 'md' | 'lg';
    logo?: string | null;
    name?: string;
    className?: string;
}) {
    const dims =
        size === 'sm'
            ? 'h-9 w-9 rounded-xl'
            : size === 'lg'
            ? 'h-12 w-12 rounded-2xl'
            : 'h-10 w-10 rounded-xl';

    if (logo) {
        return (
            <img
                src={logo}
                alt={name}
                className={`${dims} shrink-0 border border-neutral-200 bg-white object-cover shadow-2xs ${className}`}
            />
        );
    }

    return (
        <div
            className={`${dims} relative flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-[#235D47] to-[#163F30] shadow-xs ring-1 ring-black/5 ${className}`}
        >
            <svg viewBox="0 0 64 64" fill="none" className="h-[76%] w-[76%]" aria-hidden="true">
                <g transform="translate(32 33)">
                    {[0, 72, 144, 216, 288].map((deg) => (
                        <g key={deg} transform={`rotate(${deg})`}>
                            <path
                                d="M0 -3 C-4.8 -9.5 -7 -19.5 0 -24 C7 -19.5 4.8 -9.5 0 -3 Z"
                                fill="#FAF8F4"
                            />
                            <path
                                d="M0 -5.5 C-1.8 -10.5 -2.2 -16 0 -19.2 C2.2 -16 1.8 -10.5 0 -5.5 Z"
                                fill="#C89B54"
                                fillOpacity="0.42"
                            />
                        </g>
                    ))}
                    <circle cx="0" cy="0" r="5" fill="#D4AA63" />
                    <circle cx="0" cy="0" r="2.2" fill="#184736" />
                </g>
            </svg>
        </div>
    );
}

export function InertiaBrandMark({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
    const { store } = usePage<SharedPageProps>().props;
    return <BrandMark size={size} logo={store.logo} name={store.name} className={className} />;
}

export function BrandLogo({
    size = 'md',
    variant = 'dark',
    showText = true,
    subtitle = 'Grosir & Oleh-Oleh Bali',
    className = '',
}: BrandLogoProps) {
    const { store } = usePage<SharedPageProps>().props;

    return (
        <div className={`inline-flex min-w-0 items-center gap-2.5 ${className}`}>
            <BrandMark size={size} logo={store.logo} name={store.name} />
            {showText && (
                <div className="min-w-0">
                    <span
                        className={`block truncate font-semibold tracking-tight leading-tight ${
                            size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-[15px]'
                        } ${variant === 'light' ? 'text-white' : 'text-[#1D2320]'}`}
                    >
                        {store.name}
                    </span>
                    {subtitle && (
                        <span
                            className={`block truncate text-[10px] font-medium ${
                                variant === 'light' ? 'text-[#E3C88E]' : 'text-neutral-500'
                            }`}
                        >
                            {subtitle}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
