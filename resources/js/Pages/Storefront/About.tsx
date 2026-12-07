import { Link, usePage } from '@inertiajs/react';
import { Award, HeartHandshake, PackageCheck, Sparkles } from 'lucide-react';
import { SeoHead } from '@/Components/UI/SeoHead';
import { StorefrontLayout } from '@/Layouts/StorefrontLayout';
import type { SharedPageProps } from '@/types';

export default function About() {
    const { store } = usePage<SharedPageProps>().props;

    return (
        <StorefrontLayout>
            <SeoHead title={`Tentang ${store.name}`} />

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="rounded-3xl border border-neutral-200/80 bg-[#F5F2EB] p-8 text-[#1D2320] sm:p-12">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-medium text-[#1E4D3B] ring-1 ring-neutral-200/80">
                        <Sparkles className="h-3.5 w-3.5 text-[#C89B54]" />
                        Tentang Kami
                    </span>
                    <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{store.name}</h1>
                    <p className="mt-4 max-w-3xl text-sm leading-relaxed text-neutral-600 sm:text-base">
                        {store.description}
                    </p>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
                    {[
                        {
                            icon: Award,
                            title: 'Kualitas Terkurasi',
                            desc: 'Setiap busana pantai, kamen tradisional, dan kerajinan tangan dipilih langsung dari pengrajin terpercaya di Bali.',
                        },
                        {
                            icon: PackageCheck,
                            title: 'Standar Pengemasan Grosir',
                            desc: 'Pengemasan aman dan rapi untuk pesanan eceran maupun partai kodian ke seluruh kota di Indonesia.',
                        },
                        {
                            icon: HeartHandshake,
                            title: 'Layanan Personal',
                            desc: 'Tim kami siap membantu konfirmasi pesanan, pilihan motif, dan konsultasi reseller melalui WhatsApp resmi toko.',
                        },
                    ].map((card) => {
                        const Icon = card.icon;
                        return (
                            <div key={card.title} className="rounded-2xl border border-[#174D38]/10 bg-white p-6 shadow-2xs">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF9EF] text-[#174D38]">
                                    <Icon className="h-5 w-5 text-[#D6A84B]" />
                                </div>
                                <h2 className="mt-4 text-base font-semibold text-[#174D38]">{card.title}</h2>
                                <p className="mt-2 text-xs leading-relaxed text-neutral-600 sm:text-sm">{card.desc}</p>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-10 rounded-3xl border border-[#174D38]/10 bg-white p-6 text-center sm:p-8">
                    <h2 className="text-xl font-semibold text-[#174D38] sm:text-2xl">
                        Siap Membawa Pulang Oleh-Oleh Khas Bali?
                    </h2>
                    <Link
                        href="/shop"
                        className="mt-5 inline-flex rounded-full bg-[#174D38] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#36865B]"
                    >
                        Jelajahi Katalog Sekarang
                    </Link>
                </div>
            </div>
        </StorefrontLayout>
    );
}
