import React, { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ChevronDown,
    ChevronRight,
    Download,
    Home as HomeIcon,
    LayoutGrid,
    LogOut,
    Mail,
    MapPin,
    Menu,
    MessageCircle,
    Package,
    Phone,
    Search,
    ShoppingBag,
    Store,
    User,
    X,
} from 'lucide-react';
import { BrandLogo } from '@/Components/UI/BrandLogo';
import { PwaFloatingBanner, usePwaInstall } from '@/Components/UI/PwaInstallBanner';
import { FlashWatcher } from '@/Components/UI/ToastProvider';
import type { SharedPageProps } from '@/types';

const SEARCH_HINTS = [
    'kaos barong bali',
    'daster pantai rayon',
    'celana aladin bali',
    'kamen bali bordir',
    'kipas kayu cendana',
    'tas rotan ubud',
];

export function StorefrontLayout({
    children,
    hideMobileBottomNav = false,
}: {
    children: React.ReactNode;
    hideMobileBottomNav?: boolean;
}) {
    const { auth, store, navCategories, cartSummary } = usePage<SharedPageProps>().props;
    const { url } = usePage();
    const { canInstall, isIosPromptAvailable, promptInstall } = usePwaInstall();

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [megaOpen, setMegaOpen] = useState(false);
    const [activeMegaId, setActiveMegaId] = useState<number>(navCategories[0]?.id ?? 0);
    const [accountMenuOpen, setAccountMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [hintIdx, setHintIdx] = useState(0);

    const accountMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const timer = window.setInterval(() => {
            setHintIdx((prev) => (prev + 1) % SEARCH_HINTS.length);
        }, 3200);
        return () => window.clearInterval(timer);
    }, []);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const params = new URLSearchParams(window.location.search);
        setSearchQuery(params.get('search') || '');
    }, [url]);

    useEffect(() => {
        if (!accountMenuOpen) return;

        const handleOutside = (e: MouseEvent) => {
            if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
                setAccountMenuOpen(false);
            }
        };
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setAccountMenuOpen(false);
                setMegaOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, [accountMenuOpen]);

    const activeMegaCategory =
        navCategories.find((c) => c.id === activeMegaId) ?? navCategories[0] ?? null;

    const ownerWa = (store.whatsapp_owner || '6281234567890').replace(/\D+/g, '');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setMobileMenuOpen(false);
        router.get('/shop', searchQuery.trim() ? { search: searchQuery.trim() } : {});
    };

    const handleLogout = () => {
        setAccountMenuOpen(false);
        setMobileMenuOpen(false);
        router.post('/logout');
    };

    const isHome = url === '/' || url.startsWith('/?');
    const isShop = url.startsWith('/shop') || url.startsWith('/category');
    const isCart = url.startsWith('/cart');
    const isAccount = url.startsWith('/account') || url.startsWith('/login') || url.startsWith('/register');

    return (
        <div className={`flex min-h-screen flex-col bg-[#FAFAFA] text-[#1D2320] ${hideMobileBottomNav ? '' : 'pb-16 md:pb-0'}`}>
            <FlashWatcher />
            <PwaFloatingBanner />

            {/* Clean Light Header */}
            <header className="sticky top-0 z-50 w-full border-b border-neutral-200/70 bg-white/95 backdrop-blur-md">
                {/* Row 1: Utility Strip (Desktop) */}
                <div className="hidden border-b border-neutral-100 bg-[#F6F4EF]/75 md:block">
                    <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 text-xs text-neutral-500 sm:px-6 lg:px-8">
                        <div className="flex min-w-0 items-center gap-4">
                            <span className="truncate font-medium text-[#1E4D3B]">
                                {store.announcement_text || 'Pusat Grosir & Eceran Oleh-Oleh Khas Bali'}
                            </span>
                            <Link href="/about" className="shrink-0 transition hover:text-[#1E4D3B]">
                                Tentang Kami
                            </Link>
                            <Link href="/contact" className="shrink-0 transition hover:text-[#1E4D3B]">
                                Bantuan
                            </Link>
                        </div>
                        <div className="flex shrink-0 items-center gap-4">
                            {(canInstall || isIosPromptAvailable) && (
                                <button
                                    type="button"
                                    onClick={promptInstall}
                                    className="inline-flex items-center gap-1 font-medium text-[#1E4D3B] transition hover:text-[#2D6A52]"
                                >
                                    <Download className="h-3.5 w-3.5" />
                                    Pasang Aplikasi
                                </button>
                            )}
                            <Link
                                href={auth.user ? '/account/orders' : '/login'}
                                className="transition hover:text-[#1E4D3B]"
                            >
                                Lacak Pesanan
                            </Link>
                            <a
                                href={`https://wa.me/${ownerWa}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-neutral-600 transition hover:text-[#1E4D3B]"
                            >
                                <MessageCircle className="h-3.5 w-3.5 text-[#2D6A52]" />
                                WhatsApp Toko
                            </a>
                        </div>
                    </div>
                </div>

                {/* Row 2: Main Bar */}
                <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-5 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-label="Buka menu navigasi"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 text-[#1D2320] transition hover:bg-neutral-50 md:hidden"
                        >
                            <Menu className="h-5 w-5" />
                        </button>

                        <Link href="/" className="shrink-0">
                            <BrandLogo size="md" showText={true} className="[&>div:last-child]:hidden sm:[&>div:last-child]:block" />
                        </Link>
                    </div>

                    {/* Search Bar */}
                    <form onSubmit={handleSearch} className="min-w-0 flex-1">
                        <div className="relative flex h-10 items-center rounded-full border border-neutral-200/90 bg-[#F6F4EF]/65 transition focus-within:border-[#1E4D3B] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1E4D3B]/10">
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={`Cari ${SEARCH_HINTS[hintIdx]}...`}
                                className="h-full w-full bg-transparent pl-4 pr-16 text-[13px] text-[#1D2320] placeholder:text-neutral-400 focus:outline-none"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    aria-label="Bersihkan pencarian"
                                    className="absolute right-10 rounded-full p-1 text-neutral-400 hover:text-neutral-700"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                            <button
                                type="submit"
                                aria-label="Cari produk"
                                className="absolute right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#1E4D3B] text-white transition hover:bg-[#2D6A52]"
                            >
                                <Search className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </form>

                    {/* Cart + Auth */}
                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        <Link
                            href="/cart"
                            aria-label="Keranjang Belanja"
                            className="relative flex h-10 w-10 items-center justify-center rounded-xl text-neutral-700 transition hover:bg-[#F6F4EF] hover:text-[#1E4D3B]"
                        >
                            <ShoppingBag className="h-5 w-5" />
                            <span className="absolute -right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1E4D3B] px-1 text-[10px] font-semibold tabular-nums text-white">
                                {cartSummary.total_items}
                            </span>
                        </Link>

                        <div className="hidden h-5 w-px bg-neutral-200 sm:block" />

                        {auth.user ? (
                            <div ref={accountMenuRef} className="relative hidden sm:block">
                                <button
                                    type="button"
                                    onClick={() => setAccountMenuOpen((v) => !v)}
                                    className="inline-flex h-9 items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 text-xs font-medium text-[#1D2320] transition hover:border-[#1E4D3B]/40 hover:text-[#1E4D3B]"
                                >
                                    <User className="h-3.5 w-3.5 text-[#1E4D3B]" />
                                    <span className="max-w-[110px] truncate">{auth.user.name}</span>
                                    <ChevronDown className={`h-3.5 w-3.5 text-neutral-400 transition ${accountMenuOpen ? 'rotate-180' : ''}`} />
                                </button>
                                {accountMenuOpen && (
                                    <div className="absolute right-0 top-full z-50 mt-2 w-52 rounded-2xl border border-neutral-200/90 bg-white p-1.5 shadow-xl">
                                        {auth.user.role === 'admin' ? (
                                            <Link
                                                href="/admin/dashboard"
                                                onClick={() => setAccountMenuOpen(false)}
                                                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#1E4D3B] hover:bg-[#F6F4EF]"
                                            >
                                                <Store className="h-4 w-4" />
                                                Dashboard Admin
                                            </Link>
                                        ) : (
                                            <>
                                                <Link
                                                    href="/account"
                                                    onClick={() => setAccountMenuOpen(false)}
                                                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#1D2320] hover:bg-neutral-50"
                                                >
                                                    <User className="h-4 w-4 text-[#1E4D3B]" />
                                                    Akun Saya
                                                </Link>
                                                <Link
                                                    href="/account/orders"
                                                    onClick={() => setAccountMenuOpen(false)}
                                                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#1D2320] hover:bg-neutral-50"
                                                >
                                                    <Package className="h-4 w-4 text-[#1E4D3B]" />
                                                    Riwayat Pesanan
                                                </Link>
                                            </>
                                        )}
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
                                        >
                                            <LogOut className="h-4 w-4" />
                                            Keluar
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="hidden items-center gap-2 sm:flex">
                                <Link
                                    href="/login"
                                    className="rounded-full border border-neutral-200 px-4 py-1.5 text-xs font-medium text-[#1D2320] transition hover:border-[#1E4D3B] hover:text-[#1E4D3B]"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-full bg-[#1E4D3B] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#2D6A52]"
                                >
                                    Daftar
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Row 3: Kategori Mega-Menu & Location Strip (Desktop) */}
                <div className="hidden border-t border-neutral-100 md:block">
                    <div className="mx-auto flex h-10 max-w-7xl items-center justify-between px-4 text-xs sm:px-6 lg:px-8">
                        <div className="flex items-center gap-4">
                            <div
                                className="relative"
                                onMouseEnter={() => setMegaOpen(true)}
                                onMouseLeave={() => setMegaOpen(false)}
                            >
                                <button
                                    type="button"
                                    onClick={() => setMegaOpen((v) => !v)}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F4EF] px-3.5 py-1 text-xs font-medium text-[#1E4D3B] transition hover:bg-[#ECE8DF]"
                                >
                                    <LayoutGrid className="h-3.5 w-3.5 text-[#1E4D3B]" />
                                    Kategori
                                </button>

                                {megaOpen && navCategories.length > 0 && (
                                    <div className="absolute left-0 top-full z-50 w-[640px] pt-1.5">
                                        <div className="grid grid-cols-12 overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-xl">
                                            <div className="col-span-5 border-r border-neutral-100 bg-neutral-50/70 p-2">
                                                {navCategories.map((cat) => {
                                                    const isSelected = activeMegaCategory?.id === cat.id;
                                                    return (
                                                        <Link
                                                            key={cat.id}
                                                            href={`/category/${cat.slug}`}
                                                            onMouseEnter={() => setActiveMegaId(cat.id)}
                                                            onClick={() => setMegaOpen(false)}
                                                            className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs transition ${
                                                                isSelected
                                                                    ? 'bg-[#F6F4EF] font-semibold text-[#1E4D3B]'
                                                                    : 'font-medium text-[#1D2320] hover:bg-neutral-100/80'
                                                            }`}
                                                        >
                                                            <span className="truncate">{cat.name}</span>
                                                            <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                                                        </Link>
                                                    );
                                                })}
                                            </div>

                                            <div className="col-span-7 p-4">
                                                {activeMegaCategory && (
                                                    <div>
                                                        <div className="flex items-center gap-3">
                                                            <img
                                                                src={activeMegaCategory.image}
                                                                alt={activeMegaCategory.name}
                                                                className="h-12 w-12 rounded-xl border border-neutral-200 object-cover"
                                                            />
                                                            <div>
                                                                <p className="text-sm font-semibold text-[#1D2320]">
                                                                    {activeMegaCategory.name}
                                                                </p>
                                                                <p className="text-[11px] text-neutral-500">
                                                                    {activeMegaCategory.products_count ?? 0} produk tersedia
                                                                </p>
                                                            </div>
                                                        </div>
                                                        {activeMegaCategory.description && (
                                                            <p className="mt-3 text-xs leading-relaxed text-neutral-600">
                                                                {activeMegaCategory.description}
                                                            </p>
                                                        )}
                                                        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-neutral-100 pt-3">
                                                            <Link
                                                                href={`/category/${activeMegaCategory.slug}`}
                                                                onClick={() => setMegaOpen(false)}
                                                                className="rounded-full border border-neutral-200 px-3 py-2 text-center text-xs font-medium text-[#1D2320] transition hover:border-[#1E4D3B] hover:text-[#1E4D3B]"
                                                            >
                                                                Semua Produk
                                                            </Link>
                                                            <Link
                                                                href={`/category/${activeMegaCategory.slug}?sort=best_selling`}
                                                                onClick={() => setMegaOpen(false)}
                                                                className="rounded-full bg-[#1E4D3B] px-3 py-2 text-center text-xs font-medium text-white transition hover:bg-[#2D6A52]"
                                                            >
                                                                Paling Laris
                                                            </Link>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-4 overflow-x-auto text-neutral-600 no-scrollbar">
                                <Link href="/shop" className="shrink-0 font-medium transition hover:text-[#1E4D3B]">
                                    Semua Produk
                                </Link>
                                {navCategories.slice(0, 5).map((cat) => (
                                    <Link
                                        key={cat.id}
                                        href={`/category/${cat.slug}`}
                                        className="shrink-0 transition hover:text-[#1E4D3B]"
                                    >
                                        {cat.name}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5 text-neutral-500">
                            <MapPin className="h-3.5 w-3.5 text-[#1E4D3B]" />
                            <span>Dikirim dari</span>
                            <strong className="font-medium text-[#1D2320]">Denpasar, Bali</strong>
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile Drawer */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-[70] flex md:hidden">
                    <div className="fixed inset-0 bg-black/45 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
                    <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto bg-white p-5 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                            <BrandLogo size="sm" />
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen(false)}
                                aria-label="Tutup menu"
                                className="rounded-xl p-1.5 text-neutral-500 hover:bg-neutral-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 flex flex-col gap-1">
                            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-neutral-50">
                                Beranda
                            </Link>
                            <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-neutral-50">
                                Semua Produk
                            </Link>
                            <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-neutral-50">
                                Tentang Kami
                            </Link>
                            <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-neutral-50">
                                Kontak &amp; Bantuan
                            </Link>
                        </div>

                        <div className="mt-4 border-t border-neutral-100 pt-4">
                            <p className="px-3 text-xs font-medium text-neutral-400">Kategori Produk</p>
                            <div className="mt-2 flex flex-col gap-1">
                                {navCategories.map((cat) => (
                                    <Link
                                        key={cat.id}
                                        href={`/category/${cat.slug}`}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-xl px-3 py-2 text-sm text-[#1D2320] hover:bg-[#F6F4EF]"
                                    >
                                        {cat.name}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {(canInstall || isIosPromptAvailable) && (
                            <div className="mt-4 border-t border-neutral-100 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMobileMenuOpen(false);
                                        promptInstall();
                                    }}
                                    className="flex w-full items-center justify-center gap-2 rounded-full border border-[#1E4D3B]/20 bg-[#F6F4EF] px-4 py-2.5 text-xs font-medium text-[#1E4D3B]"
                                >
                                    <Download className="h-4 w-4" />
                                    Pasang Aplikasi {store.name}
                                </button>
                            </div>
                        )}

                        <div className="mt-auto border-t border-neutral-100 pt-4">
                            {auth.user ? (
                                <div className="flex flex-col gap-2">
                                    <Link
                                        href={auth.user.role === 'admin' ? '/admin/dashboard' : '/account'}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-full bg-[#1E4D3B] px-4 py-2.5 text-center text-sm font-medium text-white"
                                    >
                                        {auth.user.role === 'admin' ? 'Dashboard Admin' : 'Akun Saya'}
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="rounded-full border border-rose-200 px-4 py-2 text-center text-sm font-medium text-rose-600"
                                    >
                                        Keluar
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-2">
                                    <Link
                                        href="/login"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-full border border-[#1E4D3B] px-4 py-2 text-center text-sm font-medium text-[#1E4D3B]"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href="/register"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-full bg-[#1E4D3B] px-4 py-2 text-center text-sm font-medium text-white"
                                    >
                                        Daftar
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <main className="flex-1">{children}</main>

            {/* Footer */}
            <footer className="mt-16 border-t border-neutral-200/75 bg-white text-[#1D2320]">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
                    <div>
                        <BrandLogo size="md" />
                        <p className="mt-3.5 text-xs leading-relaxed text-neutral-500">
                            {store.description}
                        </p>

                        {(store.instagram_url || store.tiktok_url || store.facebook_url) && (
                            <div className="mt-4 flex flex-wrap gap-2">
                                {store.instagram_url && (
                                    <a
                                        href={store.instagram_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rounded-full border border-neutral-200 px-3 py-1 text-[11px] font-medium text-neutral-600 transition hover:border-[#1E4D3B] hover:text-[#1E4D3B]"
                                    >
                                        Instagram
                                    </a>
                                )}
                                {store.tiktok_url && (
                                    <a
                                        href={store.tiktok_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rounded-full border border-neutral-200 px-3 py-1 text-[11px] font-medium text-neutral-600 transition hover:border-[#1E4D3B] hover:text-[#1E4D3B]"
                                    >
                                        TikTok
                                    </a>
                                )}
                                {store.facebook_url && (
                                    <a
                                        href={store.facebook_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rounded-full border border-neutral-200 px-3 py-1 text-[11px] font-medium text-neutral-600 transition hover:border-[#1E4D3B] hover:text-[#1E4D3B]"
                                    >
                                        Facebook
                                    </a>
                                )}
                            </div>
                        )}
                    </div>

                    <div>
                        <h4 className="text-sm font-semibold text-[#1D2320]">Tentang {store.name}</h4>
                        <ul className="mt-3 space-y-2 text-xs text-neutral-500">
                            <li><Link href="/about" className="transition hover:text-[#1E4D3B]">Profil Toko</Link></li>
                            <li><Link href="/shop" className="transition hover:text-[#1E4D3B]">Katalog Grosir &amp; Eceran</Link></li>
                            <li><Link href="/cart" className="transition hover:text-[#1E4D3B]">Keranjang Belanja</Link></li>
                            <li><Link href="/contact" className="transition hover:text-[#1E4D3B]">Hubungi Kami</Link></li>
                            {(canInstall || isIosPromptAvailable) && (
                                <li>
                                    <button
                                        type="button"
                                        onClick={promptInstall}
                                        className="inline-flex items-center gap-1.5 font-medium text-[#1E4D3B] hover:underline"
                                    >
                                        <Download className="h-3.5 w-3.5" />
                                        Pasang Aplikasi PWA
                                    </button>
                                </li>
                            )}
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-sm font-semibold text-[#1D2320]">Kategori Oleh-Oleh</h4>
                        <ul className="mt-3 space-y-2 text-xs text-neutral-500">
                            {navCategories.slice(0, 6).map((cat) => (
                                <li key={cat.id}>
                                    <Link href={`/category/${cat.slug}`} className="transition hover:text-[#1E4D3B]">
                                        {cat.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-sm font-semibold text-[#1D2320]">Layanan &amp; Pembayaran</h4>
                        <ul className="mt-3 space-y-2 text-xs text-neutral-500">
                            <li className="flex items-start gap-2">
                                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E4D3B]" />
                                <span>{store.address}</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Phone className="h-3.5 w-3.5 shrink-0 text-[#1E4D3B]" />
                                <span>{store.phone}</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Mail className="h-3.5 w-3.5 shrink-0 text-[#1E4D3B]" />
                                <span className="truncate">{store.email}</span>
                            </li>
                        </ul>

                        <div className="mt-4">
                            <p className="text-[11px] font-medium text-neutral-400">Transfer Bank &amp; Kurir</p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {['BCA', 'Mandiri', 'BRI', 'JNE', 'J&T', 'Kargo'].map((badge) => (
                                    <span
                                        key={badge}
                                        className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[10px] font-medium text-neutral-600"
                                    >
                                        {badge}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-neutral-100 bg-[#F6F4EF]/60 px-4 py-4 text-center text-xs text-neutral-500">
                    © {new Date().getFullYear()} {store.name}. Pusat Busana &amp; Oleh-Oleh Khas Bali.
                </div>
            </footer>

            {/* Mobile PWA Bottom Navigation */}
            {!hideMobileBottomNav && (
                <nav
                    aria-label="Navigasi Cepat"
                    className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200/80 bg-white/95 backdrop-blur-md md:hidden"
                >
                    <div className="grid h-14 grid-cols-4 items-center">
                        <Link
                            href="/"
                            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition ${
                                isHome ? 'font-semibold text-[#1E4D3B]' : 'text-neutral-500'
                            }`}
                        >
                            <HomeIcon className="h-4 w-4" />
                            <span>Beranda</span>
                        </Link>
                        <Link
                            href="/shop"
                            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition ${
                                isShop ? 'font-semibold text-[#1E4D3B]' : 'text-neutral-500'
                            }`}
                        >
                            <LayoutGrid className="h-4 w-4" />
                            <span>Katalog</span>
                        </Link>
                        <Link
                            href="/cart"
                            className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition ${
                                isCart ? 'font-semibold text-[#1E4D3B]' : 'text-neutral-500'
                            }`}
                        >
                            <div className="relative">
                                <ShoppingBag className="h-4 w-4" />
                                {cartSummary.total_items > 0 && (
                                    <span className="absolute -right-2 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#1E4D3B] px-1 text-[9px] font-semibold tabular-nums text-white">
                                        {cartSummary.total_items}
                                    </span>
                                )}
                            </div>
                            <span>Keranjang</span>
                        </Link>
                        <Link
                            href={auth.user ? (auth.user.role === 'admin' ? '/admin/dashboard' : '/account') : '/login'}
                            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition ${
                                isAccount ? 'font-semibold text-[#1E4D3B]' : 'text-neutral-500'
                            }`}
                        >
                            <User className="h-4 w-4" />
                            <span>{auth.user ? 'Akun' : 'Masuk'}</span>
                        </Link>
                    </div>
                </nav>
            )}
        </div>
    );
}
