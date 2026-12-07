<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\MediaService;
use App\Services\WhatsAppService;
use App\Support\CatalogSerializer;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderSuccessController extends Controller
{
    public function __construct(
        private CatalogSerializer $serializer,
        private WhatsAppService $whatsApp,
        private MediaService $media
    ) {}

    public function show(Request $request, string $orderNumber): Response
    {
        $order = Order::query()
            ->with(['items', 'payment.proofs' => fn ($q) => $q->latest('id'), 'statusHistories'])
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        $this->authorize('view', $order);

        return Inertia::render('Storefront/OrderSuccess', [
            'order' => [
                ...$this->serializer->orderSummary($order),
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
                    'proofs' => $order->payment->proofs->map(fn ($p) => [
                        'id' => $p->id,
                        'original_filename' => $p->original_filename,
                        'status' => $p->status,
                        'sender_name' => $p->sender_name,
                        'transfer_amount' => $p->transfer_amount !== null ? (float) $p->transfer_amount : null,
                        'transfer_date' => $p->transfer_date?->toDateString(),
                        'review_notes' => $p->review_notes,
                        'created_at' => $p->created_at?->toIso8601String(),
                        'preview_url' => route('account.payment-proof.show', $p->id),
                    ]),
                ] : null,
                'can_upload_proof' => $order->canUploadPaymentProof(),
            ],
            'whatsappUrl' => $this->whatsApp->buildOrderUrl($order),
            'whatsappPreview' => $this->whatsApp->buildOrderMessage($order),
        ]);
    }
}
