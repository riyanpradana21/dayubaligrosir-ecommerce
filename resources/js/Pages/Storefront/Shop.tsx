import React, { useEffect, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { ChevronRight, Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { Pagination } from '@/Components/UI/Pagination';
import { ProductCard } from '@/Components/UI/ProductCard';
import { SeoHead } from '@/Components/UI/SeoHead';
import { StorefrontLayout } from '@/Layouts/StorefrontLayout';
import type { CategoryItem, PaginatedData, ProductCardItem } from '@/types';

interface ShopFilters {
    search: string;
    category: string;
    sort: string;
    availability: string;
    min_price?: string;
    max_price?: string;
}

interface ShopProps {
    products: PaginatedData<ProductCardItem>;
    categories: CategoryItem[];
    activeCategory: CategoryItem | null;
    filters: ShopFilters;
}

interface FilterPanelProps {
    search: string;
    setSearch: (val: string) => void;
    minPrice: string;
    setMinPrice: (val: string) => void;
    maxPrice: string;
    setMaxPrice: (val: string) => void;
    categories: CategoryItem[];
    activeCategory: CategoryItem | null;
    filters: ShopFilters;
    onUpdateFilters: (next: Partial<ShopFilters>) => void;
    onCloseMobile?: () => void;
}

function ShopFilterPanel({
    search,
    setSearch,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    categories,
    activeCategory,
    filters,
    onUpdateFilters,
    onCloseMobile,
}: FilterPanelProps) {
    const applyPriceFilter = (e: React.FormEvent) => {
        e.preventDefault();
        onCloseMobile?.();
        onUpdateFilters({ min_price: minPrice.trim(), max_price: maxPrice.trim() });
    };

    return (
        <div className="space-y-5">
            <div>
                <p className="text-xs font-semibold text-[#242424]">Kata Kunci</p>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        onCloseMobile?.();
                        onUpdateFilters({ search: search.trim() });
                    }}
                    className="relative mt-2"
                >
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari produk atau SKU..."
                        className="w-full rounded-xl border border-neutral-200 py-2 pl-3 pr-9 text-xs focus:border-[#174D38] focus:outline-none"
                    />
                    <button
                        type="submit"
                        aria-label="Cari"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-[#174D38]"
                    >
                        <Search className="h-4 w-4" />
                    </button>
                </form>
            </div>

            <div className="border-t border-neutral-100 pt-4">
                <p className="text-xs font-semibold text-[#242424]">Kategori</p>
                <div className="mt-2 space-y-1">
                    <Link
                        href="/shop"
                        onClick={() => onCloseMobile?.()}
                        className={`block rounded-xl px-3 py-2 text-xs transition ${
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
                                onClick={() => onCloseMobile?.()}
                                className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs transition ${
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

            <div className="border-t border-neutral-100 pt-4">
                <p className="text-xs font-semibold text-[#242424]">Ketersediaan & Promo</p>
                <div className="mt-2 space-y-2">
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
                                    onCloseMobile?.();
                                    onUpdateFilters({ availability: opt.key });
                                }}
                                className="text-[#174D38] focus:ring-[#174D38]"
                            />
                            {opt.label}
                        </label>
                    ))}
                </div>
            </div>

            <form onSubmit={applyPriceFilter} className="border-t border-neutral-100 pt-4">
                <p className="text-xs font-semibold text-[#242424]">Rentang Harga (Rp)</p>
                <div className="mt-2 space-y-2">
                    <input
                        type="number"
                        min={0}
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        placeholder="Harga Minimum"
                        className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs focus:border-[#174D38] focus:outline-none"
                    />
                    <input
                        type="number"
                        min={0}
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        placeholder="Harga Maksimum"
                        className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs focus:border-[#174D38] focus:outline-none"
                    />
                    <button
                        type="submit"
                        className="w-full rounded-full bg-[#174D38] py-2.5 text-xs font-semibold text-white transition hover:bg-[#36865B]"
                    >
                        Terapkan Harga
                    </button>
                </div>
            </form>
        </div>
    );
}

export default function Shop({ products, categories, activeCategory, filters }: ShopProps) {
    const [search, setSearch] = useState(filters.search);
    const [minPrice, setMinPrice] = useState(filters.min_price || '');
    const [maxPrice, setMaxPrice] = useState(filters.max_price || '');
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

    useEffect(() => {
        setSearch(filters.search || '');
        setMinPrice(filters.min_price || '');
        setMaxPrice(filters.max_price || '');
    }, [filters.search, filters.min_price, filters.max_price]);

    const updateFilters = (next: Partial<ShopFilters>) => {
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

    const resetAllFilters = () => {
        setSearch('');
        setMinPrice('');
        setMaxPrice('');
        router.get(activeCategory ? `/category/${activeCategory.slug}` : '/shop');
    };

    const hasActiveChips = Boolean(
        filters.search ||
            (filters.availability && filters.availability !== 'all') ||
            filters.min_price ||
            filters.max_price
    );

    const pageTitle = activeCategory
        ? activeCategory.meta_title || activeCategory.name
        : 'Katalog Oleh-Oleh Khas Bali';

    return (
        <StorefrontLayout>
            <SeoHead
                title={pageTitle}
                description={activeCategory?.meta_description || activeCategory?.description || undefined}
            />

            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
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
                    <aside className="hidden lg:col-span-3 lg:block">
                        <div className="sticky top-28 rounded-2xl border border-neutral-200/80 bg-white p-5">
                            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                                <h2 className="flex items-center gap-2 text-sm font-semibold text-[#242424]">
                                    <Filter className="h-4 w-4 text-[#174D38]" />
                                    Filter
                                </h2>
                                <button
                                    type="button"
                                    onClick={resetAllFilters}
                                    className="text-xs font-medium text-[#174D38] hover:underline"
                                >
                                    Reset
                                </button>
                            </div>
                            <div className="mt-4">
                                <ShopFilterPanel
                                    search={search}
                                    setSearch={setSearch}
                                    minPrice={minPrice}
                                    setMinPrice={setMinPrice}
                                    maxPrice={maxPrice}
                                    setMaxPrice={setMaxPrice}
                                    categories={categories}
                                    activeCategory={activeCategory}
                                    filters={filters}
                                    onUpdateFilters={updateFilters}
                                />
                            </div>
                        </div>
                    </aside>

                    <div className="lg:col-span-9">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3.5">
                            <div>
                                <h1 className="text-lg font-semibold text-[#242424] sm:text-xl">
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
                                    className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#242424] lg:hidden"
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
                                        className="rounded-full border border-neutral-200 bg-white py-2 pl-8 pr-4 text-xs font-medium text-[#242424] focus:border-[#174D38] focus:outline-none"
                                    >
                                        <option value="best_selling">Terlaris</option>
                                        <option value="newest">Terbaru</option>
                                        <option value="price_asc">Termurah</option>
                                        <option value="price_desc">Termahal</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {hasActiveChips && (
                            <div className="mb-4 flex flex-wrap items-center gap-2">
                                {filters.search && (
                                    <button
                                        type="button"
                                        onClick={() => updateFilters({ search: '' })}
                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF9EF] px-3 py-1 text-xs font-medium text-[#174D38] ring-1 ring-[#174D38]/15"
                                    >
                                        Cari: &ldquo;{filters.search}&rdquo;
                                        <X className="h-3 w-3" />
                                    </button>
                                )}
                                {filters.availability && filters.availability !== 'all' && (
                                    <button
                                        type="button"
                                        onClick={() => updateFilters({ availability: 'all' })}
                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF9EF] px-3 py-1 text-xs font-medium text-[#174D38] ring-1 ring-[#174D38]/15"
                                    >
                                        {filters.availability === 'in_stock' ? 'Stok Tersedia' : 'Sedang Diskon'}
                                        <X className="h-3 w-3" />
                                    </button>
                                )}
                                {(filters.min_price || filters.max_price) && (
                                    <button
                                        type="button"
                                        onClick={() => updateFilters({ min_price: '', max_price: '' })}
                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF9EF] px-3 py-1 text-xs font-medium text-[#174D38] ring-1 ring-[#174D38]/15"
                                    >
                                        Harga: {filters.min_price || '0'} – {filters.max_price || '∞'}
                                        <X className="h-3 w-3" />
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={resetAllFilters}
                                    className="text-xs font-medium text-neutral-500 hover:text-[#174D38] hover:underline"
                                >
                                    Hapus semua
                                </button>
                            </div>
                        )}

                        {products.data.length > 0 ? (
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                                {products.data.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed border-neutral-200 bg-white p-12 text-center">
                                <p className="text-sm font-semibold text-[#242424]">Produk tidak ditemukan</p>
                                <p className="mt-1 text-xs text-neutral-500">
                                    Coba ubah filter harga atau kata kunci pencarian Anda.
                                </p>
                                <button
                                    type="button"
                                    onClick={resetAllFilters}
                                    className="mt-4 rounded-full bg-[#174D38] px-5 py-2 text-xs font-semibold text-white hover:bg-[#36865B]"
                                >
                                    Reset Filter
                                </button>
                            </div>
                        )}

                        <Pagination links={products.links} />
                    </div>
                </div>
            </div>

            {mobileFilterOpen && (
                <div className="fixed inset-0 z-[70] flex lg:hidden">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobileFilterOpen(false)} />
                    <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                            <span className="text-sm font-semibold text-[#174D38]">Filter Produk</span>
                            <button
                                type="button"
                                onClick={() => setMobileFilterOpen(false)}
                                className="rounded-lg p-1 text-neutral-500"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="mt-4">
                            <ShopFilterPanel
                                search={search}
                                setSearch={setSearch}
                                minPrice={minPrice}
                                setMinPrice={setMinPrice}
                                maxPrice={maxPrice}
                                setMaxPrice={setMaxPrice}
                                categories={categories}
                                activeCategory={activeCategory}
                                filters={filters}
                                onUpdateFilters={updateFilters}
                                onCloseMobile={() => setMobileFilterOpen(false)}
                            />
                        </div>
                    </div>
                </div>
            )}
        </StorefrontLayout>
    );
}
