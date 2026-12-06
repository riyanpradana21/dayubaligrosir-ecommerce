<?php

namespace App\Services;

use App\Events\OrderCreated;
use App\Models\BankAccount;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusHistory;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductStockHistory;
use App\Models\ShippingMethod;
use App\Models\User;
use App\Notifications\AdminOrderNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CheckoutService
{
    public function placeOrder(User $user, Cart $cart, array $data): Order
    {
        $idempotencyKey = $data['idempotency_key'] ?? null;

        if ($idempotencyKey) {
            $existing = Order::query()
                ->where('user_id', $user->id)
                ->where('idempotency_key', $idempotencyKey)
                ->first();

            if ($existing) {
                return $existing->load(['items', 'payment']);
            }
        }

        return DB::transaction(function () use ($user, $cart, $data, $idempotencyKey) {
            $cartItems = $cart->items()->get();

            if ($cartItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => 'Keranjang belanja Anda masih kosong.',
                ]);
            }

            $shippingMethod = ShippingMethod::query()
                ->whereKey($data['shipping_method_id'])
                ->where('is_active', true)
                ->first();

            if (! $shippingMethod) {
                throw ValidationException::withMessages([
                    'shipping_method_id' => 'Metode pengiriman tidak valid atau tidak aktif.',
                ]);
            }

            $bankAccount = BankAccount::query()
                ->whereKey($data['bank_account_id'])
                ->where('is_active', true)
                ->first();

            if (! $bankAccount) {
                throw ValidationException::withMessages([
                    'bank_account_id' => 'Rekening bank tujuan tidak valid atau tidak aktif.',
                ]);
            }

            $productIds = $cartItems->pluck('product_id')->all();
            $products = Product::query()
                ->whereIn('id', $productIds)
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $subtotal = 0.0;
            $preparedItems = [];

            foreach ($cartItems as $cartItem) {
                /** @var Product|null $product */
                $product = $products->get($cartItem->product_id);

                if (! $product || ! $product->is_active) {
                    throw ValidationException::withMessages([
                        'cart' => 'Salah satu produk di keranjang tidak lagi aktif atau tersedia.',
                    ]);
                }

                if ($product->stock < $cartItem->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => "Stok {$product->name} tidak mencukupi (tersisa {$product->stock} unit).",
                    ]);
                }

                $unitPrice = (float) $product->effective_price;
                $lineSubtotal = $unitPrice * $cartItem->quantity;
                $subtotal += $lineSubtotal;

                $preparedItems[] = [
                    'product' => $product,
                    'quantity' => $cartItem->quantity,
                    'unit_price' => $unitPrice,
                    'subtotal' => $lineSubtotal,
                ];
            }

            $shippingFee = (float) $shippingMethod->base_cost;
            $totalAmount = $subtotal + $shippingFee;

            $order = Order::query()->create([
                'order_number' => $this->generateUniqueOrderNumber(),
                'user_id' => $user->id,
                'shipping_method_id' => $shippingMethod->id,
                'recipient_name' => $data['recipient_name'],
                'recipient_whatsapp' => $data['recipient_whatsapp'],
                'shipping_address' => $data['shipping_address'],
                'shipping_city' => $data['shipping_city'],
                'shipping_district' => $data['shipping_district'],
                'shipping_postal_code' => $data['shipping_postal_code'],
                'shipping_method_name' => $shippingMethod->name,
                'shipping_estimated_days' => $shippingMethod->estimated_days,
                'subtotal' => $subtotal,
                'shipping_fee' => $shippingFee,
                'discount_amount' => 0,
                'total_amount' => $totalAmount,
                'order_status' => Order::STATUS_PENDING,
                'payment_status' => Order::PAYMENT_PENDING,
                'notes' => $data['notes'] ?? null,
                'idempotency_key' => $idempotencyKey,
            ]);

            foreach ($preparedItems as $itemData) {
                /** @var Product $product */
                $product = $itemData['product'];

                OrderItem::query()->create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'sku' => $product->sku,
                    'product_image' => $product->main_image,
                    'unit_price' => $itemData['unit_price'],
                    'quantity' => $itemData['quantity'],
                    'subtotal' => $itemData['subtotal'],
                ]);

                $stockBefore = $product->stock;
                $stockAfter = $stockBefore - $itemData['quantity'];

                $product->update([
                    'stock' => $stockAfter,
                    'sold_count' => $product->sold_count + $itemData['quantity'],
                ]);

                ProductStockHistory::query()->create([
                    'product_id' => $product->id,
                    'user_id' => $user->id,
                    'order_id' => $order->id,
                    'change_amount' => -$itemData['quantity'],
                    'stock_before' => $stockBefore,
                    'stock_after' => $stockAfter,
                    'type' => 'sale',
                    'notes' => "Pengurangan stok dari pesanan {$order->order_number}",
                ]);
            }

            Payment::query()->create([
                'order_id' => $order->id,
                'bank_account_id' => $bankAccount->id,
                'bank_name' => $bankAccount->bank_name,
                'account_name' => $bankAccount->account_name,
                'account_number' => $bankAccount->account_number,
                'payment_method' => 'manual_bank_transfer',
                'amount' => $totalAmount,
                'status' => Order::PAYMENT_PENDING,
            ]);

            OrderStatusHistory::query()->create([
                'order_id' => $order->id,
                'changed_by' => $user->id,
                'field' => 'order_status',
                'from_status' => null,
                'to_status' => Order::STATUS_PENDING,
                'notes' => 'Pesanan dibuat oleh pelanggan.',
            ]);

            $cart->items()->delete();

            DB::afterCommit(function () use ($order) {
                $freshOrder = $order->fresh(['items', 'payment']);
                $admins = User::query()->where('role', User::ROLE_ADMIN)->where('is_active', true)->get();

                if ($admins->isNotEmpty()) {
                    Notification::send(
                        $admins,
                        new AdminOrderNotification(
                            $freshOrder,
                            'order_created',
                            "Pesanan baru {$freshOrder->order_number} dari {$freshOrder->recipient_name}"
                        )
                    );
                }

                OrderCreated::dispatchSafely($freshOrder);
            });

            return $order->load(['items', 'payment']);
        });
    }

    private function generateUniqueOrderNumber(): string
    {
        $datePrefix = 'DBG-' . now()->format('Ymd') . '-';
        $dailyCount = Order::withTrashed()
            ->where('order_number', 'like', $datePrefix . '%')
            ->count() + 1;

        for ($attempt = 0; $attempt < 10; $attempt++) {
            $candidate = $datePrefix . str_pad((string) ($dailyCount + $attempt), 4, '0', STR_PAD_LEFT);
            if (! Order::withTrashed()->where('order_number', $candidate)->exists()) {
                return $candidate;
            }
        }

        return $datePrefix . strtoupper(Str::random(6));
    }
}
