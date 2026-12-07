import React, { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Bell,
    CreditCard,
    ExternalLink,
    FolderTree,
    Image as ImageIcon,
    Landmark,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    Radio,
    Settings,
    ShoppingCart,
    Truck,
    Users,
    X,
} from 'lucide-react';
import { BrandLogo } from '@/Components/UI/BrandLogo';
import { FlashWatcher, useToast } from '@/Components/UI/ToastProvider';
import { getEchoInstance } from '@/lib/echo';
import type { SharedPageProps } from '@/types';

interface NavGroup {
    label: string;
    items: { name: string; href: string; icon: React.ComponentType<{ className?: string }>; matchPrefix: string }[];
}

const NAV_GROUPS: NavGroup[] = [
    {
        label: 'Ringkasan',
        items: [{ name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard, matchPrefix: '/admin/dashboard' }],
    },
    {
        label: 'Katalog',
        items: [
            { name: 'Produk', href: '/admin/products', icon: Package, matchPrefix: '/admin/products' },
            { name: 'Kategori', href: '/admin/categories', icon: FolderTree, matchPrefix: '/admin/categories' },
        ],
    },
    {
        label: 'Transaksi',
        items: [
            { name: 'Pesanan', href: '/admin/orders', icon: ShoppingCart, matchPrefix: '/admin/orders' },
            { name: 'Pembayaran', href: '/admin/payments', icon: CreditCard, matchPrefix: '/admin/payments' },
        ],
    },
    {
        label: 'Pelanggan',
        items: [{ name: 'Daftar Pelanggan', href: '/admin/customers', icon: Users, matchPrefix: '/admin/customers' }],
    },
    {
        label: 'Toko',
        items: [
            { name: 'Rekening Bank', href: '/admin/bank-accounts', icon: Landmark, matchPrefix: '/admin/bank-accounts' },
            { name: 'Metode Pengiriman', href: '/admin/shipping-methods', icon: Truck, matchPrefix: '/admin/shipping-methods' },
            { name: 'Banner Homepage', href: '/admin/banners', icon: ImageIcon, matchPrefix: '/admin/banners' },
            { name: 'Pengaturan Toko', href: '/admin/settings', icon: Settings, matchPrefix: '/admin/settings' },
        ],
    },
    {
        label: 'Laporan',
        items: [{ name: 'Laporan Penjualan', href: '/admin/reports', icon: BarChart3, matchPrefix: '/admin/reports' }],
    },
];

export function AdminLayout({ title, children }: { title: string; children: React.ReactNode }) {
    const { auth, reverb, adminUnreadNotifications = 0 } = usePage<SharedPageProps>().props;
    const { url } = usePage();
    const { showToast } = useToast();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    const [realtimeConnected, setRealtimeConnected] = useState(false);

    useEffect(() => {
        const echo = getEchoInstance(reverb);
        if (!echo) return;

        try {
            const channel = echo.private('admin.orders');
            channel.listen('.order.created', (payload: { order_number: string; recipient_name: string }) => {
                showToast(`Pesanan baru ${payload.order_number} dari ${payload.recipient_name}`, 'info');
                router.reload();
            });
            channel.listen('.payment.proof_uploaded', (payload: { order_number: string }) => {
                showToast(`Bukti transfer baru diunggah untuk ${payload.order_number}`, 'info');
                router.reload();
            });
            setRealtimeConnected(true);

            return () => {
                echo.leave('private-admin.orders');
            };
        } catch {
            setRealtimeConnected(false);
        }
    }, [reverb, showToast]);

    const handleLogout = () => {
        router.post('/admin/logout');
    };

    const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
        <div className="flex h-full flex-col bg-[#174D38] text-[#FFF9EF]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
                <Link href="/admin/dashboard" className="min-w-0">
                    <BrandLogo
                        size="sm"
                        variant="light"
                        showText={!collapsed || isMobile}
                        subtitle="Admin Panel"
                    />
                </Link>
                {isMobile && (
                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"
                    >
                        <X className="h-5 w-5" />
                    </button>
                )}
            </div>

            <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
                {NAV_GROUPS.map((group) => (
                    <div key={group.label}>
                        {(!collapsed || isMobile) && (
                            <p className="px-3 text-[11px] font-semibold text-white/50">
                                {group.label}
                            </p>
                        )}
                        <div className="mt-1.5 space-y-1">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const active = url.startsWith(item.matchPrefix);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => isMobile && setMobileOpen(false)}
                                        title={item.name}
                                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                                            active
                                                ? 'bg-white/15 font-semibold text-white ring-1 ring-white/20'
                                                : 'text-white/75 hover:bg-white/10 hover:text-white'
                                        }`}
                                    >
                                        <Icon className="h-4 w-4 shrink-0" />
                                        {(!collapsed || isMobile) && <span className="truncate">{item.name}</span>}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="border-t border-white/10 p-3">
                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-rose-200 transition hover:bg-rose-500/20 hover:text-white"
                >
                    <LogOut className="h-4 w-4 shrink-0" />
                    {(!collapsed || isMobile) && <span>Keluar</span>}
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-[#F8F6F1] text-[#242424]">
            <FlashWatcher />

            {/* Desktop / Tablet Sidebar */}
            <aside className={`hidden shrink-0 transition-all duration-200 md:block ${collapsed ? 'w-[72px]' : 'w-64'}`}>
                <div className="sticky top-0 h-screen">
                    <SidebarContent />
                </div>
            </aside>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-[70] flex md:hidden">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
                    <div className="relative z-10 h-full w-72 max-w-[85vw]">
                        <SidebarContent isMobile />
                    </div>
                </div>
            )}

            {/* Main Content */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-neutral-200/80 bg-white/95 px-4 py-3 backdrop-blur-md sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Buka sidebar"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 text-[#174D38] md:hidden"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setCollapsed((v) => !v)}
                            aria-label="Lipat sidebar"
                            className="hidden h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 text-[#174D38] hover:bg-[#FFF9EF] md:inline-flex"
                        >
                            <Menu className="h-4 w-4" />
                        </button>
                        <h1 className="truncate text-base font-semibold text-[#242424] sm:text-lg">{title}</h1>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <span
                            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium sm:inline-flex ${
                                realtimeConnected
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                    : 'border-neutral-200 bg-neutral-50 text-neutral-600'
                            }`}
                        >
                            <Radio className="h-3 w-3" />
                            {realtimeConnected ? 'Reverb Aktif' : 'Sinkronisasi DB'}
                        </span>

                        <Link
                            href="/admin/orders"
                            title="Notifikasi Pesanan"
                            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 text-neutral-600 hover:bg-[#FFF9EF] hover:text-[#174D38]"
                        >
                            <Bell className="h-4 w-4" />
                            {adminUnreadNotifications > 0 && (
                                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold text-white">
                                    {adminUnreadNotifications > 9 ? '9+' : adminUnreadNotifications}
                                </span>
                            )}
                        </Link>

                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#174D38]/20 px-3 py-2 text-xs font-semibold text-[#174D38] transition hover:bg-[#FFF9EF]"
                        >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Lihat Toko</span>
                        </Link>

                        <div className="hidden items-center gap-2 border-l border-neutral-200 pl-3 sm:flex">
                            <div className="text-right">
                                <p className="text-xs font-semibold text-[#242424]">{auth.user?.name}</p>
                                <p className="text-[10px] font-medium text-[#36865B]">Administrator</p>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-6">{children}</main>
            </div>
        </div>
    );
}
