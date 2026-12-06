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
                <div className="rounded-3xl bg-[#174D38] p-8 text-white sm:p-12">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#D6A84B]/20 px-3 py-1 text-xs font-bold text-[#D6A84B]">
                        <Sparkles className="h-3.5 w-3.5" />
                        TENTANG KAMI
                    </span>
                    <h1 className="mt-4 font-serif text-3xl font-bold sm:text-4xl">{store.name}</h1>
                    <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#FFF9EF]/85 sm:text-base">
                        {store.description}
                    </p>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
                    {[
                        {
                            icon: Award,
                            title: 'Kualitas Terkurasi',
                            desc: 'Setiap camilan, kopi, dan kerajinan dipilih langsung dari UMKM terpercaya di Bali.',
                        },
                        {
                            icon: PackageCheck,
                            title: 'Standar Pengemasan Grosir',
                            desc: 'Pengemasan aman dan rapi untuk pesanan eceran maupun partai besar luar kota.',
                        },
                        {
                            icon: HeartHandshake,
                            title: 'Layanan Personal',
                            desc: 'Tim kami siap membantu konfirmasi pesanan dan pertanyaan pelanggan melalui WhatsApp resmi toko.',
                        },
                    ].map((card) => {
                        const Icon = card.icon;
                        return (
                            <div key={card.title} className="rounded-3xl border border-[#174D38]/10 bg-white p-6 shadow-2xs">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF9EF] text-[#174D38]">
                                    <Icon className="h-5 w-5 text-[#D6A84B]" />
                                </div>
                                <h2 className="mt-4 text-lg font-bold text-[#174D38]">{card.title}</h2>
                                <p className="mt-2 text-sm leading-relaxed text-neutral-600">{card.desc}</p>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-10 rounded-3xl border border-[#174D38]/10 bg-white p-6 text-center sm:p-8">
                    <h2 className="font-serif text-2xl font-bold text-[#174D38]">Siap Membawa Pulang Oleh-Oleh Khas Bali?</h2>
                    <Link
                        href="/shop"
                        className="mt-5 inline-flex rounded-full bg-[#174D38] px-7 py-3 text-sm font-bold text-white hover:bg-[#36865B]"
                    >
                        Jelajahi Katalog Sekarang
                    </Link>
                </div>
            </div>
        </StorefrontLayout>
    );
}
