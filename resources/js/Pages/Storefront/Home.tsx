import { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { Check, ChevronLeft, ChevronRight, MessageCircle, PackageCheck, Sparkles, ShieldCheck } from 'lucide-react';
import { ProductCard } from '@/Components/UI/ProductCard';
import { SafeImage } from '@/Components/UI/SafeImage';
import { SeoHead } from '@/Components/UI/SeoHead';
import { StorefrontLayout } from '@/Layouts/StorefrontLayout';
import type { BannerItem, CategoryItem, ProductCardItem } from '@/types';

interface HomeProps {
    heroBanners: BannerItem[];
    promoBanner: BannerItem | null;
    bentoCategories: CategoryItem[];
    allCategories: CategoryItem[];
    apparelProducts: ProductCardItem[];
    craftProducts: ProductCardItem[];
    discoveryProducts: ProductCardItem[];
}

function ProductCarouselSection({
    title,
    subtitle,
    seeAllHref,
    products,
}: {
    title: string;
    subtitle?: string;
    seeAllHref: string;
    products: ProductCardItem[];
}) {
    const scrollerRef = useRef<HTMLDivElement>(null);

    const scrollByAmount = (dir: -1 | 1) => {
        if (!scrollerRef.current) return;
        scrollerRef.current.scrollBy({ left: dir * 420, behavior: 'smooth' });
    };

    if (products.length === 0) return null;

    return (
        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
            <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                    {subtitle && (
                        <p className="text-xs font-medium text-[#2D6A52]">{subtitle}</p>
                    )}
                    <h2 className="mt-0.5 text-xl font-semibold text-[#1D2320] sm:text-2xl">{title}</h2>
                </div>
                <Link
                    href={seeAllHref}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#1E4D3B] transition hover:text-[#2D6A52] sm:text-sm"
                >
                    Lihat Semua
                    <ChevronRight className="h-3.5 w-3.5" />
                </Link>
            </div>

            <div className="relative">
                <button
                    type="button"
                    onClick={() => scrollByAmount(-1)}
                    aria-label="Geser kiri"
                    className="absolute -left-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#1D2320] shadow-md transition hover:border-[#1E4D3B] hover:text-[#1E4D3B] lg:flex"
                >
                    <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() => scrollByAmount(1)}
                    aria-label="Geser kanan"
                    className="absolute -right-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#1D2320] shadow-md transition hover:border-[#1E4D3B] hover:text-[#1E4D3B] lg:flex"
                >
                    <ChevronRight className="h-4 w-4" />
                </button>

                <div
                    ref={scrollerRef}
                    className="flex gap-3 overflow-x-auto pb-2 no-scrollbar sm:gap-4"
                >
                    {products.map((product) => (
                        <div key={product.id} className="w-[164px] shrink-0 sm:w-[198px]">
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default function Home({
    heroBanners,
    promoBanner,
    bentoCategories,
    allCategories,
    apparelProducts,
    craftProducts,
    discoveryProducts,
}: HomeProps) {
    const [slideIdx, setSlideIdx] = useState(0);
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        if (heroBanners.length <= 1 || paused) return;
        const timer = window.setInterval(() => {
            setSlideIdx((prev) => (prev + 1) % heroBanners.length);
        }, 6000);
        return () => window.clearInterval(timer);
    }, [heroBanners.length, paused]);

    const activeSlide = heroBanners[slideIdx] ?? heroBanners[0] ?? null;

    return (
        <StorefrontLayout>
            <SeoHead />

            {/* 1. Light & Warm Editorial Hero */}
            {activeSlide && (
                <section
                    className="bg-white pt-4 pb-2 sm:pt-6"
                    onMouseEnter={() => setPaused(true)}
                    onMouseLeave={() => setPaused(false)}
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="relative overflow-hidden rounded-3xl border border-neutral-200/70 bg-[#F5F2EB]">
                            <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12 md:gap-0">
                                <div className="z-10 p-6 sm:p-9 md:col-span-7 lg:p-12">
                                    {activeSlide.badge_text && (
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-[11px] font-medium text-[#1E4D3B] shadow-2xs ring-1 ring-neutral-200/80">
                                            <span className="h-1.5 w-1.5 rounded-full bg-[#C89B54]" />
                                            {activeSlide.badge_text}
                                        </span>
                                    )}
                                    <h1 className="mt-4 text-2xl font-semibold leading-snug text-[#1D2320] sm:text-3xl lg:text-[40px] lg:leading-[1.18]">
                                        {activeSlide.title}
                                    </h1>
                                    {activeSlide.subtitle && (
                                        <p className="mt-3 max-w-xl text-xs leading-relaxed text-neutral-600 sm:text-sm">
                                            {activeSlide.subtitle}
                                        </p>
                                    )}
                                    <div className="mt-6 flex flex-wrap items-center gap-3">
                                        <Link
                                            href={activeSlide.cta_url || '/shop'}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-[#1E4D3B] px-6 py-2.5 text-xs font-medium text-white shadow-sm transition hover:bg-[#2D6A52] sm:text-sm"
                                        >
                                            {activeSlide.cta_text || 'Belanja Sekarang'}
                                            <ChevronRight className="h-4 w-4" />
                                        </Link>
                                        <Link
                                            href="/contact"
                                            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white/80 px-5 py-2.5 text-xs font-medium text-[#1D2320] transition hover:border-[#1E4D3B] hover:text-[#1E4D3B] sm:text-sm"
                                        >
                                            Tanya Harga Grosir
                                        </Link>
                                    </div>
                                </div>

                                <div className="relative h-56 px-4 pb-4 sm:h-64 md:col-span-5 md:h-[340px] md:p-4 lg:h-[370px]">
                                    <div className="h-full w-full overflow-hidden rounded-2xl shadow-sm">
                                        <SafeImage
                                            src={activeSlide.image}
                                            alt={activeSlide.title}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                </div>
                            </div>

                            {heroBanners.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSlideIdx((i) => (i - 1 + heroBanners.length) % heroBanners.length)
                                        }
                                        aria-label="Banner sebelumnya"
                                        className="absolute left-3 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white/90 text-[#1D2320] shadow-xs transition hover:bg-white sm:flex"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setSlideIdx((i) => (i + 1) % heroBanners.length)}
                                        aria-label="Banner berikutnya"
                                        className="absolute right-3 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white/90 text-[#1D2320] shadow-xs transition hover:bg-white sm:flex"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </button>

                                    <div className="absolute bottom-6 right-7 flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1.5 shadow-xs backdrop-blur-xs">
                                        {heroBanners.map((b, idx) => (
                                            <button
                                                key={b.id}
                                                type="button"
                                                onClick={() => setSlideIdx(idx)}
                                                aria-label={`Slide ${idx + 1}`}
                                                className={`h-1.5 rounded-full transition-all ${
                                                    idx === slideIdx ? 'w-5 bg-[#1E4D3B]' : 'w-1.5 bg-neutral-300 hover:bg-neutral-400'
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Clean Borderless Value Strip */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-neutral-100 px-2 pb-4 text-xs text-neutral-600">
                            <span className="inline-flex items-center gap-2">
                                <Sparkles className="h-3.5 w-3.5 text-[#C89B54]" />
                                Langsung dari pengrajin lokal Bali
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <Check className="h-3.5 w-3.5 text-[#2D6A52]" />
                                Melayani eceran &amp; paket grosir kodian
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <PackageCheck className="h-3.5 w-3.5 text-[#2D6A52]" />
                                Pengemasan aman ke seluruh Indonesia
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <MessageCircle className="h-3.5 w-3.5 text-[#2D6A52]" />
                                Konsultasi cepat via WhatsApp
                            </span>
                        </div>
                    </div>
                </section>
            )}

            {/* 2. Bento Categories */}
            <section className="mx-auto max-w-7xl px-4 pt-9 sm:px-6 lg:px-8">
                <div className="mb-5 flex items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-medium text-[#2D6A52]">Jelajahi Kategori</p>
                        <h2 className="mt-0.5 text-xl font-semibold text-[#1D2320] sm:text-2xl">
                            Koleksi Oleh-Oleh Khas Bali
                        </h2>
                    </div>
                    <Link
                        href="/shop"
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#1E4D3B] transition hover:text-[#2D6A52] sm:text-sm"
                    >
                        Semua kategori
                        <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                </div>

                <div className="grid auto-rows-[154px] grid-cols-2 gap-3 sm:auto-rows-[170px] sm:grid-cols-3 sm:gap-4 lg:auto-rows-[182px]">
                    {bentoCategories.map((cat, index) => {
                        const isPrimary = index === 0;
                        return (
                            <Link
                                key={cat.id}
                                href={`/category/${cat.slug}`}
                                className={`group relative isolate overflow-hidden rounded-2xl bg-[#EBE7DF] transition ${
                                    isPrimary
                                        ? 'min-h-[154px] sm:col-span-2 sm:row-span-2 sm:min-h-0'
                                        : 'min-h-[154px] sm:min-h-0'
                                }`}
                            >
                                <SafeImage
                                    src={cat.image}
                                    alt={cat.name}
                                    className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                                <div className="flex h-full flex-col justify-between p-4 sm:p-5">
                                    <div className="flex justify-end">
                                        {typeof cat.products_count === 'number' && (
                                            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-medium text-[#1D2320] backdrop-blur-xs">
                                                {cat.products_count} produk
                                            </span>
                                        )}
                                    </div>

                                    <div>
                                        <h3
                                            className={`font-semibold text-white ${
                                                isPrimary ? 'text-xl sm:text-2xl' : 'text-sm sm:text-base'
                                            }`}
                                        >
                                            {cat.name}
                                        </h3>
                                        {cat.description && (
                                            <p
                                                className={`mt-1 line-clamp-2 text-white/85 ${
                                                    isPrimary ? 'text-xs sm:text-sm' : 'hidden text-xs sm:block'
                                                }`}
                                            >
                                                {cat.description}
                                            </p>
                                        )}
                                        <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-white/95">
                                            Lihat koleksi <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* 3. Apparel Carousel */}
            <ProductCarouselSection
                subtitle="Rayon Adem & Nyaman"
                title="Busana Pantai & Harian"
                seeAllHref="/category/baju-kaos-bali"
                products={apparelProducts}
            />

            {/* 4. Craft Carousel */}
            <ProductCarouselSection
                subtitle="Karya Pengrajin Lokal"
                title="Kamen, Kipas & Kerajinan"
                seeAllHref="/category/kamen-kain-bali"
                products={craftProducts}
            />

            {/* 5. Promo Banner Strip */}
            {promoBanner && (
                <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
                    <Link
                        href={promoBanner.cta_url || '/shop'}
                        className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-neutral-200/80 bg-[#F5F2EB] transition hover:border-[#1E4D3B]/30 sm:flex-row sm:items-center"
                    >
                        <div className="p-6 sm:p-8">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[10px] font-medium text-[#1E4D3B] ring-1 ring-neutral-200/80">
                                <ShieldCheck className="h-3 w-3 text-[#C89B54]" />
                                {promoBanner.badge_text || 'Koleksi Pilihan'}
                            </span>
                            <h3 className="mt-3 text-lg font-semibold text-[#1D2320] sm:text-xl">
                                {promoBanner.title}
                            </h3>
                            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-neutral-600 sm:text-sm">
                                {promoBanner.subtitle}
                            </p>
                            <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[#1E4D3B] group-hover:underline">
                                {promoBanner.cta_text || 'Jelajahi Sekarang'}
                                <ChevronRight className="h-3.5 w-3.5" />
                            </span>
                        </div>
                        <div className="h-44 w-full shrink-0 overflow-hidden sm:h-48 sm:w-80">
                            <SafeImage
                                src={promoBanner.image}
                                alt={promoBanner.title}
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                        </div>
                    </Link>
                </section>
            )}

            {/* 6. Discovery Grid */}
            <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
                <div className="border-b border-neutral-200/70 pb-4">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="text-xs font-medium text-[#2D6A52]">Kurasi Toko</p>
                            <h2 className="mt-0.5 text-xl font-semibold text-[#1D2320] sm:text-2xl">
                                Temukan Koleksi Lainnya
                            </h2>
                        </div>
                        <Link
                            href="/shop"
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#1E4D3B] hover:text-[#2D6A52] sm:text-sm"
                        >
                            Lihat semua
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                    <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                        {allCategories.map((cat) => (
                            <Link
                                key={cat.id}
                                href={`/category/${cat.slug}`}
                                className="shrink-0 rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-[#1E4D3B] hover:bg-[#F6F4EF] hover:text-[#1E4D3B]"
                            >
                                {cat.name}
                            </Link>
                        ))}
                    </div>
                </div>

                {discoveryProducts.length > 0 ? (
                    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
                        {discoveryProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                ) : (
                    <p className="mt-5 py-12 text-center text-sm text-neutral-500">
                        Koleksi sedang disiapkan. Silakan jelajahi kategori untuk melihat pilihan lainnya.
                    </p>
                )}

                <div className="mt-9 text-center">
                    <Link
                        href="/shop"
                        className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-7 py-3 text-xs font-medium text-[#1D2320] transition hover:border-[#1E4D3B] hover:bg-[#1E4D3B] hover:text-white sm:text-sm"
                    >
                        Jelajahi Semua Produk <ChevronRight className="h-4 w-4" />
                    </Link>
                </div>
            </section>
        </StorefrontLayout>
    );
}
