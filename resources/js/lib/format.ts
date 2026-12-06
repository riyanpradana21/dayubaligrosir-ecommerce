export function formatIDR(value: number | string | null | undefined): string {
    const num = Number(value ?? 0);
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(Number.isFinite(num) ? num : 0);
}

export function formatDateID(iso: string | null | undefined, withTime = true): string {
    if (!iso) return '-';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '-';

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    }).format(date);
}

export const ORDER_STATUS_META: Record<string, { label: string; className: string }> = {
    pending: { label: 'Menunggu', className: 'bg-amber-50 text-amber-800 border-amber-200' },
    processing: { label: 'Diproses', className: 'bg-blue-50 text-blue-800 border-blue-200' },
    shipped: { label: 'Dikirim', className: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
    completed: { label: 'Selesai', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    cancelled: { label: 'Dibatalkan', className: 'bg-rose-50 text-rose-800 border-rose-200' },
};

export const PAYMENT_STATUS_META: Record<string, { label: string; className: string }> = {
    pending: { label: 'Belum Dibayar', className: 'bg-amber-50 text-amber-800 border-amber-200' },
    submitted: { label: 'Menunggu Verifikasi', className: 'bg-sky-50 text-sky-800 border-sky-200' },
    paid: { label: 'Lunas', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    rejected: { label: 'Ditolak', className: 'bg-rose-50 text-rose-800 border-rose-200' },
    expired: { label: 'Kedaluwarsa', className: 'bg-neutral-100 text-neutral-700 border-neutral-200' },
    refunded: { label: 'Dikembalikan', className: 'bg-purple-50 text-purple-800 border-purple-200' },
};
