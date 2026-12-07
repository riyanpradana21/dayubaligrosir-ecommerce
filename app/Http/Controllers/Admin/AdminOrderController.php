<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\MediaService;
use App\Services\OrderStatusService;
use App\Services\WhatsAppService;
use App\Support\CatalogSerializer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminOrderController extends Controller
{
    public function __construct(
        private CatalogSerializer $serializer,
        private OrderStatusService $orderStatusService,
        private MediaService $media,
        private WhatsAppService $whatsApp
    ) {}

    public function index(Request $request): Response
    {
        $search = trim((string) $request->string('search'));
        $orderStatus = (string) $request->string('order_status', 'all');
        $paymentStatus = (string) $request->string('payment_status', 'all');
        $dateFrom = (string) $request->string('date_from');
        $dateTo = (string) $request->string('date_to');

        $query = Order::query()->with(['user', 'items', 'payment']);

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                    ->orWhere('recipient_name', 'like', "%{$search}%")
                    ->orWhere('recipient_whatsapp', 'like', "%{$search}%");
            });
        }

        if ($orderStatus !== 'all') {
            $query->where('order_status', $orderStatus);
        }

        if ($paymentStatus !== 'all') {
            $query->where('payment_status', $paymentStatus);
        }

        if ($dateFrom !== '') {
            $query->whereDate('created_at', '>=', $dateFrom);
        }

        if ($dateTo !== '') {
            $query->whereDate('created_at', '<=', $dateTo);
        }

        $orders = $query->latest()->paginate(15)->withQueryString();
        $orders->through(fn (Order $order) => [
            ...$this->serializer->orderSummary($order),
            'customer_name' => $order->user?->name,
            'customer_email' => $order->user?->email,
            'items_count' => $order->items->sum('quantity'),
            'bank_name' => $order->payment?->bank_name,
        ]);

        return Inertia::render('Admin/Orders/Index', [
            'orders' => $orders,
            'filters' => [
                'search' => $search,
                'order_status' => $orderStatus,
                'payment_status' => $paymentStatus,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
            ],
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load([
            'user',
            'items',
            'payment.proofs' => fn ($q) => $q->latest('id'),
            'payment.verifier',
            'statusHistories.changer',
        ]);

        return Inertia::render('Admin/Orders/Show', [
            'order' => [
                ...$this->serializer->orderSummary($order),
                'customer' => $order->user ? [
                    'id' => $order->user->id,
                    'name' => $order->user->name,
                    'email' => $order->user->email,
                    'phone' => $order->user->phone,
                ] : null,
                'items' => $order->items->map(fn ($item) => [
                    'id' => $item->id,
                    'product_name' => $item->product_name,
                    'sku' => $item->sku,
                    'image' => $this->media->resolveUrl($item->product_image),
                    'unit_price' => (float) $item->unit_price,
                    'quantity' => $item->quantity,
                    'subtotal' => (float) $item->subtotal,
                ]),
                'payment' => $order->payment ? [
                    'id' => $order->payment->id,
                    'bank_name' => $order->payment->bank_name,
                    'account_name' => $order->payment->account_name,
                    'account_number' => $order->payment->account_number,
                    'amount' => (float) $order->payment->amount,
                    'status' => $order->payment->status,
                    'rejection_reason' => $order->payment->rejection_reason,
                    'verified_by_name' => $order->payment->verifier?->name,
                    'verified_at' => $order->payment->verified_at?->toIso8601String(),
                    'proofs' => $order->payment->proofs->map(fn ($p) => [
                        'id' => $p->id,
                        'original_filename' => $p->original_filename,
                        'status' => $p->status,
                        'sender_name' => $p->sender_name,
                        'transfer_amount' => $p->transfer_amount !== null ? (float) $p->transfer_amount : null,
                        'transfer_date' => $p->transfer_date?->toDateString(),
                        'notes' => $p->notes,
                        'review_notes' => $p->review_notes,
                        'created_at' => $p->created_at?->toIso8601String(),
                        'preview_url' => route('admin.payment-proof.show', $p->id),
                    ]),
                ] : null,
                'status_histories' => $order->statusHistories->map(fn ($h) => [
                    'id' => $h->id,
                    'field' => $h->field,
                    'from_status' => $h->from_status,
                    'to_status' => $h->to_status,
                    'notes' => $h->notes,
                    'changed_by_name' => $h->changer?->name ?? 'Sistem',
                    'created_at' => $h->created_at?->toIso8601String(),
                ]),
            ],
            'customerWhatsappUrl' => 'https://wa.me/'.$this->whatsApp->sanitizePhone($order->recipient_whatsapp),
        ]);
    }

    public function updateStatus(Request $request, Order $order): RedirectResponse
    {
        $validated = $request->validate([
            'order_status' => ['required', 'in:pending,processing,shipped,completed,cancelled'],
            'tracking_number' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $this->orderStatusService->updateOrderStatus(
            $order,
            $request->user(),
            $validated['order_status'],
            array_key_exists('tracking_number', $validated) ? ($validated['tracking_number'] ?? '') : null,
            $validated['notes'] ?? null
        );

        return back()->with('success', 'Status pesanan berhasil diperbarui.');
    }
}
