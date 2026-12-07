import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    Bell,
    CheckCircle2,
    Clock,
    CreditCard,
    DollarSign,
    Package,
    ShoppingCart,
    TrendingUp,
    Users,
} from 'lucide-react';
import { SafeImage } from '@/Components/UI/SafeImage';
import { OrderStatusBadge, PaymentStatusBadge } from '@/Components/UI/StatusBadge';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatDateID, formatIDR } from '@/lib/format';

interface DashboardProps {
    stats: {
        total_revenue: number;
        total_orders: number;
        pending_orders: number;
        processing_orders: number;
        completed_orders: number;
        pending_verifications: number;
        total_customers: number;
        total_products: number;
        low_stock_products: number;
    };
    days: number;
    chartSeries: { date: string; orders: number; revenue: number }[];
    bestSelling: { product_name: string; sku: string; qty_sold: number; total_sales: number }[];
    recentOrders: {
        id: number;
        order_number: string;
        recipient_name: string;
        total_amount: number;
        order_status: string;
        payment_status: string;
        created_at: string | null;
    }[];
    recentPayments: {
        id: number;
        order_id: number;
        order_number: string | null;
        bank_name: string;
        amount: number;
        status: string;
        created_at: string | null;
    }[];
    lowStockAlerts: {
        id: number;
        name: string;
        sku: string;
        stock: number;
        low_stock_threshold: number;
        category_name: string | null;
        main_image: string;
    }[];
    notifications: {
        id: string;
        data: { order_id?: number; order_number?: string; message?: string };
        read_at: string | null;
        created_at: string | null;
    }[];
}

