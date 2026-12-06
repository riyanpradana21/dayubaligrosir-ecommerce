import React, { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Copy,
    ExternalLink,
    Landmark,
    MessageCircle,
    Package,
    Upload,
} from 'lucide-react';
import { OrderStatusBadge, PaymentStatusBadge } from '@/Components/UI/StatusBadge';
import { SeoHead } from '@/Components/UI/SeoHead';
import { useToast } from '@/Components/UI/ToastProvider';
import { StorefrontLayout } from '@/Layouts/StorefrontLayout';
import { formatIDR } from '@/lib/format';
import type { OrderItemData, OrderSummaryData, PaymentData } from '@/types';

interface OrderSuccessProps {
    order: OrderSummaryData & {
        items: OrderItemData[];
        payment: PaymentData | null;
        can_upload_proof: boolean;
    };
    whatsappUrl: string;
    whatsappPreview: string;
}

export default function OrderSuccess({ order, whatsappUrl, whatsappPreview }: OrderSuccessProps) {
    const { showToast } = useToast();
    const [copied, setCopied] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        proof: null as File | null,
        sender_name: order.recipient_name,
        transfer_amount: String(order.total_amount),
        transfer_date: new Date().toISOString().slice(0, 10),
        notes: '',
    });

    const copyAccountNumber = () => {
        if (!order.payment?.account_number) return;
        navigator.clipboard?.writeText(order.payment.account_number);
        setCopied(true);
        showToast('Nomor rekening berhasil disalin.', 'success');
        setTimeout(() => setCopied(false), 2000);
    };

    const submitProof = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/account/orders/${order.order_number}/payment-proof`, {
            forceFormData: true,
            onSuccess: () => reset('proof', 'notes'),
        });
    };

    return (
        <StorefrontLayout>
            <SeoHead title={`Pesanan Berhasil ${order.order_number}`} />

            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="rounded-3xl border border-[#174D38]/15 bg-white p-6 text-center shadow-sm sm:p-8">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-[#36865B]">
                        <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h1 className="mt-4 font-serif text-2xl font-bold text-[#174D38] sm:text-3xl">
                        Pesanan Berhasil Dibuat!
                    </h1>
                    <p className="mt-2 text-sm text-neutral-600">
                        Nomor Pesanan Anda: <strong className="text-[#174D38]">{order.order_number}</strong>
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                        <OrderStatusBadge status={order.order_status} />
                        <PaymentStatusBadge status={order.payment_status} />
                    </div>

                    {/* WhatsApp Personal Notification CTA */}
                    <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-left">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="flex items-center gap-2 text-base font-bold text-[#174D38]">
                                    <MessageCircle className="h-5 w-5 text-[#25D366]" />
                                    Konfirmasi Pesanan via WhatsApp Pribadi
                                </h2>
                                <p className="mt-1 text-xs leading-relaxed text-neutral-700">
                                    Klik tombol di samping untuk membuka aplikasi WhatsApp atau WhatsApp Web dengan format pesan pesanan yang sudah terisi otomatis, lalu tekan tombol <strong>Send / Kirim</strong> di WhatsApp Anda.
                                </p>
                            </div>
                            <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#1fb658]"
                            >
                                <MessageCircle className="h-4 w-4" />
                                Kirim Pesanan ke WhatsApp
                                <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                        </div>
                        <details className="mt-3">
                            <summary className="cursor-pointer text-xs font-semibold text-[#174D38] hover:underline">
                                Lihat pratinjau pesan WhatsApp
                            </summary>
                            <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-white p-3 font-sans text-xs text-neutral-700">
                                {whatsappPreview}
                            </pre>
                        </details>
                    </div>
                </div>

                {/* Payment Instructions + Upload Proof */}
                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-6">
                        {order.payment && (
                            <div className="rounded-3xl border border-[#174D38]/10 bg-white p-6 shadow-2xs">
                                <h2 className="flex items-center gap-2 text-base font-bold text-[#174D38]">
                                    <Landmark className="h-4 w-4 text-[#D6A84B]" />
                                    Instruksi Transfer Bank
                                </h2>
                                <div className="mt-4 rounded-2xl bg-[#FFF9EF] p-4">
                                    <p className="text-xs font-bold uppercase tracking-wider text-[#36865B]">
                                        {order.payment.bank_name}
                                    </p>
                                    <div className="mt-2 flex items-center justify-between gap-2">
                                        <span className="text-xl font-extrabold tracking-wide text-[#174D38]">
                                            {order.payment.account_number}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={copyAccountNumber}
                                            className="inline-flex items-center gap-1 rounded-lg border border-[#174D38]/20 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#174D38] hover:bg-[#174D38] hover:text-white"
                                        >
                                            <Copy className="h-3.5 w-3.5" />
                                            {copied ? 'Tersalin' : 'Salin'}
                                        </button>
                                    </div>
                                    <p className="mt-1 text-xs text-neutral-600">
                                        Atas Nama: <strong>{order.payment.account_name}</strong>
                                    </p>
                                    <div className="mt-3 border-t border-[#174D38]/10 pt-3">
                                        <p className="text-xs text-neutral-500">Total yang harus ditransfer:</p>
                                        <p className="text-2xl font-extrabold text-[#174D38]">
                                            {formatIDR(order.payment.amount)}
                                        </p>
                                    </div>
                                </div>

                                <ol className="mt-4 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-neutral-600">
                                    <li>Lakukan transfer sesuai nominal tepat di atas ke rekening yang tertera.</li>
                                    <li>Simpan foto atau tangkapan layar bukti transfer Anda.</li>
                                    <li>Unggah bukti transfer pada formulir di halaman ini atau di halaman detail pesanan.</li>
                                    <li>Admin akan memverifikasi pembayaran dan memproses pengiriman pesanan Anda.</li>
                                </ol>
                            </div>
                        )}

                        <div className="rounded-3xl border border-[#174D38]/10 bg-white p-6 shadow-2xs">
                            <h2 className="flex items-center gap-2 text-base font-bold text-[#174D38]">
                                <Package className="h-4 w-4 text-[#D6A84B]" />
                                Item Pesanan ({order.items.length})
                            </h2>
                            <div className="mt-4 space-y-3">
                                {order.items.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold text-[#242424]">{item.product_name}</p>
                                            <p className="text-xs text-neutral-500">
                                                {item.quantity} × {formatIDR(item.unit_price)}
                                            </p>
                                        </div>
                                        <p className="shrink-0 font-bold text-[#174D38]">
                                            {formatIDR(item.subtotal)}
                                        </p>
                                    </div>
                                ))}
                                <div className="border-t border-neutral-100 pt-3 text-xs text-neutral-600">
                                    <div className="flex justify-between">
                                        <span>Ongkos Kirim ({order.shipping_method_name})</span>
                                        <span>{formatIDR(order.shipping_fee)}</span>
                                    </div>
                                    <div className="mt-1.5 flex justify-between text-sm font-extrabold text-[#174D38]">
                                        <span>Total</span>
                                        <span>{formatIDR(order.total_amount)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Upload Payment Proof */}
                    <div className="lg:col-span-6">
                        <div className="rounded-3xl border border-[#174D38]/10 bg-white p-6 shadow-2xs">
                            <h2 className="flex items-center gap-2 text-base font-bold text-[#174D38]">
                                <Upload className="h-4 w-4 text-[#D6A84B]" />
                                Unggah Bukti Transfer
                            </h2>
                            <p className="mt-1 text-xs text-neutral-500">
                                Format yang diterima: JPG, JPEG, PNG, atau WebP (maksimal 5 MB).
                            </p>

                            {order.can_upload_proof ? (
                                <form onSubmit={submitProof} className="mt-4 space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                                            Nama Pengirim di Rekening
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={data.sender_name}
                                            onChange={(e) => setData('sender_name', e.target.value)}
                                            className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                                        />
                                        {errors.sender_name && (
                                            <p className="mt-1 text-xs text-rose-600">{errors.sender_name}</p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                                                Nominal Transfer (Rp)
                                            </label>
                                            <input
                                                type="number"
                                                required
                                                min={1}
                                                value={data.transfer_amount}
                                                onChange={(e) => setData('transfer_amount', e.target.value)}
                                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                                                Tanggal Transfer
                                            </label>
                                            <input
                                                type="date"
                                                required
                                                value={data.transfer_date}
                                                onChange={(e) => setData('transfer_date', e.target.value)}
                                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                                            File Bukti Transfer
                                        </label>
                                        <input
                                            type="file"
                                            required
                                            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                            onChange={(e) => setData('proof', e.target.files?.[0] || null)}
                                            className="mt-1.5 w-full rounded-xl border border-dashed border-[#174D38]/30 bg-[#FFF9EF]/60 px-3 py-3 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-[#174D38] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                                        />
                                        {errors.proof && <p className="mt-1 text-xs text-rose-600">{errors.proof}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                                            Catatan Tambahan (Opsional)
                                        </label>
                                        <input
                                            type="text"
                                            value={data.notes}
                                            onChange={(e) => setData('notes', e.target.value)}
                                            placeholder="Catatan untuk admin"
                                            className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full rounded-xl bg-[#174D38] py-3.5 text-sm font-bold text-white transition hover:bg-[#36865B] disabled:opacity-50"
                                    >
                                        {processing ? 'Mengunggah Bukti...' : 'Kirim Bukti Pembayaran'}
                                    </button>
                                </form>
                            ) : (
                                <p className="mt-4 rounded-xl bg-neutral-50 p-4 text-sm text-neutral-600">
                                    Pembayaran untuk pesanan ini sudah terverifikasi atau pesanan telah dibatalkan.
                                </p>
                            )}

                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4 text-xs font-semibold">
                                <Link href={`/account/orders/${order.order_number}`} className="text-[#174D38] hover:underline">
                                    Lihat Detail Pesanan Lengkap
                                </Link>
                                <Link href="/shop" className="text-[#36865B] hover:underline">
                                    Lanjut Belanja
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </StorefrontLayout>
    );
}
