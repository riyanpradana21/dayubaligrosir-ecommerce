import React, { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ChevronDown,
    ChevronRight,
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

export function StorefrontLayout({ children }: { children: React.ReactNode }) {
    const { auth, store, navCategories, cartSummary } = usePage<SharedPageProps>().props;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [megaOpen, setMegaOpen] = useState(false);
    const [activeMegaId, setActiveMegaId] = useState<number>(navCategories[0]?.id ?? 0);
    const [accountMenuOpen, setAccountMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [hintIdx, setHintIdx] = useState(0);

    useEffect(() => {
        const timer = window.setInterval(() => {
            setHintIdx((prev) => (prev + 1) % SEARCH_HINTS.length);
        }, 3200);
        return () => window.clearInterval(timer);
    }, []);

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

    return (
        <div className="flex min-h-screen flex-col bg-white text-[#242424]">
            <FlashWatcher />

            {/* Baiko-style 3-Row White Header */}
            <header className="relative z-50 w-full border-b border-neutral-200 bg-white">
                {/* Row 1: Utility Bar (Desktop) */}
                <div className="hidden border-b border-neutral-100 bg-neutral-50/60 md:block">
                    <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 text-xs text-neutral-500 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-4">
                            <span className="truncate font-medium text-[#174D38]">
                                {store.announcement_text || 'Pusat Grosir & Eceran Oleh-Oleh Khas Bali'}
                            </span>
                            <Link href="/about" className="hover:text-[#174D38]">
                                Tentang Kami
                            </Link>
                            <Link href="/contact" className="hover:text-[#174D38]">
                                Bantuan
                            </Link>
                        </div>
                        <div className="flex items-center gap-4">
                            <Link
                                href={auth.user ? '/account/orders' : '/login'}
                                className="hover:text-[#174D38]"
                            >
                                Cek daftar pesanan
                            </Link>
                            <a
                                href={`https://wa.me/${ownerWa}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 hover:text-[#174D38]"
                            >
                                <MessageCircle className="h-3.5 w-3.5 text-[#36865B]" />
                                WhatsApp Toko
                            </a>
                        </div>
                    </div>
                </div>

                {/* Row 2: Main Bar (Logo + Search + Cart + Auth) */}
                <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-5 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-label="Buka menu navigasi"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 text-[#242424] hover:bg-neutral-50 md:hidden"
                        >
                            <Menu className="h-5 w-5" />
                        </button>

                        <Link href="/" className="flex shrink-0 items-center gap-2.5">
                            {store.logo ? (
                                <img
                                    src={store.logo}
                                    alt={store.name}
                                    className="h-10 w-10 rounded-lg object-cover"
                                />
                            ) : (
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#174D38] text-white">
                                    <Store className="h-5 w-5 text-[#D6A84B]" />
                                </div>
                            )}
                            <div className="hidden sm:block">
                                <span className="block text-base font-bold leading-tight tracking-tight text-[#174D38]">
                                    {store.name}
                                </span>
                                <span className="block text-[10px] font-medium text-neutral-500">
                                    Oleh-Oleh Khas Bali
                                </span>
                            </div>
                        </Link>
                    </div>

                    {/* Search Bar */}
                    <form onSubmit={handleSearch} className="min-w-0 flex-1">
                        <div className="relative flex h-10 items-center rounded-lg border border-neutral-200 bg-neutral-50/60 transition focus-within:border-[#174D38] focus-within:bg-white">
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={`Cari ${SEARCH_HINTS[hintIdx]}...`}
                                className="h-full w-full bg-transparent pl-3.5 pr-11 text-sm text-[#242424] placeholder:text-neutral-400 focus:outline-none"
                            />
                            <button
                                type="submit"
                                aria-label="Cari produk"
                                className="absolute right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#174D38] text-white transition hover:bg-[#36865B]"
                            >
                                <Search className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </form>

                    {/* Cart + Divider + Auth */}
                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        <Link
                            href="/cart"
                            aria-label="Keranjang Belanja"
                            className="relative flex h-10 w-10 items-center justify-center rounded-lg text-neutral-700 transition hover:bg-neutral-100 hover:text-[#174D38]"
                        >
                            <ShoppingBag className="h-5 w-5" />
                            <span className="absolute -right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#174D38] px-1 text-[10px] font-bold text-white">
                                {cartSummary.total_items}
                            </span>
                        </Link>

                        <div className="hidden h-6 w-px bg-neutral-200 sm:block" />

                        {auth.user ? (
                            <div className="relative hidden sm:block">
                                <button
                                    type="button"
                                    onClick={() => setAccountMenuOpen((v) => !v)}
                                    className="inline-flex h-9 items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 text-xs font-semibold text-[#242424] hover:border-[#174D38] hover:text-[#174D38]"
                                >
                                    <User className="h-3.5 w-3.5 text-[#174D38]" />
                                    <span className="max-w-[110px] truncate">{auth.user.name}</span>
                                    <ChevronDown className="h-3.5 w-3.5" />
                                </button>
                                {accountMenuOpen && (
                                    <div className="absolute right-0 top-full z-50 mt-2 w-52 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-lg">
                                        {auth.user.role === 'admin' ? (
                                            <Link
                                                href="/admin/dashboard"
                                                onClick={() => setAccountMenuOpen(false)}
                                                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#174D38] hover:bg-[#FFF9EF]"
                                            >
                                                <Store className="h-4 w-4" />
                                                Dashboard Admin
                                            </Link>
                                        ) : (
                                            <>
                                                <Link
                                                    href="/account"
                                                    onClick={() => setAccountMenuOpen(false)}
                                                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#242424] hover:bg-neutral-50"
                                                >
                                                    <User className="h-4 w-4 text-[#174D38]" />
                                                    Akun Saya
                                                </Link>
                                                <Link
                                                    href="/account/orders"
                                                    onClick={() => setAccountMenuOpen(false)}
                                                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#242424] hover:bg-neutral-50"
                                                >
                                                    <Package className="h-4 w-4 text-[#174D38]" />
                                                    Riwayat Pesanan
                                                </Link>
                                            </>
                                        )}
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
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
                                    className="rounded-full border border-[#174D38] px-4 py-1.5 text-xs font-semibold text-[#174D38] transition hover:bg-[#FFF9EF]"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-full bg-[#174D38] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#36865B]"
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
                                    className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-[#242424] transition hover:bg-neutral-200"
                                >
                                    <LayoutGrid className="h-3.5 w-3.5 text-[#174D38]" />
                                    Kategori
                                </button>

                                {megaOpen && navCategories.length > 0 && (
                                    <div className="absolute left-0 top-full z-50 w-[640px] pt-1.5">
                                        <div className="grid grid-cols-12 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl">
                                            {/* Left Rail */}
                                            <div className="col-span-5 border-r border-neutral-100 bg-neutral-50/50 p-2">
                                                {navCategories.map((cat) => {
                                                    const isSelected = activeMegaCategory?.id === cat.id;
                                                    return (
                                                        <Link
                                                            key={cat.id}
                                                            href={`/category/${cat.slug}`}
                                                            onMouseEnter={() => setActiveMegaId(cat.id)}
                                                            onClick={() => setMegaOpen(false)}
                                                            className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition ${
                                                                isSelected
                                                                    ? 'bg-[#FFF9EF] font-semibold text-[#174D38]'
                                                                    : 'text-[#242424] hover:bg-neutral-100'
                                                            }`}
                                                        >
                                                            <span className="truncate">{cat.name}</span>
                                                            <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                                                        </Link>
                                                    );
                                                })}
                                            </div>

                                            {/* Right Pane */}
                                            <div className="col-span-7 p-4">
                                                {activeMegaCategory && (
                                                    <div>
                                                        <div className="flex items-center gap-3">
                                                            <img
                                                                src={activeMegaCategory.image}
                                                                alt={activeMegaCategory.name}
                                                                className="h-12 w-12 rounded-lg border border-neutral-200 object-cover"
                                                            />
                                                            <div>
                                                                <p className="text-sm font-semibold text-[#174D38]">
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
                                                                className="rounded-lg border border-neutral-200 px-3 py-2 text-center text-xs font-semibold text-[#242424] hover:border-[#174D38] hover:text-[#174D38]"
                                                            >
                                                                Semua Produk
                                                            </Link>
                                                            <Link
                                                                href={`/category/${activeMegaCategory.slug}?sort=best_selling`}
                                                                onClick={() => setMegaOpen(false)}
                                                                className="rounded-lg bg-[#174D38] px-3 py-2 text-center text-xs font-semibold text-white hover:bg-[#36865B]"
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
                                <Link href="/shop" className="shrink-0 font-medium hover:text-[#174D38]">
                                    Semua Produk
                                </Link>
                                {navCategories.slice(0, 5).map((cat) => (
                                    <Link
                                        key={cat.id}
                                        href={`/category/${cat.slug}`}
                                        className="shrink-0 hover:text-[#174D38]"
                                    >
                                        {cat.name}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5 text-neutral-500">
                            <MapPin className="h-3.5 w-3.5 text-[#174D38]" />
                            <span>Dikirim dari</span>
                            <strong className="font-semibold text-[#242424]">Denpasar, Bali</strong>
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile Drawer */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-[70] flex md:hidden">
                    <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
                    <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto bg-white p-5 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                            <span className="text-base font-bold text-[#174D38]">{store.name}</span>
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 flex flex-col gap-1">
                            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-neutral-50">
                                Beranda
                            </Link>
                            <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-neutral-50">
                                Semua Produk
                            </Link>
                            <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-neutral-50">
                                Tentang Kami
                            </Link>
                            <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-neutral-50">
                                Kontak & Bantuan
                            </Link>
                        </div>

                        <div className="mt-4 border-t border-neutral-100 pt-4">
                            <p className="px-3 text-xs font-semibold text-neutral-400">Kategori Produk</p>
                            <div className="mt-2 flex flex-col gap-1">
                                {navCategories.map((cat) => (
                                    <Link
                                        key={cat.id}
                                        href={`/category/${cat.slug}`}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-lg px-3 py-2 text-sm text-[#242424] hover:bg-[#FFF9EF]"
                                    >
                                        {cat.name}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div className="mt-auto border-t border-neutral-100 pt-4">
                            {auth.user ? (
                                <div className="flex flex-col gap-2">
                                    <Link
                                        href={auth.user.role === 'admin' ? '/admin/dashboard' : '/account'}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-full bg-[#174D38] px-4 py-2.5 text-center text-sm font-semibold text-white"
                                    >
                                        {auth.user.role === 'admin' ? 'Dashboard Admin' : 'Akun Saya'}
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="rounded-full border border-rose-200 px-4 py-2 text-center text-sm font-semibold text-rose-600"
                                    >
                                        Keluar
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-2">
                                    <Link
                                        href="/login"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-full border border-[#174D38] px-4 py-2 text-center text-sm font-semibold text-[#174D38]"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href="/register"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-full bg-[#174D38] px-4 py-2 text-center text-sm font-semibold text-white"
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

            {/* Clean Indonesian E-Commerce Footer (Baiko-inspired) */}
            <footer className="mt-12 border-t border-neutral-200 bg-white text-[#242424]">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#174D38] text-[#D6A84B]">
                                <Store className="h-5 w-5" />
                            </div>
                            <span className="text-base font-bold text-[#174D38]">{store.name}</span>
                        </div>
                        <p className="mt-3 text-xs leading-relaxed text-neutral-600">
                            {store.description}
                        </p>
                    </div>

                    <div>
                        <h4 className="text-sm font-semibold text-[#242424]">Tentang {store.name}</h4>
                        <ul className="mt-3 space-y-2 text-xs text-neutral-600">
                            <li><Link href="/about" className="hover:text-[#174D38]">Profil Toko</Link></li>
                            <li><Link href="/shop" className="hover:text-[#174D38]">Katalog Grosir & Eceran</Link></li>
                            <li><Link href="/cart" className="hover:text-[#174D38]">Keranjang Belanja</Link></li>
                            <li><Link href="/contact" className="hover:text-[#174D38]">Hubungi Kami</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-sm font-semibold text-[#242424]">Kategori Oleh-Oleh</h4>
                        <ul className="mt-3 space-y-2 text-xs text-neutral-600">
                            {navCategories.slice(0, 6).map((cat) => (
                                <li key={cat.id}>
                                    <Link href={`/category/${cat.slug}`} className="hover:text-[#174D38]">
                                        {cat.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-sm font-semibold text-[#242424]">Layanan & Pembayaran</h4>
                        <ul className="mt-3 space-y-2 text-xs text-neutral-600">
                            <li className="flex items-start gap-2">
                                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#174D38]" />
                                <span>{store.address}</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Phone className="h-3.5 w-3.5 shrink-0 text-[#174D38]" />
                                <span>{store.phone}</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Mail className="h-3.5 w-3.5 shrink-0 text-[#174D38]" />
                                <span className="truncate">{store.email}</span>
                            </li>
                        </ul>

                        <div className="mt-4">
                            <p className="text-[11px] font-semibold text-neutral-500">Transfer Bank & Kurir</p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {['BCA', 'Mandiri', 'BRI', 'JNE', 'J&T', 'Kargo'].map((badge) => (
                                    <span
                                        key={badge}
                                        className="rounded border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-semibold text-neutral-600"
                                    >
                                        {badge}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-neutral-100 bg-neutral-50 px-4 py-4 text-center text-xs text-neutral-500">
                    © {new Date().getFullYear()} {store.name}. Pusat Busana & Oleh-Oleh Khas Bali.
                </div>
            </footer>
        </div>
    );
}
