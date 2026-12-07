<?php

namespace App\Services;

use App\Events\OrderStatusUpdated;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\Product;
use App\Models\ProductStockHistory;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderStatusService
{
    public function updateOrderStatus(
        Order $order,
        User $admin,
        string $newStatus,
        ?string $trackingNumber = null,
        ?string $notes = null
    ): Order {
        if (! in_array($newStatus, Order::ORDER_STATUSES, true)) {
            throw ValidationException::withMessages([
                'order_status' => 'Status pesanan tidak valid.',
            ]);
        }

        return DB::transaction(function () use ($order, $admin, $newStatus, $trackingNumber, $notes) {
            /** @var Order $lockedOrder */
            $lockedOrder = Order::query()->with('items')->whereKey($order->id)->lockForUpdate()->firstOrFail();
            $fromStatus = $lockedOrder->order_status;

            if ($fromStatus === Order::STATUS_CANCELLED && $newStatus !== Order::STATUS_CANCELLED) {
                throw ValidationException::withMessages([
                    'order_status' => 'Pesanan yang sudah dibatalkan tidak dapat diaktifkan kembali secara otomatis.',
                ]);
            }

            $updates = [
                'order_status' => $newStatus,
            ];

            $normalizedTracking = $trackingNumber !== null ? trim($trackingNumber) : null;
            $trackingChanged = false;
            if ($normalizedTracking !== null && $normalizedTracking !== (string) $lockedOrder->tracking_number) {
                $updates['tracking_number'] = $normalizedTracking !== '' ? $normalizedTracking : null;
                $trackingChanged = true;
            }

            if ($newStatus === Order::STATUS_SHIPPED && ! $lockedOrder->shipped_at) {
                $updates['shipped_at'] = now();
            }

            if ($newStatus === Order::STATUS_COMPLETED && ! $lockedOrder->completed_at) {
                $updates['completed_at'] = now();
            }

            if ($newStatus === Order::STATUS_CANCELLED && $fromStatus !== Order::STATUS_CANCELLED) {
                $updates['cancelled_at'] = now();
                $this->restoreStockForOrder($lockedOrder, $admin);
            }

            $lockedOrder->update($updates);

            if ($fromStatus !== $newStatus || $trackingChanged || $notes) {
                $defaultNote = $fromStatus !== $newStatus
                    ? "Status pesanan diubah menjadi {$newStatus}."
                    : ($trackingChanged
                        ? (($updates['tracking_number'] ?? null)
                            ? "Nomor resi diperbarui menjadi {$updates['tracking_number']}."
                            : 'Nomor resi dihapus.')
                        : 'Catatan status diperbarui.');

                OrderStatusHistory::query()->create([
                    'order_id' => $lockedOrder->id,
                    'changed_by' => $admin->id,
                    'field' => 'order_status',
                    'from_status' => $fromStatus,
                    'to_status' => $newStatus,
                    'notes' => $notes ?: $defaultNote,
                ]);
            }

            DB::afterCommit(function () use ($lockedOrder) {
                OrderStatusUpdated::dispatchSafely($lockedOrder->fresh(['items', 'payment']));
            });

            return $lockedOrder->fresh(['items', 'payment', 'statusHistories']);
        });
    }

    private function restoreStockForOrder(Order $order, User $admin): void
    {
        foreach ($order->items as $item) {
            if (! $item->product_id) {
                continue;
            }

            $product = Product::query()->whereKey($item->product_id)->lockForUpdate()->first();
            if (! $product) {
                continue;
            }

            $stockBefore = $product->stock;
            $stockAfter = $stockBefore + $item->quantity;

            $product->update([
                'stock' => $stockAfter,
                'sold_count' => max(0, $product->sold_count - $item->quantity),
            ]);

            ProductStockHistory::query()->create([
                'product_id' => $product->id,
                'user_id' => $admin->id,
                'order_id' => $order->id,
                'change_amount' => $item->quantity,
                'stock_before' => $stockBefore,
                'stock_after' => $stockAfter,
                'type' => 'cancellation',
                'notes' => "Pengembalian stok karena pembatalan pesanan {$order->order_number}",
            ]);
        }
    }
}
