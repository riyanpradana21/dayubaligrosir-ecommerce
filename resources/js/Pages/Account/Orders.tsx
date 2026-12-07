import { Link, router } from '@inertiajs/react';
import { Package } from 'lucide-react';
import { Pagination } from '@/Components/UI/Pagination';
import { OrderStatusBadge, PaymentStatusBadge } from '@/Components/UI/StatusBadge';
import { SeoHead } from '@/Components/UI/SeoHead';
import { AccountLayout } from '@/Layouts/AccountLayout';
import { formatDateID, formatIDR } from '@/lib/format';
import type { OrderSummaryData, PaginatedData } from '@/types';

interface OrdersProps {
    orders: PaginatedData<
        OrderSummaryData & {
            items_count: number;
            first_item_name: string | null;
            bank_name: string | null;
        }
    >;
    statusFilter: string;
}

const TABS = [
    { key: 'all', label: 'Semua' },
    { key: 'pending', label: 'Menunggu' },
    { key: 'processing', label: 'Diproses' },
    { key: 'shipped', label: 'Dikirim' },
    { key: 'completed', label: 'Selesai' },
    { key: 'cancelled', label: 'Dibatalkan' },
];

export default function Orders({ orders, statusFilter }: OrdersProps) {
    return (
        <AccountLayout>
            <SeoHead title="Riwayat Pesanan" />

            <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs sm:p-6">
                <h1 className="text-lg font-semibold text-[#1D2320]">Riwayat Pesanan Saya</h1>

                <div className="mt-4 flex flex-wrap gap-2">
                    {TABS.map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => router.get('/account/orders', tab.key === 'all' ? {} : { status: tab.key })}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                                statusFilter === tab.key
                                    ? 'bg-[#1E4D3B] text-white'
                                    : 'bg-[#F6F4EF] text-[#1D2320] hover:bg-neutral-200/70'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {orders.data.length === 0 ? (
                    <div className="py-12 text-center">
                        <Package className="mx-auto h-10 w-10 text-neutral-300" />
                        <p className="mt-3 text-sm font-medium text-neutral-600">Belum ada pesanan pada status ini.</p>
                    </div>
                ) : (
                    <div className="mt-5 space-y-3">
                        {orders.data.map((order) => (
                            <div
                                key={order.id}
                                className="rounded-2xl border border-neutral-200/80 p-4 transition hover:border-[#1E4D3B]/40"
                            >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-sm font-semibold text-[#1D2320]">{order.order_number}</p>
                                        <p className="text-xs text-neutral-500">
                                            {formatDateID(order.created_at)} • {order.first_item_name}
                                            {order.items_count > 1 ? ` (+${order.items_count - 1} lainnya)` : ''}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <OrderStatusBadge status={order.order_status} />
                                        <PaymentStatusBadge status={order.payment_status} />
                                    </div>
                                </div>

                                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3">
                                    <div className="text-xs text-neutral-600">
                                        Total: <strong className="text-sm tabular-nums text-[#1E4D3B]">{formatIDR(order.total_amount)}</strong>
                                        {order.bank_name && <span className="ml-2">• {order.bank_name}</span>}
                                    </div>
                                    <Link
                                        href={`/account/orders/${order.order_number}`}
                                        className="rounded-full bg-[#1E4D3B] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#2D6A52]"
                                    >
                                        Detail &amp; Pembayaran
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <Pagination links={orders.links} />
            </div>
        </AccountLayout>
    );
}
