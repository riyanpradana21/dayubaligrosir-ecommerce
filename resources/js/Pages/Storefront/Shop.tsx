import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { ChevronRight, Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { Pagination } from '@/Components/UI/Pagination';
import { ProductCard } from '@/Components/UI/ProductCard';
import { SeoHead } from '@/Components/UI/SeoHead';
import { StorefrontLayout } from '@/Layouts/StorefrontLayout';
import type { CategoryItem, PaginatedData, ProductCardItem } from '@/types';

interface ShopProps {
    products: PaginatedData<ProductCardItem>;
    categories: CategoryItem[];
    activeCategory: CategoryItem | null;
    filters: {
        search: string;
        category: string;
        sort: string;
        availability: string;
        min_price?: string;
        max_price?: string;
    };
}

export default function Shop({ products, categories, activeCategory, filters }: ShopProps) {
    const [search, setSearch] = useState(filters.search);
    const [minPrice, setMinPrice] = useState(filters.min_price || '');
    const [maxPrice, setMaxPrice] = useState(filters.max_price || '');
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

    const updateFilters = (next: Partial<typeof filters>) => {
        const merged = { ...filters, ...next };
        const basePath = activeCategory ? `/category/${activeCategory.slug}` : '/shop';
        router.get(
            basePath,
            {
                ...(merged.search ? { search: merged.search } : {}),
                ...(!activeCategory && merged.category && merged.category !== 'all'
                    ? { category: merged.category }
                    : {}),
                ...(merged.sort && merged.sort !== 'best_selling' ? { sort: merged.sort } : {}),
                ...(merged.availability && merged.availability !== 'all'
                    ? { availability: merged.availability }
                    : {}),
                ...(merged.min_price ? { min_price: merged.min_price } : {}),
                ...(merged.max_price ? { max_price: merged.max_price } : {}),
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const applyPriceFilter = (e: React.FormEvent) => {
        e.preventDefault();
        setMobileFilterOpen(false);
        updateFilters({ min_price: minPrice.trim(), max_price: maxPrice.trim() });
    };

    const pageTitle = activeCategory
        ? activeCategory.meta_title || `${activeCategory.name}`
        : 'Katalog Oleh-Oleh Khas Bali';

    const FilterPanel = () => (
        <div className="space-y-5">
            {/* Search inside filter */}
            <div>
                <p className="text-xs font-semibold text-[#242424]">Kata Kunci</p>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        setMobileFilterOpen(false);
                        updateFilters({ search: search.trim() });
                    }}
                    className="relative mt-2"
                >
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari produk..."
                        className="w-full rounded-lg border border-neutral-200 py-2 pl-3 pr-9 text-xs focus:border-[#174D38] focus:outline-none"
                    />
                    <button
                        type="submit"
                        aria-label="Cari"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-[#174D38]"
                    >
                        <Search className="h-4 w-4" />
                    </button>
                </form>
            </div>

            {/* Category Tree */}
            <div className="border-t border-neutral-100 pt-4">
                <p className="text-xs font-semibold text-[#242424]">Kategori</p>
                <div className="mt-2 space-y-1">
                    <Link
                        href="/shop"
                        onClick={() => setMobileFilterOpen(false)}
                        className={`block rounded-lg px-2.5 py-1.5 text-xs transition ${
                            !activeCategory && (!filters.category || filters.category === 'all')
                                ? 'bg-[#FFF9EF] font-semibold text-[#174D38]'
                                : 'text-neutral-600 hover:bg-neutral-50'
                        }`}
                    >
                        Semua Kategori
                    </Link>
                    {categories.map((cat) => {
                        const isSelected =
                            activeCategory?.slug === cat.slug || filters.category === cat.slug;
                        return (
                            <Link
                                key={cat.id}
                                href={`/category/${cat.slug}`}
                                onClick={() => setMobileFilterOpen(false)}
                                className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                                    isSelected
                                        ? 'bg-[#FFF9EF] font-semibold text-[#174D38]'
                                        : 'text-neutral-600 hover:bg-neutral-50'
                                }`}
                            >
                                <span className="truncate">{cat.name}</span>
                                {typeof cat.products_count === 'number' && (
                                    <span className="text-[11px] text-neutral-400">
                                        {cat.products_count}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </div>
            </div>

            {/* Availability */}
            <div className="border-t border-neutral-100 pt-4">
                <p className="text-xs font-semibold text-[#242424]">Ketersediaan & Promo</p>
                <div className="mt-2 space-y-1.5">
                    {[
                        { key: 'all', label: 'Semua Produk' },
                        { key: 'in_stock', label: 'Stok Tersedia' },
                        { key: 'promo', label: 'Sedang Diskon' },
                    ].map((opt) => (
                        <label
                            key={opt.key}
                            className="flex cursor-pointer items-center gap-2 text-xs text-neutral-700"
                        >
                            <input
                                type="radio"
                                name="availability"
                                checked={(filters.availability || 'all') === opt.key}
                                onChange={() => {
                                    setMobileFilterOpen(false);
                                    updateFilters({ availability: opt.key });
                                }}
                                className="text-[#174D38] focus:ring-[#174D38]"
                            />
                            {opt.label}
                        </label>
                    ))}
                </div>
            </div>

            {/* Price Range */}
            <form onSubmit={applyPriceFilter} className="border-t border-neutral-100 pt-4">
                <p className="text-xs font-semibold text-[#242424]">Rentang Harga (Rp)</p>
                <div className="mt-2 space-y-2">
                    <input
                        type="number"
                        min={0}
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        placeholder="Harga Minimum"
                        className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-xs focus:border-[#174D38] focus:outline-none"
                    />
                    <input
                        type="number"
                        min={0}
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        placeholder="Harga Maksimum"
                        className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-xs focus:border-[#174D38] focus:outline-none"
                    />
                    <button
                        type="submit"
                        className="w-full rounded-lg bg-[#174D38] py-2 text-xs font-semibold text-white hover:bg-[#36865B]"
                    >
                        Terapkan Harga
                    </button>
                </div>
            </form>
        </div>
    );

    return (
        <StorefrontLayout>
            <SeoHead
                title={pageTitle}
                description={activeCategory?.meta_description || activeCategory?.description || undefined}
            />

            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                {/* Breadcrumb (Baiko style) */}
                <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500">
                    <Link href="/" className="hover:text-[#174D38]">Beranda</Link>
                    <ChevronRight className="h-3.5 w-3.5" />
                    <Link href="/shop" className="hover:text-[#174D38]">Katalog</Link>
                    {activeCategory && (
                        <>
                            <ChevronRight className="h-3.5 w-3.5" />
                            <span className="font-semibold text-[#174D38]">{activeCategory.name}</span>
                        </>
                    )}
                </nav>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Left Sticky Filter Card (Desktop) */}
                    <aside className="hidden lg:col-span-3 lg:block">
                        <div className="sticky top-6 rounded-xl border border-neutral-200 bg-white p-5">
                            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                                <h2 className="flex items-center gap-2 text-sm font-semibold text-[#242424]">
                                    <Filter className="h-4 w-4 text-[#174D38]" />
                                    Filter
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch('');
                                        setMinPrice('');
                                        setMaxPrice('');
                                        router.get(activeCategory ? `/category/${activeCategory.slug}` : '/shop');
                                    }}
                                    className="text-xs font-medium text-[#174D38] hover:underline"
                                >
                                    Reset
                                </button>
                            </div>
                            <div className="mt-4">
                                <FilterPanel />
                            </div>
                        </div>
                    </aside>

                    {/* Right Main Catalog */}
                    <div className="lg:col-span-9">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3">
                            <div>
                                <h1 className="text-base font-semibold text-[#242424] sm:text-lg">
                                    {activeCategory ? activeCategory.name : 'Semua Oleh-Oleh Khas Bali'}
                                </h1>
                                <p className="text-xs text-neutral-500">
                                    Menampilkan {products.data.length} dari {products.total} produk
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setMobileFilterOpen(true)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-[#242424] lg:hidden"
                                >
                                    <Filter className="h-3.5 w-3.5 text-[#174D38]" />
                                    Filter
                                </button>

                                <div className="relative">
                                    <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                                    <select
                                        value={filters.sort || 'best_selling'}
                                        onChange={(e) => updateFilters({ sort: e.target.value })}
                                        aria-label="Urutkan"
                                        className="rounded-lg border border-neutral-200 bg-white py-2 pl-8 pr-3 text-xs font-medium text-[#242424] focus:border-[#174D38] focus:outline-none"
                                    >
                                        <option value="best_selling">Terlaris</option>
                                        <option value="newest">Terbaru</option>
                                        <option value="price_asc">Termurah</option>
                                        <option value="price_desc">Termahal</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {products.data.length > 0 ? (
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                                {products.data.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-12 text-center">
                                <p className="text-sm font-semibold text-[#242424]">Produk tidak ditemukan</p>
                                <p className="mt-1 text-xs text-neutral-500">
                                    Coba ubah filter harga atau kata kunci pencarian Anda.
                                </p>
                            </div>
                        )}

                        <Pagination links={products.links} />
                    </div>
                </div>
            </div>

            {/* Mobile Filter Drawer */}
            {mobileFilterOpen && (
                <div className="fixed inset-0 z-[70] flex lg:hidden">
                    <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFilterOpen(false)} />
                    <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                            <span className="text-sm font-semibold text-[#174D38]">Filter Produk</span>
                            <button type="button" onClick={() => setMobileFilterOpen(false)} className="rounded-lg p-1 text-neutral-500">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="mt-4">
                            <FilterPanel />
                        </div>
                    </div>
                </div>
            )}
        </StorefrontLayout>
    );
}
