import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { BarChart3 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatIDR } from '@/lib/format';

interface ReportsProps {
    filters: { date_from: string; date_to: string };
    summary: {
        total_orders: number;
        paid_orders: number;
        cancelled_orders: number;
        gross_revenue: number;
        shipping_revenue: number;
        average_order_value: number;
    };
    dailySales: { date: string; total_orders: number; paid_revenue: number }[];
    topProducts: { product_name: string; sku: string; qty_sold: number; revenue: number }[];
}

export default function ReportsIndex({ filters, summary, dailySales, topProducts }: ReportsProps) {
    const [dateFrom, setDateFrom] = useState(filters.date_from);
    const [dateTo, setDateTo] = useState(filters.date_to);

    const submitFilter = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/admin/reports', { date_from: dateFrom, date_to: dateTo });
    };

    return (
        <AdminLayout title="Laporan Penjualan">
            <Head title="Laporan Penjualan — Admin" />

            <form
                onSubmit={submitFilter}
                className="mb-6 flex flex-wrap items-end gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-2xs"
            >
                <div>
                    <label className="block text-xs font-bold uppercase text-neutral-500">Dari Tanggal</label>
                    <input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        className="mt-1 rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold uppercase text-neutral-500">Sampai Tanggal</label>
                    <input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        className="mt-1 rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                    />
                </div>
                <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#174D38] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#36865B]"
                >
                    <BarChart3 className="h-4 w-4" />
                    Terapkan Filter
                </button>
            </form>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {[
                    { label: 'Total Pesanan', val: String(summary.total_orders) },
                    { label: 'Pesanan Lunas', val: String(summary.paid_orders) },
                    { label: 'Dibatalkan', val: String(summary.cancelled_orders) },
                    { label: 'Omzet Lunas', val: formatIDR(summary.gross_revenue) },
                    { label: 'Total Ongkir', val: formatIDR(summary.shipping_revenue) },
                    { label: 'Rata-rata Order', val: formatIDR(summary.average_order_value) },
                ].map((s) => (
                    <div key={s.label} className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-2xs">
                        <p className="text-xs text-neutral-500">{s.label}</p>
                        <p className="mt-1.5 text-lg font-extrabold text-[#174D38]">{s.val}</p>
                    </div>
                ))}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                    <h2 className="text-sm font-bold text-[#174D38]">Ringkasan Penjualan Harian</h2>
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm">
                            <thead className="border-b border-neutral-200 text-neutral-500">
                                <tr>
                                    <th className="py-2">Tanggal</th>
                                    <th className="py-2">Pesanan</th>
                                    <th className="py-2 text-right">Pendapatan Lunas</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100">
                                {dailySales.length === 0 ? (
                                    <tr>
                                        <td colSpan={3} className="py-6 text-center text-neutral-500">
                                            Belum ada transaksi pada rentang tanggal ini.
                                        </td>
                                    </tr>
                                ) : (
                                    dailySales.map((row) => (
                                        <tr key={row.date}>
                                            <td className="py-2.5 font-medium">{row.date}</td>
                                            <td className="py-2.5">{row.total_orders}</td>
                                            <td className="py-2.5 text-right font-bold text-[#174D38]">
                                                {formatIDR(row.paid_revenue)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                    <h2 className="text-sm font-bold text-[#174D38]">Produk Terlaris (Lunas)</h2>
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm">
                            <thead className="border-b border-neutral-200 text-neutral-500">
                                <tr>
                                    <th className="py-2">Produk</th>
                                    <th className="py-2">Terjual</th>
                                    <th className="py-2 text-right">Omzet</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100">
                                {topProducts.length === 0 ? (
                                    <tr>
                                        <td colSpan={3} className="py-6 text-center text-neutral-500">
                                            Belum ada penjualan lunas pada periode ini.
                                        </td>
                                    </tr>
                                ) : (
                                    topProducts.map((item) => (
                                        <tr key={item.sku}>
                                            <td className="py-2.5">
                                                <p className="font-bold text-[#242424]">{item.product_name}</p>
                                                <p className="text-[11px] text-neutral-400">{item.sku}</p>
                                            </td>
                                            <td className="py-2.5 font-semibold">{item.qty_sold} pcs</td>
                                            <td className="py-2.5 text-right font-bold text-[#174D38]">
                                                {formatIDR(item.revenue)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
