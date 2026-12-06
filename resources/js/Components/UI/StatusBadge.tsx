import { ORDER_STATUS_META, PAYMENT_STATUS_META } from '@/lib/format';

export function OrderStatusBadge({ status }: { status: string }) {
    const meta = ORDER_STATUS_META[status] ?? {
        label: status.toUpperCase(),
        className: 'bg-neutral-100 text-neutral-700 border-neutral-200',
    };

    return (
        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.className}`}>
            {meta.label}
        </span>
    );
}

export function PaymentStatusBadge({ status }: { status: string }) {
    const meta = PAYMENT_STATUS_META[status] ?? {
        label: status.toUpperCase(),
        className: 'bg-neutral-100 text-neutral-700 border-neutral-200',
    };

    return (
        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.className}`}>
            {meta.label}
        </span>
    );
}
