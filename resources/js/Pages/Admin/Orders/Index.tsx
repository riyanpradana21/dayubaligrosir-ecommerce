import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Eye, Search } from 'lucide-react';
import { Pagination } from '@/Components/UI/Pagination';
import { OrderStatusBadge, PaymentStatusBadge } from '@/Components/UI/StatusBadge';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatDateID, formatIDR } from '@/lib/format';
import type { OrderSummaryData, PaginatedData } from '@/types';

interface OrdersIndexProps {
    orders: PaginatedData<
        OrderSummaryData & {
            customer_name: string | null;
            customer_email: string | null;
            items_count: number;
            bank_name: string | null;
        }
    >;
    filters: {
        search: string;
        order_status: string;
        payment_status: string;
        date_from: string;
        date_to: string;
    };
}

export default function OrdersIndex({ orders, filters }: OrdersIndexProps) {
    const [search, setSearch] = useState(filters.search);

    const applyFilter = (next: Partial<typeof filters>) => {
        router.get('/admin/orders', { ...filters, ...next }, { preserveState: true, preserveScroll: true });
    };

    return (
        <AdminLayout title="Daftar Pesanan">
            <Head title="Pesanan — Admin" />

            <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-neutral-200 bg-white p-4 md:grid-cols-12">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilter({ search });
                    }}
                    className="relative md:col-span-4"
                >
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari No. Order / Penerima..."
                        className="w-full rounded-xl border border-neutral-200 py-2 pl-9 pr-3 text-sm"
                    />
                </form>

                <select
                    value={filters.order_status}
                    onChange={(e) => applyFilter({ order_status: e.target.value })}
                    className="rounded-xl border border-neutral-200 px-3 py-2 text-sm md:col-span-2"
                >
                    <option value="all">Semua Status Order</option>
                    <option value="pending">Pending</option>
                    <option value="processing">Diproses</option>
                    <option value="shipped">Dikirim</option>
                    <option value="completed">Selesai</option>
                    <option value="cancelled">Dibatalkan</option>
                </select>

                <select
                    value={filters.payment_status}
                    onChange={(e) => applyFilter({ payment_status: e.target.value })}
                    className="rounded-xl border border-neutral-200 px-3 py-2 text-sm md:col-span-2"
                >
                    <option value="all">Semua Pembayaran</option>
                    <option value="pending">Belum Dibayar</option>
                    <option value="submitted">Menunggu Verifikasi</option>
                    <option value="paid">Lunas</option>
                    <option value="rejected">Ditolak</option>
                </select>

                <input
                    type="date"
                    value={filters.date_from}
                    onChange={(e) => applyFilter({ date_from: e.target.value })}
                    className="rounded-xl border border-neutral-200 px-3 py-2 text-sm md:col-span-2"
                />
                <input
                    type="date"
                    value={filters.date_to}
                    onChange={(e) => applyFilter({ date_to: e.target.value })}
                    className="rounded-xl border border-neutral-200 px-3 py-2 text-sm md:col-span-2"
                />
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xs md:block">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-neutral-200 bg-[#FFF9EF] text-xs uppercase text-neutral-600">
                            <tr>
                                <th className="px-4 py-3">Order</th>
                                <th className="px-4 py-3">Pelanggan</th>
                                <th className="px-4 py-3">Total</th>
                                <th className="px-4 py-3">Pembayaran</th>
                                <th className="px-4 py-3">Status Pesanan</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                            {orders.data.map((o) => (
                                <tr key={o.id} className="hover:bg-neutral-50/60">
                                    <td className="px-4 py-3">
                                        <p className="font-bold text-[#174D38]">{o.order_number}</p>
                                        <p className="text-xs text-neutral-500">{formatDateID(o.created_at)}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="font-semibold text-[#242424]">{o.recipient_name}</p>
                                        <p className="text-xs text-neutral-500">{o.recipient_whatsapp}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="font-bold text-[#174D38]">{formatIDR(o.total_amount)}</p>
                                        <p className="text-xs text-neutral-500">{o.items_count} item</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <PaymentStatusBadge status={o.payment_status} />
                                        <p className="mt-1 text-xs text-neutral-500">{o.bank_name}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <OrderStatusBadge status={o.order_status} />
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Link
                                            href={`/admin/orders/${o.id}`}
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D38] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#36865B]"
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            Detail
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Mobile List */}
            <div className="space-y-3 md:hidden">
                {orders.data.map((o) => (
                    <Link
                        key={o.id}
                        href={`/admin/orders/${o.id}`}
                        className="block rounded-2xl border border-neutral-200 bg-white p-4 shadow-2xs"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-[#174D38]">{o.order_number}</span>
                            <span className="text-sm font-extrabold">{formatIDR(o.total_amount)}</span>
                        </div>
                        <p className="mt-1 text-xs text-neutral-600">{o.recipient_name} • {o.items_count} item</p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                            <OrderStatusBadge status={o.order_status} />
                            <PaymentStatusBadge status={o.payment_status} />
                        </div>
                    </Link>
                ))}
            </div>

            <Pagination links={orders.links} />
        </AdminLayout>
    );
}
