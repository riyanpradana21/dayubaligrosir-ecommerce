import { useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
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
    seeAllHref,
    products,
}: {
    title: string;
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
        <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
            <div className="mb-5 flex items-end justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-[#242424] sm:text-2xl">{title}</h2>
                <Link href={seeAllHref} className="shrink-0 text-xs font-semibold text-[#174D38] hover:underline sm:text-sm">
                    Lihat Semua
                </Link>
            </div>

            <div className="relative">
                {/* Scroll Buttons (Desktop) */}
                <button
                    type="button"
                    onClick={() => scrollByAmount(-1)}
                    aria-label="Geser kiri"
                    className="absolute -left-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#242424] shadow-md transition hover:border-[#174D38] hover:text-[#174D38] lg:flex"
                >
                    <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() => scrollByAmount(1)}
                    aria-label="Geser kanan"
                    className="absolute -right-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#242424] shadow-md transition hover:border-[#174D38] hover:text-[#174D38] lg:flex"
                >
                    <ChevronRight className="h-4 w-4" />
                </button>

                <div
                    ref={scrollerRef}
                    className="flex gap-3 overflow-x-auto pb-2 no-scrollbar sm:gap-4"
                >
                    {products.map((product) => (
                        <div key={product.id} className="w-[156px] shrink-0 sm:w-[190px]">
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

    const activeSlide = heroBanners[slideIdx] ?? heroBanners[0] ?? null;

    return (
        <StorefrontLayout>
            <SeoHead />

            {/* 1. Hero Promo Carousel (Baiko pattern) */}
            {activeSlide && (
                <section className="border-b border-neutral-100 bg-neutral-50/70 py-3 sm:py-5">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="relative overflow-hidden rounded-xl border border-neutral-200 bg-[#174D38] sm:rounded-2xl">
                            <div className="grid grid-cols-1 items-center md:grid-cols-12">
                                <div className="z-10 p-6 text-white sm:p-8 md:col-span-7 lg:p-10">
                                    {activeSlide.badge_text && (
                                        <span className="inline-flex items-center rounded-full bg-[#D6A84B] px-3 py-1 text-[10px] font-bold tracking-[0.12em] text-[#242424]">
                                            {activeSlide.badge_text}
                                        </span>
                                    )}
                                    <h1 className="font-display mt-4 text-2xl font-semibold leading-tight sm:text-3xl lg:text-4xl">
                                        {activeSlide.title}
                                    </h1>
                                    {activeSlide.subtitle && (
                                        <p className="mt-2 max-w-xl text-xs leading-relaxed text-white/85 sm:text-sm">
                                            {activeSlide.subtitle}
                                        </p>
                                    )}
                                    <div className="mt-5 flex flex-wrap items-center gap-3">
                                        <Link
                                            href={activeSlide.cta_url || '/shop'}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#174D38] transition hover:bg-[#FFF9EF] sm:text-sm"
                                        >
                                            {activeSlide.cta_text || 'Belanja Sekarang'}
                                            <ChevronRight className="h-4 w-4" />
                                        </Link>
                                    </div>
                                </div>

                                <div className="relative h-48 sm:h-60 md:col-span-5 md:h-72 lg:h-80">
                                    <SafeImage
                                        src={activeSlide.image}
                                        alt={activeSlide.title}
                                        className="h-full w-full object-cover"
                                    />
                                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#174D38]/70 via-transparent to-transparent md:bg-gradient-to-r md:from-[#174D38] md:via-transparent" />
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
                                        className="absolute left-3 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#174D38] shadow sm:flex"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setSlideIdx((i) => (i + 1) % heroBanners.length)}
                                        aria-label="Banner berikutnya"
                                        className="absolute right-3 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#174D38] shadow sm:flex"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </button>

                                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 backdrop-blur-xs">
                                        {heroBanners.map((b, idx) => (
                                            <button
                                                key={b.id}
                                                type="button"
                                                onClick={() => setSlideIdx(idx)}
                                                aria-label={`Slide ${idx + 1}`}
                                                className={`h-1.5 rounded-full transition-all ${
                                                    idx === slideIdx ? 'w-4 bg-white' : 'w-1.5 bg-white/50'
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </section>
            )}

            <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
                <div className="mb-5 flex items-end justify-between gap-4">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A6A39]">Pilih yang kamu cari</p>
                        <h2 className="font-display mt-1 text-xl font-semibold text-[#242424] sm:text-2xl">
                            Oleh-oleh khas Bali
                        </h2>
                    </div>
                    <Link href="/shop" className="shrink-0 text-xs font-semibold text-[#174D38] hover:underline sm:text-sm">
                        Semua kategori
                    </Link>
                </div>

                <div className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[168px] sm:grid-cols-3 sm:gap-4 lg:auto-rows-[176px]">
                    {bentoCategories.map((cat, index) => {
                        const isPrimary = index === 0;
                        return (
                            <Link
                                key={cat.id}
                                href={`/category/${cat.slug}`}
                                className={`group relative isolate overflow-hidden rounded-lg bg-[#E8E2D6] transition ${
                                    isPrimary
                                        ? 'min-h-[150px] sm:col-span-2 sm:row-span-2 sm:min-h-0'
                                        : 'min-h-[150px] sm:min-h-0'
                                }`}
                            >
                                <SafeImage
                                    src={cat.image}
                                    alt={cat.name}
                                    className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                                />
                                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#172D24]/90 via-[#172D24]/25 to-transparent" />

                                <div className="flex h-full flex-col justify-between p-4 sm:p-5">
                                    <div className="flex justify-end">
                                        {typeof cat.products_count === 'number' && (
                                            <span className="bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-[#242424]">
                                                {cat.products_count} pilihan
                                            </span>
                                        )}
                                    </div>

                                    <div>
                                        <h3
                                            className={`font-display font-semibold text-white ${
                                                isPrimary ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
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
                                        <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-white">
                                            Lihat koleksi <ChevronRight className="h-3.5 w-3.5" />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>

            <ProductCarouselSection
                title="Busana santai Bali"
                seeAllHref="/category/baju-kaos-bali"
                products={apparelProducts}
            />

            <ProductCarouselSection
                title="Kain, aksesori & kerajinan"
                seeAllHref="/category/kamen-kain-bali"
                products={craftProducts}
            />

            {/* Optional Promo Banner Strip */}
            {promoBanner && (
                <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
                    <Link
                        href={promoBanner.cta_url || '/shop'}
                        className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-neutral-200 bg-[#FFF9EF] sm:flex-row sm:items-center"
                    >
                        <div className="p-5 sm:p-7">
                            <span className="inline-block rounded-md bg-[#174D38] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                                {promoBanner.badge_text || 'KOLEKSI BALI'}
                            </span>
                            <h3 className="mt-2 text-base font-bold text-[#174D38] sm:text-lg">
                                {promoBanner.title}
                            </h3>
                            <p className="mt-1 max-w-xl text-xs text-neutral-600 sm:text-sm">
                                {promoBanner.subtitle}
                            </p>
                        </div>
                        <div className="h-36 w-full shrink-0 overflow-hidden sm:h-40 sm:w-72">
                            <SafeImage
                                src={promoBanner.image}
                                alt={promoBanner.title}
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                        </div>
                    </Link>
                </section>
            )}

            <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
                <div className="border-b border-neutral-200 pb-4">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A6A39]">Temukan favoritmu</p>
                            <h2 className="font-display mt-1 text-xl font-semibold text-[#242424] sm:text-2xl">
                                Pilihan untuk dibawa pulang
                            </h2>
                        </div>
                        <Link href="/shop" className="text-xs font-semibold text-[#174D38] hover:underline sm:text-sm">
                            Lihat katalog
                        </Link>
                    </div>
                    <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar">
                        {allCategories.map((cat) => (
                            <Link
                                key={cat.id}
                                href={`/category/${cat.slug}`}
                                className="shrink-0 border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700 transition hover:border-[#174D38] hover:text-[#174D38]"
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

                <div className="mt-8 text-center">
                    <Link
                        href="/shop"
                        className="inline-flex items-center gap-2 border border-[#174D38] px-6 py-3 text-xs font-semibold text-[#174D38] transition hover:bg-[#174D38] hover:text-white sm:text-sm"
                    >
                        Lihat semua produk <ChevronRight className="h-4 w-4" />
                    </Link>
                </div>
            </section>
        </StorefrontLayout>
    );
}
