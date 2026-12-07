import { Link } from '@inertiajs/react';
import { ArrowRight, Clock, CreditCard, MapPin, Package } from 'lucide-react';
import { OrderStatusBadge, PaymentStatusBadge } from '@/Components/UI/StatusBadge';
import { SeoHead } from '@/Components/UI/SeoHead';
import { AccountLayout } from '@/Layouts/AccountLayout';
import { formatDateID, formatIDR } from '@/lib/format';
import type { OrderSummaryData } from '@/types';

interface AccountDashboardProps {
    stats: {
        total_orders: number;
        pending_payments: number;
        active_orders: number;
        addresses_count: number;
    };
    recentOrders: (OrderSummaryData & { items_count: number })[];
}

export default function Dashboard({ stats, recentOrders }: AccountDashboardProps) {
    return (
        <AccountLayout>
            <SeoHead title="Akun Saya" />

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                {[
                    { label: 'Total Pesanan', value: stats.total_orders, icon: Package },
                    { label: 'Menunggu Bayar', value: stats.pending_payments, icon: CreditCard },
                    { label: 'Sedang Diproses', value: stats.active_orders, icon: Clock },
                    { label: 'Alamat Tersimpan', value: stats.addresses_count, icon: MapPin },
                ].map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div key={stat.label} className="rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-2xs">
                            <Icon className="h-5 w-5 text-[#C89B54]" />
                            <p className="mt-3 text-2xl font-semibold tabular-nums text-[#1D2320]">{stat.value}</p>
                            <p className="text-xs text-neutral-500">{stat.label}</p>
                        </div>
                    );
                })}
            </div>

            <div className="mt-6 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs sm:p-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-[#1D2320]">Pesanan Terbaru</h2>
                    <Link href="/account/orders" className="inline-flex items-center gap-1 text-xs font-medium text-[#1E4D3B] hover:underline">
                        Semua Pesanan
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>

                {recentOrders.length === 0 ? (
                    <div className="py-10 text-center text-sm text-neutral-500">
                        Belum ada pesanan. <Link href="/shop" className="font-semibold text-[#1E4D3B] hover:underline">Mulai belanja</Link>
                    </div>
                ) : (
                    <div className="mt-4 space-y-3">
                        {recentOrders.map((order) => (
                            <Link
                                key={order.id}
                                href={`/account/orders/${order.order_number}`}
                                className="flex flex-col gap-3 rounded-2xl border border-neutral-100 p-4 transition hover:border-[#1E4D3B]/30 hover:bg-[#F6F4EF]/60 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div>
                                    <p className="text-sm font-semibold text-[#1D2320]">{order.order_number}</p>
                                    <p className="text-xs text-neutral-500">
                                        {formatDateID(order.created_at)} • {order.items_count} item
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <OrderStatusBadge status={order.order_status} />
                                    <PaymentStatusBadge status={order.payment_status} />
                                    <span className="ml-auto text-sm font-semibold tabular-nums text-[#1E4D3B]">
                                        {formatIDR(order.total_amount)}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </AccountLayout>
    );
}