export default function Dashboard({
    stats,
    days,
    chartSeries,
    bestSelling,
    recentOrders,
    recentPayments,
    lowStockAlerts,
    notifications,
}: DashboardProps) {
    const maxRevenue = Math.max(1, ...chartSeries.map((c) => c.revenue));
    const maxOrders = Math.max(1, ...chartSeries.map((c) => c.orders));

    const kpis = [
        { label: 'Total Pendapatan', value: formatIDR(stats.total_revenue), icon: DollarSign, tone: 'bg-emerald-50 text-[#174D38]' },
        { label: 'Total Pesanan', value: stats.total_orders, icon: ShoppingCart, tone: 'bg-amber-50 text-amber-700' },
        { label: 'Pesanan Pending', value: stats.pending_orders, icon: Clock, tone: 'bg-orange-50 text-orange-700' },
        { label: 'Pesanan Diproses', value: stats.processing_orders, icon: TrendingUp, tone: 'bg-blue-50 text-blue-700' },
        { label: 'Pesanan Selesai', value: stats.completed_orders, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
        { label: 'Verifikasi Bayar', value: stats.pending_verifications, icon: CreditCard, tone: 'bg-sky-50 text-sky-700' },
        { label: 'Total Pelanggan', value: stats.total_customers, icon: Users, tone: 'bg-indigo-50 text-indigo-700' },
        { label: 'Stok Menipis / Produk', value: `${stats.low_stock_products} / ${stats.total_products}`, icon: Package, tone: 'bg-rose-50 text-rose-700' },
    ];

    return (
        <AdminLayout title="Dashboard Overview">
            <Head title="Dashboard Admin" />

            {/* Date Filter */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-neutral-600 sm:text-sm">
                    Pantau ringkasan penjualan, pesanan masuk, dan ketersediaan stok hari ini.
                </p>
                <div className="flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white p-1">
                    {[7, 14, 30, 90].map((d) => (
                        <button
                            key={d}
                            type="button"
                            onClick={() => router.get('/admin/dashboard', { days: d }, { preserveScroll: true })}
                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                days === d ? 'bg-[#1E4D3B] text-white' : 'text-neutral-600 hover:bg-[#F6F4EF]'
                            }`}
                        >
                            {d} Hari
                        </button>
                    ))}
                </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                {kpis.map((kpi) => {
                    const Icon = kpi.icon;
                    return (
                        <div key={kpi.label} className="rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-2xs">
                            <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${kpi.tone}`}>
                                <Icon className="h-4 w-4" />
                            </div>
                            <p className="mt-3 truncate text-lg font-semibold tabular-nums text-[#1D2320] sm:text-xl">{kpi.value}</p>
                            <p className="mt-0.5 text-xs text-neutral-500">{kpi.label}</p>
                        </div>
                    );
                })}
            </div>

            {/* Charts: Sales Overview & Orders Overview */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-bold text-[#174D38]">Grafik Pendapatan ({days} Hari)</h2>
                            <p className="text-xs text-neutral-500">Berdasarkan pesanan berstatus Lunas</p>
                        </div>
                        <TrendingUp className="h-5 w-5 text-[#D6A84B]" />
                    </div>
                    <div className="mt-5 flex h-44 items-end gap-1.5 overflow-x-auto pb-2">
                        {chartSeries.map((pt, idx) => {
                            const heightPct = Math.max(4, Math.round((pt.revenue / maxRevenue) * 100));
                            return (
                                <div key={idx} className="flex min-w-[20px] flex-1 flex-col items-center gap-1.5">
                                    <div
                                        title={`${pt.date}: ${formatIDR(pt.revenue)}`}
                                        style={{ height: `${heightPct}%` }}
                                        className="w-full rounded-t-md bg-[#174D38] transition hover:bg-[#36865B]"
                                    />
                                    <span className="text-[9px] font-medium text-neutral-500">{pt.date}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-bold text-[#174D38]">Grafik Jumlah Pesanan ({days} Hari)</h2>
                            <p className="text-xs text-neutral-500">Volume pesanan masuk harian</p>
                        </div>
                        <ShoppingCart className="h-5 w-5 text-[#D6A84B]" />
                    </div>
                    <div className="mt-5 flex h-44 items-end gap-1.5 overflow-x-auto pb-2">
                        {chartSeries.map((pt, idx) => {
                            const heightPct = Math.max(4, Math.round((pt.orders / maxOrders) * 100));
                            return (
                                <div key={idx} className="flex min-w-[20px] flex-1 flex-col items-center gap-1.5">
                                    <div
                                        title={`${pt.date}: ${pt.orders} pesanan`}
                                        style={{ height: `${heightPct}%` }}
                                        className="w-full rounded-t-md bg-[#D6A84B] transition hover:bg-[#c39539]"
                                    />
                                    <span className="text-[9px] font-medium text-neutral-500">{pt.date}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Best Selling & Notifications */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs lg:col-span-7">
                    <h2 className="text-base font-bold text-[#174D38]">Produk Terlaris</h2>
                    {bestSelling.length === 0 ? (
                        <p className="py-8 text-center text-sm text-neutral-500">Belum ada data penjualan produk.</p>
                    ) : (
                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-neutral-100 text-xs uppercase text-neutral-500">
                                        <th className="py-2 pr-3">Produk</th>
                                        <th className="py-2 pr-3">Terjual</th>
                                        <th className="py-2 text-right">Omzet</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-100">
                                    {bestSelling.map((row) => (
                                        <tr key={row.sku}>
                                            <td className="py-2.5 pr-3">
                                                <p className="font-semibold text-[#242424]">{row.product_name}</p>
                                                <p className="text-xs text-neutral-400">{row.sku}</p>
                                            </td>
                                            <td className="py-2.5 pr-3 font-bold text-[#174D38]">{row.qty_sold} pcs</td>
                                            <td className="py-2.5 text-right font-bold">{formatIDR(row.total_sales)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs lg:col-span-5">
                    <div className="flex items-center justify-between">
                        <h2 className="flex items-center gap-2 text-base font-bold text-[#174D38]">
                            <Bell className="h-4 w-4 text-[#D6A84B]" />
                            Notifikasi Terbaru
                        </h2>
                        {notifications.some((n) => !n.read_at) && (
                            <button
                                type="button"
                                onClick={() => router.post('/admin/notifications/read-all')}
                                className="text-xs font-semibold text-[#36865B] hover:underline"
                            >
                                Tandai Dibaca
                            </button>
                        )}
                    </div>
                    {notifications.length === 0 ? (
                        <p className="py-8 text-center text-sm text-neutral-500">Belum ada notifikasi baru.</p>
                    ) : (
                        <div className="mt-3 space-y-2.5">
                            {notifications.map((n) => (
                                <Link
                                    key={n.id}
                                    href={n.data.order_id ? `/admin/orders/${n.data.order_id}` : '/admin/orders'}
                                    className={`block rounded-xl border p-3 text-xs transition ${
                                        n.read_at
                                            ? 'border-neutral-100 bg-white'
                                            : 'border-emerald-200 bg-emerald-50/50 font-semibold'
                                    }`}
                                >
                                    <p className="text-[#242424]">{n.data.message}</p>
                                    <p className="mt-1 text-[10px] text-neutral-400">{formatDateID(n.created_at)}</p>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Recent Orders, Recent Payments, Low Stock */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#174D38]">Pesanan Terbaru</h2>
                        <Link href="/admin/orders" className="text-xs font-bold text-[#36865B] hover:underline">
                            Lihat Semua
                        </Link>
                    </div>
                    <div className="mt-3 space-y-2.5">
                        {recentOrders.length === 0 ? (
                            <p className="py-6 text-center text-xs text-neutral-500">Belum ada pesanan.</p>
                        ) : (
                            recentOrders.map((o) => (
                                <Link
                                    key={o.id}
                                    href={`/admin/orders/${o.id}`}
                                    className="block rounded-xl border border-neutral-100 p-3 hover:bg-[#FFF9EF]/60"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-bold text-[#174D38]">{o.order_number}</span>
                                        <OrderStatusBadge status={o.order_status} />
                                    </div>
                                    <div className="mt-1 flex items-center justify-between text-xs text-neutral-600">
                                        <span className="truncate">{o.recipient_name}</span>
                                        <span className="font-bold text-[#242424]">{formatIDR(o.total_amount)}</span>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>

                <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#174D38]">Pembayaran Terbaru</h2>
                        <Link href="/admin/payments" className="text-xs font-bold text-[#36865B] hover:underline">
                            Verifikasi
                        </Link>
                    </div>
                    <div className="mt-3 space-y-2.5">
                        {recentPayments.length === 0 ? (
                            <p className="py-6 text-center text-xs text-neutral-500">Belum ada pembayaran.</p>
                        ) : (
                            recentPayments.map((p) => (
                                <Link
                                    key={p.id}
                                    href={`/admin/orders/${p.order_id}`}
                                    className="block rounded-xl border border-neutral-100 p-3 hover:bg-[#FFF9EF]/60"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-bold text-[#174D38]">{p.order_number}</span>
                                        <PaymentStatusBadge status={p.status} />
                                    </div>
                                    <div className="mt-1 flex items-center justify-between text-xs text-neutral-600">
                                        <span>{p.bank_name}</span>
                                        <span className="font-bold text-[#242424]">{formatIDR(p.amount)}</span>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>

                <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <h2 className="flex items-center gap-1.5 text-base font-bold text-rose-700">
                            <AlertTriangle className="h-4 w-4" />
                            Peringatan Stok Menipis
                        </h2>
                        <Link href="/admin/products?status=low_stock" className="text-xs font-bold text-[#36865B] hover:underline">
                            Kelola
                        </Link>
                    </div>
                    <div className="mt-3 space-y-2.5">
                        {lowStockAlerts.length === 0 ? (
                            <p className="py-6 text-center text-xs text-neutral-500">Semua stok produk aman.</p>
                        ) : (
                            lowStockAlerts.map((item) => (
                                <div key={item.id} className="flex items-center gap-3 rounded-xl border border-rose-100 bg-rose-50/40 p-2.5">
                                    <SafeImage
                                        src={item.main_image}
                                        alt={item.name}
                                        className="h-10 w-10 shrink-0 rounded-lg object-cover"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-xs font-bold text-[#242424]">{item.name}</p>
                                        <p className="text-[11px] text-neutral-500">{item.sku}</p>
                                    </div>
                                    <span className="shrink-0 rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-bold text-white">
                                        Sisa {item.stock}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
