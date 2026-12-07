import React, { useEffect, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    ExternalLink,
    Landmark,
    MessageCircle,
    Truck,
    XCircle,
} from 'lucide-react';
import { SafeImage } from '@/Components/UI/SafeImage';
import { OrderStatusBadge, PaymentStatusBadge } from '@/Components/UI/StatusBadge';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatDateID, formatIDR } from '@/lib/format';
import type { OrderItemData, OrderSummaryData, PaymentData } from '@/types';

interface AdminOrderShowProps {
    order: OrderSummaryData & {
        customer: { id: number; name: string; email: string; phone: string | null } | null;
        items: OrderItemData[];
        payment: PaymentData | null;
        status_histories: {
            id: number;
            field: string;
            from_status: string | null;
            to_status: string;
            notes: string | null;
            changed_by_name: string;
            created_at: string | null;
        }[];
    };
    customerWhatsappUrl: string;
}

export default function OrderShow({ order, customerWhatsappUrl }: AdminOrderShowProps) {
    const [rejectOpen, setRejectOpen] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    const statusForm = useForm({
        order_status: order.order_status,
        tracking_number: order.tracking_number || '',
        notes: '',
    });

    useEffect(() => {
        statusForm.setData({
            order_status: order.order_status,
            tracking_number: order.tracking_number || '',
            notes: '',
        });
    }, [order.order_status, order.tracking_number]);

    const updateStatus = (e: React.FormEvent) => {
        e.preventDefault();
        statusForm.patch(`/admin/orders/${order.id}/status`, {
            onSuccess: () => statusForm.setData('notes', ''),
        });
    };

    const approvePayment = () => {
        if (!order.payment) return;
        router.post(`/admin/payments/${order.payment.id}/approve`);
    };

    const rejectPayment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!order.payment) return;
        router.post(
            `/admin/payments/${order.payment.id}/reject`,
            { rejection_reason: rejectionReason },
            {
                onSuccess: () => {
                    setRejectOpen(false);
                    setRejectionReason('');
                },
            }
        );
    };

    return (
        <AdminLayout title={`Detail Pesanan ${order.order_number}`}>
            <Head title={`Pesanan ${order.order_number} — Admin`} />

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#174D38] hover:underline">
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Daftar Pesanan
                </Link>
                <a
                    href={customerWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-bold text-white hover:bg-[#1fb658]"
                >
                    <MessageCircle className="h-4 w-4" />
                    Hubungi Pelanggan (WA)
                    <ExternalLink className="h-3.5 w-3.5" />
                </a>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left Column */}
                <div className="space-y-6 lg:col-span-7">
                    <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-lg font-extrabold text-[#174D38]">{order.order_number}</h2>
                                <p className="text-xs text-neutral-500">Dibuat pada {formatDateID(order.created_at)}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <OrderStatusBadge status={order.order_status} />
                                <PaymentStatusBadge status={order.payment_status} />
                            </div>
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-neutral-100 pt-4 sm:grid-cols-2">
                            <div>
                                <p className="text-xs font-bold uppercase text-neutral-500">Pelanggan & Penerima</p>
                                <p className="mt-1 text-sm font-bold text-[#242424]">{order.recipient_name}</p>
                                <p className="text-xs text-neutral-600">{order.recipient_whatsapp}</p>
                                {order.customer && (
                                    <p className="text-xs text-neutral-500">Akun: {order.customer.email}</p>
                                )}
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase text-neutral-500">Alamat Pengiriman</p>
                                <p className="mt-1 text-xs leading-relaxed text-neutral-700">
                                    {order.shipping_address}, {order.shipping_district}, {order.shipping_city}{' '}
                                    {order.shipping_postal_code}
                                </p>
                                <p className="mt-1 text-xs font-semibold text-[#36865B]">
                                    Kurir: {order.shipping_method_name}
                                </p>
                            </div>
                        </div>

                        {order.notes && (
                            <div className="mt-3 rounded-xl bg-[#FFF9EF] p-3 text-xs text-neutral-700">
                                <strong>Catatan Pembeli:</strong> {order.notes}
                            </div>
                        )}
                    </div>

                    {/* Items */}
                    <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                        <h3 className="text-sm font-bold text-[#174D38]">Daftar Produk Dipesan</h3>
                        <div className="mt-3 divide-y divide-neutral-100">
                            {order.items.map((item) => (
                                <div key={item.id} className="flex items-center gap-3 py-3">
                                    <SafeImage
                                        src={item.image}
                                        alt={item.product_name}
                                        className="h-12 w-12 shrink-0 rounded-xl object-cover"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-bold text-[#242424]">{item.product_name}</p>
                                        <p className="text-xs text-neutral-500">
                                            SKU: {item.sku} • {item.quantity} × {formatIDR(item.unit_price)}
                                        </p>
                                    </div>
                                    <p className="shrink-0 text-sm font-bold text-[#174D38]">{formatIDR(item.subtotal)}</p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-3 space-y-1 border-t border-neutral-100 pt-3 text-sm">
                            <div className="flex justify-between text-neutral-600">
                                <span>Subtotal</span>
                                <span>{formatIDR(order.subtotal)}</span>
                            </div>
                            <div className="flex justify-between text-neutral-600">
                                <span>Ongkos Kirim</span>
                                <span>{formatIDR(order.shipping_fee)}</span>
                            </div>
                            <div className="flex justify-between text-base font-extrabold text-[#174D38]">
                                <span>Total Pembayaran</span>
                                <span>{formatIDR(order.total_amount)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Status History */}
                    <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                        <h3 className="text-sm font-bold text-[#174D38]">Histori Aktivitas Transaksi</h3>
                        <div className="mt-3 space-y-3">
                            {order.status_histories.map((h) => (
                                <div key={h.id} className="border-l-2 border-[#174D38]/30 pl-3 text-xs">
                                    <p className="font-bold text-[#242424]">
                                        {h.field}: {h.from_status ? `${h.from_status} → ` : ''}
                                        {h.to_status}
                                    </p>
                                    {h.notes && <p className="text-neutral-600">{h.notes}</p>}
                                    <p className="text-[11px] text-neutral-400">
                                        Oleh {h.changed_by_name} • {formatDateID(h.created_at)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Payment Verification + Order Status */}
                <div className="space-y-6 lg:col-span-5">
                    {order.payment && (
                        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                            <h3 className="flex items-center gap-2 text-sm font-bold text-[#174D38]">
                                <Landmark className="h-4 w-4 text-[#D6A84B]" />
                                Verifikasi Pembayaran Manual
                            </h3>
                            <div className="mt-3 rounded-xl bg-[#FFF9EF] p-3 text-xs">
                                <p className="font-bold text-[#174D38]">{order.payment.bank_name}</p>
                                <p className="font-semibold">
                                    {order.payment.account_number} a.n. {order.payment.account_name}
                                </p>
                                <p className="mt-1 text-base font-extrabold text-[#174D38]">
                                    {formatIDR(order.payment.amount)}
                                </p>
                            </div>

                            {order.payment.proofs.length > 0 ? (
                                <div className="mt-4 space-y-2.5">
                                    {order.payment.proofs.map((proof) => (
                                        <div key={proof.id} className="rounded-xl border border-neutral-200 p-3 text-xs">
                                            <div className="flex items-center justify-between">
                                                <span className="font-bold text-[#242424]">{proof.sender_name || '-'}</span>
                                                <span className="rounded-full bg-neutral-100 px-2 py-0.5 font-bold uppercase">
                                                    {proof.status}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-neutral-600">
                                                Nominal: {formatIDR(proof.transfer_amount)} • Tgl: {proof.transfer_date}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => setPreviewImage(proof.preview_url)}
                                                className="mt-2 font-bold text-[#174D38] hover:underline"
                                            >
                                                Lihat Gambar Bukti Transfer
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="mt-3 text-xs text-neutral-500">Pelanggan belum mengunggah bukti transfer.</p>
                            )}

                            {order.payment.status !== 'paid' && order.order_status !== 'cancelled' && (
                                <div className="mt-4 grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={approvePayment}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#174D38] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#36865B]"
                                    >
                                        <CheckCircle2 className="h-4 w-4" />
                                        Setujui Bayar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setRejectOpen(true)}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-rose-700"
                                    >
                                        <XCircle className="h-4 w-4" />
                                        Tolak Bayar
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Update Order Status */}
                    <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                        <h3 className="flex items-center gap-2 text-sm font-bold text-[#174D38]">
                            <Truck className="h-4 w-4 text-[#D6A84B]" />
                            Perbarui Status Pengiriman & Pesanan
                        </h3>

                        <form onSubmit={updateStatus} className="mt-4 space-y-3">
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Status Pesanan</label>
                                <select
                                    value={statusForm.data.order_status}
                                    onChange={(e) => statusForm.setData('order_status', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                >
                                    <option value="pending">Pending (Menunggu)</option>
                                    <option value="processing">Processing (Diproses)</option>
                                    <option value="shipped">Shipped (Dikirim)</option>
                                    <option value="completed">Completed (Selesai)</option>
                                    <option value="cancelled">Cancelled (Dibatalkan)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Nomor Resi (Opsional)</label>
                                <input
                                    type="text"
                                    value={statusForm.data.tracking_number}
                                    onChange={(e) => statusForm.setData('tracking_number', e.target.value)}
                                    placeholder="Contoh: JNE123456789"
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Catatan</label>
                                <input
                                    type="text"
                                    value={statusForm.data.notes}
                                    onChange={(e) => statusForm.setData('notes', e.target.value)}
                                    placeholder="Catatan pembaruan status"
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={statusForm.processing}
                                className="w-full rounded-xl bg-[#174D38] py-2.5 text-sm font-bold text-white hover:bg-[#36865B] disabled:opacity-50"
                            >
                                {statusForm.processing ? 'Menyimpan...' : 'Simpan Status Pesanan'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            {/* Reject Modal */}
            {rejectOpen && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
                        <h3 className="text-base font-bold text-rose-700">Tolak Bukti Pembayaran</h3>
                        <form onSubmit={rejectPayment} className="mt-4 space-y-3">
                            <textarea
                                required
                                minLength={5}
                                rows={3}
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                placeholder="Tuliskan alasan penolakan yang jelas untuk pelanggan..."
                                className="w-full rounded-xl border border-neutral-200 p-3 text-sm"
                            />
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setRejectOpen(false)} className="rounded-xl border px-4 py-2 text-sm">
                                    Batal
                                </button>
                                <button type="submit" className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white">
                                    Tolak Pembayaran
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Proof Image Preview Modal */}
            {previewImage && (
                <div
                    className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4"
                    onClick={() => setPreviewImage(null)}
                >
                    <img
                        src={previewImage}
                        alt="Bukti Transfer"
                        className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
                    />
                </div>
            )}
        </AdminLayout>
    );
}
