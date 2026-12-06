import { Link } from '@inertiajs/react';

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export function Pagination({ links }: { links: PaginationLink[] }) {
    if (!links || links.length <= 3) return null;

    return (
        <nav aria-label="Navigasi Halaman" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
            {links.map((link, idx) => {
                const cleanLabel = link.label
                    .replace('&laquo;', '«')
                    .replace('&raquo;', '»')
                    .replace('Previous', 'Sebelumnya')
                    .replace('Next', 'Berikutnya');

                if (!link.url) {
                    return (
                        <span
                            key={idx}
                            className="inline-flex min-w-[38px] items-center justify-center rounded-xl border border-neutral-200 bg-white/60 px-3 py-2 text-xs font-medium text-neutral-400"
                        >
                            {cleanLabel}
                        </span>
                    );
                }

                return (
                    <Link
                        key={idx}
                        href={link.url}
                        preserveScroll
                        className={`inline-flex min-w-[38px] items-center justify-center rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                            link.active
                                ? 'border-[#174D38] bg-[#174D38] text-white shadow-xs'
                                : 'border-neutral-200 bg-white text-[#242424] hover:border-[#36865B] hover:text-[#174D38]'
                        }`}
                    >
                        {cleanLabel}
                    </Link>
                );
            })}
        </nav>
    );
}
