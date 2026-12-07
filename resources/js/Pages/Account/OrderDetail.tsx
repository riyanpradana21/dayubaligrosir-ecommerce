import React, { useEffect, useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Copy,
    ExternalLink,
    Landmark,
    MessageCircle,
    Truck,
    Upload,
} from 'lucide-react';
import { SafeImage } from '@/Components/UI/SafeImage';
import { OrderStatusBadge, PaymentStatusBadge } from '@/Components/UI/StatusBadge';
import { SeoHead } from '@/Components/UI/SeoHead';
import { useToast } from '@/Components/UI/ToastProvider';
import { AccountLayout } from '@/Layouts/AccountLayout';
import { getEchoInstance } from '@/lib/echo';
import { formatDateID, formatIDR } from '@/lib/format';
import type { OrderItemData, OrderSummaryData, PaymentData, SharedPageProps } from '@/types';

interface OrderDetailProps {
    order: OrderSummaryData & {
        items: OrderItemData[];
        payment: PaymentData | null;
        status_histories: {
            id: number;
            field: string;
            from_status: string | null;
            to_status: string;
            notes: string | null;
            created_at: string | null;
        }[];
        can_upload_proof: boolean;
    };
    whatsappUrl: string;
}

export default function OrderDetail({ order, whatsappUrl }: OrderDetailProps) {
    const { reverb } = usePage<SharedPageProps>().props;
    const { showToast } = useToast();
    const [proofPreview, setProofPreview] = useState<string | null>(null);
    const [copiedAccount, setCopiedAccount] = useState(false);

    useEffect(() => {
        return () => {
            if (proofPreview) URL.revokeObjectURL(proofPreview);
        };
    }, [proofPreview]);

    useEffect(() => {
        const echo = getEchoInstance(reverb);
        if (!echo) return;

        try {
            const channel = echo.private(`orders.${order.id}`);
            const onUpdate = (msg: string) => {
                showToast(msg, 'info');
                router.reload();
            };

            channel.listen('.payment.verified', () => onUpdate('Pembayaran Anda telah diverifikasi admin!'));
            channel.listen('.payment.rejected', () => onUpdate('Bukti pembayaran ditolak. Silakan cek alasan dan unggah ulang.'));
            channel.listen('.order.status_updated', () => onUpdate('Status pesanan Anda diperbarui!'));

            return () => {
                echo.leave(`private-orders.${order.id}`);
            };
        } catch {
            // Keep DB state authoritative when Reverb is offline
        }
    }, [order.id, reverb, showToast]);

    const { data, setData, post, processing, errors, reset } = useForm({
        proof: null as File | null,
        sender_name: order.recipient_name,
        transfer_amount: String(order.total_amount),
        transfer_date: new Date().toISOString().slice(0, 10),
        notes: '',
    });

    const submitProof = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/account/orders/${order.order_number}/payment-proof`, {
            forceFormData: true,
            onSuccess: () => {
                reset('proof', 'notes');
                setProofPreview(null);
            },
        });
    };

    return (
        <AccountLayout>
            <SeoHead title={`Detail Pesanan ${order.order_number}`} />

            <div className="space-y-6">
                <div className="rounded-3xl border border-[#174D38]/10 bg-white p-5 shadow-2xs sm:p-6">
                    <Link href="/account/orders" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#36865B] hover:underline">
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Kembali ke Daftar Pesanan
                    </Link>

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-xl font-extrabold text-[#174D38]">{order.order_number}</h1>
                            <p className="text-xs text-neutral-500">Dibuat pada {formatDateID(order.created_at)}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <OrderStatusBadge status={order.order_status} />
                            <PaymentStatusBadge status={order.payment_status} />
                        </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1fb658]"
                        >
                            <MessageCircle className="h-4 w-4" />
                            Kirim Pesanan ke WhatsApp
                            <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                    </div>
                </div>

                {/* Shipping + Bank */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="rounded-3xl border border-[#174D38]/10 bg-white p-5 shadow-2xs">
                        <h2 className="flex items-center gap-2 text-sm font-bold text-[#174D38]">
                            <Truck className="h-4 w-4 text-[#D6A84B]" />
                            Informasi Pengiriman
                        </h2>
                        <div className="mt-3 space-y-1 text-sm text-neutral-700">
                            <p className="font-bold text-[#242424]">{order.recipient_name}</p>
                            <p className="text-xs text-neutral-500">{order.recipient_whatsapp}</p>
                            <p className="pt-1 text-xs leading-relaxed">
                                {order.shipping_address}, {order.shipping_district}, {order.shipping_city}{' '}
                                {order.shipping_postal_code}
                            </p>
                            <p className="pt-2 text-xs font-semibold text-[#36865B]">
                                Kurir: {order.shipping_method_name}
                                {order.tracking_number && ` • Resi: ${order.tracking_number}`}
                            </p>
                        </div>
                    </div>

                    {order.payment && (
                        <div className="rounded-3xl border border-[#174D38]/10 bg-white p-5 shadow-2xs">
                            <h2 className="flex items-center gap-2 text-sm font-bold text-[#174D38]">
                                <Landmark className="h-4 w-4 text-[#D6A84B]" />
                                Pembayaran Transfer Bank
                            </h2>
                            <div className="mt-3 space-y-1 text-sm">
                                <p className="font-semibold text-[#174D38]">{order.payment.bank_name}</p>
                                <div className="flex items-center gap-2">
                                    <p className="text-base font-bold tabular-nums">{order.payment.account_number}</p>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            navigator.clipboard?.writeText(order.payment!.account_number);
                                            setCopiedAccount(true);
                                            showToast('Nomor rekening berhasil disalin.', 'success');
                                            window.setTimeout(() => setCopiedAccount(false), 2000);
                                        }}
                                        className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-2.5 py-0.5 text-[11px] font-medium text-[#174D38] hover:border-[#174D38]"
                                    >
                                        <Copy className="h-3 w-3" />
                                        {copiedAccount ? 'Tersalin' : 'Salin'}
                                    </button>
                                </div>
                                <p className="text-xs text-neutral-600">a.n. {order.payment.account_name}</p>
                                <p className="pt-2 text-sm font-bold tabular-nums text-[#174D38]">
                                    Total: {formatIDR(order.payment.amount)}
                                </p>
                                {order.payment.rejection_reason && (
                                    <p className="mt-2 rounded-xl bg-rose-50 p-2.5 text-xs font-semibold text-rose-700">
                                        Alasan penolakan: {order.payment.rejection_reason}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Items */}
                <div className="rounded-3xl border border-[#174D38]/10 bg-white p-5 shadow-2xs sm:p-6">
                    <h2 className="text-base font-bold text-[#174D38]">Daftar Produk</h2>
                    <div className="mt-4 divide-y divide-neutral-100">
                        {order.items.map((item) => (
                            <div key={item.id} className="flex items-center gap-3 py-3">
                                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#FFF9EF]">
                                    <SafeImage src={item.image} alt={item.product_name} className="h-full w-full object-cover" />
                                </div>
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

                    <div className="mt-4 space-y-1.5 border-t border-neutral-100 pt-4 text-sm">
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

                {/* Upload Proof + History */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="rounded-3xl border border-[#174D38]/10 bg-white p-5 shadow-2xs">
                        <h2 className="flex items-center gap-2 text-base font-bold text-[#174D38]">
                            <Upload className="h-4 w-4 text-[#D6A84B]" />
                            Bukti Transfer
                        </h2>

                        {order.payment?.proofs && order.payment.proofs.length > 0 && (
                            <div className="mt-3 space-y-2.5">
                                {order.payment.proofs.map((proof) => (
                                    <div key={proof.id} className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 p-3 text-xs">
                                        <div>
                                            <p className="font-bold text-[#242424]">{proof.sender_name || proof.original_filename}</p>
                                            <p className="text-neutral-500">
                                                {formatIDR(proof.transfer_amount)} • {proof.transfer_date}
                                            </p>
                                            {proof.review_notes && <p className="mt-1 text-neutral-600">{proof.review_notes}</p>}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="rounded-full bg-neutral-100 px-2 py-0.5 font-bold uppercase">
                                                {proof.status}
                                            </span>
                                            <a
                                                href={proof.preview_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="font-bold text-[#174D38] hover:underline"
                                            >
                                                Lihat
                                            </a>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {order.can_upload_proof && (
                            <form onSubmit={submitProof} className="mt-4 space-y-3 border-t border-neutral-100 pt-4">
                                <input
                                    type="text"
                                    required
                                    value={data.sender_name}
                                    onChange={(e) => setData('sender_name', e.target.value)}
                                    placeholder="Nama Pengirim"
                                    className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                                <div className="grid grid-cols-2 gap-2">
                                    <input
                                        type="number"
                                        required
                                        value={data.transfer_amount}
                                        onChange={(e) => setData('transfer_amount', e.target.value)}
                                        className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                    />
                                    <input
                                        type="date"
                                        required
                                        value={data.transfer_date}
                                        onChange={(e) => setData('transfer_date', e.target.value)}
                                        className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                    />
                                </div>
                                {proofPreview && (
                                    <img
                                        src={proofPreview}
                                        alt="Pratinjau bukti transfer"
                                        className="h-36 w-full rounded-xl border border-neutral-200 bg-neutral-50 object-contain"
                                    />
                                )}
                                <input
                                    type="file"
                                    required
                                    accept=".jpg,.jpeg,.png,.webp"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0] || null;
                                        setData('proof', file);
                                        if (proofPreview) URL.revokeObjectURL(proofPreview);
                                        setProofPreview(file ? URL.createObjectURL(file) : null);
                                    }}
                                    className="w-full rounded-xl border border-dashed border-neutral-300 px-3 py-2 text-xs"
                                />
                                {errors.proof && <p className="text-xs text-rose-600">{errors.proof}</p>}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-full bg-[#174D38] py-2.5 text-sm font-semibold text-white hover:bg-[#36865B] disabled:opacity-50"
                                >
                                    {processing ? 'Mengunggah...' : 'Unggah Bukti Baru'}
                                </button>
                            </form>
                        )}
                    </div>

                    <div className="rounded-3xl border border-[#174D38]/10 bg-white p-5 shadow-2xs">
                        <h2 className="text-base font-bold text-[#174D38]">Histori Status Pesanan</h2>
                        <div className="mt-4 space-y-3">
                            {order.status_histories.map((h) => (
                                <div key={h.id} className="border-l-2 border-[#174D38]/30 pl-3 text-xs">
                                    <p className="font-bold text-[#242424]">
                                        {h.field === 'payment_status' ? 'Pembayaran' : 'Pesanan'}: {h.to_status.toUpperCase()}
                                    </p>
                                    {h.notes && <p className="mt-0.5 text-neutral-600">{h.notes}</p>}
                                    <p className="mt-0.5 text-[11px] text-neutral-400">{formatDateID(h.created_at)}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AccountLayout>
    );
}
