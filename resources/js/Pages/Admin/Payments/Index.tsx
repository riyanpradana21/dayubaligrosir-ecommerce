import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { CheckCircle2, Eye, Search, XCircle } from 'lucide-react';
import { Pagination } from '@/Components/UI/Pagination';
import { PaymentStatusBadge } from '@/Components/UI/StatusBadge';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatDateID, formatIDR } from '@/lib/format';
import type { PaginatedData } from '@/types';

interface PaymentRow {
    id: number;
    order_id: number;
    order_number: string | null;
    order_status: string | null;
    recipient_name: string | null;
    bank_name: string;
    account_name: string;
    account_number: string;
    amount: number;
    status: string;
    rejection_reason: string | null;
    verified_at: string | null;
    created_at: string | null;
    proofs: {
        id: number;
        sender_name: string | null;
        transfer_amount: number | null;
        transfer_date: string | null;
        status: string;
        preview_url: string;
    }[];
}

export default function PaymentsIndex({
    payments,
    filters,
}: {
    payments: PaginatedData<PaymentRow>;
    filters: { status: string; search: string };
}) {
    const [search, setSearch] = useState(filters.search);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [rejectTarget, setRejectTarget] = useState<PaymentRow | null>(null);
    const [reason, setReason] = useState('');

    const applyFilter = (next: Partial<typeof filters>) => {
        router.get('/admin/payments', { ...filters, ...next }, { preserveState: true });
    };

    const submitReject = (e: React.FormEvent) => {
        e.preventDefault();
        if (!rejectTarget) return;
        router.post(
            `/admin/payments/${rejectTarget.id}/reject`,
            { rejection_reason: reason },
            {
                onSuccess: () => {
                    setRejectTarget(null);
                    setReason('');
                },
            }
        );
    };

    return (
        <AdminLayout title="Verifikasi Pembayaran">
            <Head title="Pembayaran — Admin" />

            <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilter({ search });
                    }}
                    className="relative min-w-[220px] flex-1"
                >
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nomor order atau nama penerima..."
                        className="w-full rounded-xl border border-neutral-200 py-2 pl-9 pr-3 text-sm"
                    />
                </form>

                <select
                    value={filters.status}
                    onChange={(e) => applyFilter({ status: e.target.value })}
                    className="rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                >
                    <option value="all">Semua Status</option>
                    <option value="submitted">Menunggu Verifikasi</option>
                    <option value="pending">Belum Dibayar</option>
                    <option value="paid">Lunas</option>
                    <option value="rejected">Ditolak</option>
                </select>
            </div>

            <div className="space-y-3">
                {payments.data.map((p) => {
                    const latestProof = p.proofs[0];
                    return (
                        <div key={p.id} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Link href={`/admin/orders/${p.order_id}`} className="text-sm font-extrabold text-[#174D38] hover:underline">
                                            {p.order_number}
                                        </Link>
                                        <PaymentStatusBadge status={p.status} />
                                    </div>
                                    <p className="mt-1 text-xs text-neutral-600">
                                        {p.recipient_name} • {p.bank_name} ({p.account_number}) • {formatDateID(p.created_at)}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="mr-2 text-base font-extrabold text-[#174D38]">{formatIDR(p.amount)}</span>
                                    {latestProof && (
                                        <button
                                            type="button"
                                            onClick={() => setPreviewUrl(latestProof.preview_url)}
                                            className="inline-flex items-center gap-1 rounded-xl border border-neutral-200 px-3 py-1.5 text-xs font-bold text-[#174D38] hover:bg-[#FFF9EF]"
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            Lihat Bukti
                                        </button>
                                    )}
                                    {p.status !== 'paid' && p.order_status !== 'cancelled' && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => router.post(`/admin/payments/${p.id}/approve`)}
                                                className="inline-flex items-center gap-1 rounded-xl bg-[#174D38] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#36865B]"
                                            >
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                Setujui
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setRejectTarget(p)}
                                                className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                                            >
                                                <XCircle className="h-3.5 w-3.5" />
                                                Tolak
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <Pagination links={payments.links} />

            {previewUrl && (
                <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4" onClick={() => setPreviewUrl(null)}>
                    <img src={previewUrl} alt="Bukti Transfer" className="max-h-[85vh] max-w-full rounded-2xl object-contain" />
                </div>
            )}

            {rejectTarget && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
                        <h3 className="text-base font-bold text-rose-700">Tolak Pembayaran {rejectTarget.order_number}</h3>
                        <form onSubmit={submitReject} className="mt-4 space-y-3">
                            <textarea
                                required
                                minLength={5}
                                rows={3}
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="Tuliskan alasan penolakan..."
                                className="w-full rounded-xl border border-neutral-200 p-3 text-sm"
                            />
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setRejectTarget(null)} className="rounded-xl border px-4 py-2 text-sm">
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
        </AdminLayout>
    );
}
