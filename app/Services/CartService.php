<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class CartService
{
    public function __construct(private MediaService $media)
    {
    }

    public function getOrCreateCart(?User $user, string $sessionId): Cart
    {
        if ($user) {
            return Cart::query()->firstOrCreate(
                ['user_id' => $user->id],
                ['session_id' => $sessionId]
            );
        }

        return Cart::query()->firstOrCreate(
            ['session_id' => $sessionId, 'user_id' => null]
        );
    }

    public function mergeGuestCartToUser(string $sessionId, User $user): void
    {
        $guestCart = Cart::query()
            ->with('items.product')
            ->where('session_id', $sessionId)
            ->whereNull('user_id')
            ->first();

        if (! $guestCart || $guestCart->items->isEmpty()) {
            return;
        }

        $userCart = $this->getOrCreateCart($user, $sessionId);

        foreach ($guestCart->items as $guestItem) {
            $product = $guestItem->product;
            if (! $product || ! $product->is_active || $product->stock < 1) {
                continue;
            }

            $existing = $userCart->items()->where('product_id', $product->id)->first();
            $targetQty = ($existing ? $existing->quantity : 0) + $guestItem->quantity;
            $clampedQty = min($targetQty, $product->stock);

            if ($existing) {
                $existing->update(['quantity' => $clampedQty]);
            } else {
                $userCart->items()->create([
                    'product_id' => $product->id,
                    'quantity' => $clampedQty,
                ]);
            }
        }

        $guestCart->items()->delete();
        $guestCart->delete();
    }

    public function addItem(Cart $cart, int $productId, int $quantity): CartItem
    {
        if ($quantity < 1) {
            throw ValidationException::withMessages([
                'quantity' => 'Jumlah produk minimal 1.',
            ]);
        }

        $product = Product::query()->find($productId);

        if (! $product || ! $product->is_active) {
            throw ValidationException::withMessages([
                'product_id' => 'Produk tidak tersedia atau sedang dinonaktifkan.',
            ]);
        }

        if ($product->stock < 1) {
            throw ValidationException::withMessages([
                'quantity' => 'Stok produk sedang habis.',
            ]);
        }

        $existing = $cart->items()->where('product_id', $product->id)->first();
        $newQuantity = ($existing?->quantity ?? 0) + $quantity;

        if ($newQuantity > $product->stock) {
            throw ValidationException::withMessages([
                'quantity' => "Stok tidak mencukupi. Maksimal tersedia {$product->stock} unit.",
            ]);
        }

        if ($existing) {
            $existing->update(['quantity' => $newQuantity]);

            return $existing->fresh();
        }

        return $cart->items()->create([
            'product_id' => $product->id,
            'quantity' => $newQuantity,
        ]);
    }

    public function updateItemQuantity(Cart $cart, int $itemId, int $quantity): CartItem
    {
        if ($quantity < 1) {
            throw ValidationException::withMessages([
                'quantity' => 'Jumlah produk minimal 1.',
            ]);
        }

        $item = $cart->items()->with('product')->whereKey($itemId)->firstOrFail();
        $product = $item->product;

        if (! $product || ! $product->is_active) {
            throw ValidationException::withMessages([
                'quantity' => 'Produk tidak aktif dan tidak dapat dibeli.',
            ]);
        }

        if ($quantity > $product->stock) {
            throw ValidationException::withMessages([
                'quantity' => "Stok tidak mencukupi. Tersedia {$product->stock} unit.",
            ]);
        }

        $item->update(['quantity' => $quantity]);

        return $item->fresh();
    }

    public function removeItem(Cart $cart, int $itemId): void
    {
        $cart->items()->whereKey($itemId)->delete();
    }

    public function getCartPayload(?Cart $cart): array
    {
        if (! $cart) {
            return [
                'items' => [],
                'subtotal' => 0,
                'total_items' => 0,
                'total_weight' => 0,
                'has_unavailable' => false,
            ];
        }

        $cart->loadMissing('items.product.category');

        $items = [];
        $subtotal = 0.0;
        $totalItems = 0;
        $totalWeight = 0;
        $hasUnavailable = false;

        foreach ($cart->items as $item) {
            $product = $item->product;
            if (! $product) {
                continue;
            }

            $unitPrice = (float) $product->effective_price;
            $lineSubtotal = $unitPrice * $item->quantity;
            $isAvailable = $product->is_active && $product->stock >= $item->quantity && $product->stock > 0;

            if (! $isAvailable) {
                $hasUnavailable = true;
            }

            $subtotal += $lineSubtotal;
            $totalItems += $item->quantity;
            $totalWeight += $product->weight * $item->quantity;

            $items[] = [
                'id' => $item->id,
                'product_id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'sku' => $product->sku,
                'category_name' => $product->category?->name,
                'image' => $this->media->resolveUrl($product->main_image),
                'price' => (float) $product->price,
                'discount_price' => $product->discount_price !== null ? (float) $product->discount_price : null,
                'unit_price' => $unitPrice,
                'quantity' => $item->quantity,
                'stock' => $product->stock,
                'is_active' => $product->is_active,
                'is_available' => $isAvailable,
                'subtotal' => $lineSubtotal,
            ];
        }

        return [
            'items' => $items,
            'subtotal' => $subtotal,
            'total_items' => $totalItems,
            'total_weight' => $totalWeight,
            'has_unavailable' => $hasUnavailable,
        ];
    }
}
