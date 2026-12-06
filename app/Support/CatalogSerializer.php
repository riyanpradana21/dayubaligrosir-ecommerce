<?php

namespace App\Support;

use App\Models\Banner;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Services\MediaService;

class CatalogSerializer
{
    public function __construct(private MediaService $media)
    {
    }

    public function category(Category $category): array
    {
        return [
            'id' => $category->id,
            'name' => $category->name,
            'slug' => $category->slug,
            'description' => $category->description,
            'image' => $this->media->resolveUrl($category->image),
            'is_active' => $category->is_active,
            'sort_order' => $category->sort_order,
            'meta_title' => $category->meta_title,
            'meta_description' => $category->meta_description,
            'products_count' => $category->products_count ?? null,
        ];
    }

    public function productCard(Product $product): array
    {
        return [
            'id' => $product->id,
            'name' => $product->name,
            'slug' => $product->slug,
            'sku' => $product->sku,
            'short_description' => $product->short_description,
            'price' => (float) $product->price,
            'discount_price' => $product->discount_price !== null ? (float) $product->discount_price : null,
            'effective_price' => (float) $product->effective_price,
            'discount_percentage' => $product->discount_percentage,
            'stock' => $product->stock,
            'low_stock_threshold' => $product->low_stock_threshold,
            'weight' => $product->weight,
            'main_image' => $this->media->resolveUrl($product->main_image),
            'is_active' => $product->is_active,
            'is_featured' => $product->is_featured,
            'sold_count' => $product->sold_count,
            'category' => $product->relationLoaded('category') && $product->category ? [
                'id' => $product->category->id,
                'name' => $product->category->name,
                'slug' => $product->category->slug,
            ] : null,
        ];
    }

    public function productDetail(Product $product): array
    {
        $gallery = collect([$this->media->resolveUrl($product->main_image)]);

        if ($product->relationLoaded('images')) {
            foreach ($product->images as $img) {
                $gallery->push($this->media->resolveUrl($img->image_path));
            }
        }

        return [
            ...$this->productCard($product),
            'description' => $product->description,
            'gallery' => $gallery->unique()->values()->all(),
            'meta_title' => $product->meta_title,
            'meta_description' => $product->meta_description,
        ];
    }

    public function banner(Banner $banner): array
    {
        return [
            'id' => $banner->id,
            'title' => $banner->title,
            'subtitle' => $banner->subtitle,
            'badge_text' => $banner->badge_text,
            'image' => $this->media->resolveUrl($banner->image),
            'mobile_image' => $banner->mobile_image ? $this->media->resolveUrl($banner->mobile_image) : null,
            'cta_text' => $banner->cta_text,
            'cta_url' => $banner->cta_url,
            'position' => $banner->position,
            'is_active' => $banner->is_active,
            'sort_order' => $banner->sort_order,
        ];
    }

    public function orderSummary(Order $order): array
    {
        return [
            'id' => $order->id,
            'order_number' => $order->order_number,
            'recipient_name' => $order->recipient_name,
            'recipient_whatsapp' => $order->recipient_whatsapp,
            'shipping_address' => $order->shipping_address,
            'shipping_city' => $order->shipping_city,
            'shipping_district' => $order->shipping_district,
            'shipping_postal_code' => $order->shipping_postal_code,
            'shipping_method_name' => $order->shipping_method_name,
            'shipping_estimated_days' => $order->shipping_estimated_days,
            'subtotal' => (float) $order->subtotal,
            'shipping_fee' => (float) $order->shipping_fee,
            'discount_amount' => (float) $order->discount_amount,
            'total_amount' => (float) $order->total_amount,
            'order_status' => $order->order_status,
            'payment_status' => $order->payment_status,
            'notes' => $order->notes,
            'admin_notes' => $order->admin_notes,
            'tracking_number' => $order->tracking_number,
            'created_at' => $order->created_at?->toIso8601String(),
            'paid_at' => $order->paid_at?->toIso8601String(),
            'shipped_at' => $order->shipped_at?->toIso8601String(),
            'completed_at' => $order->completed_at?->toIso8601String(),
            'cancelled_at' => $order->cancelled_at?->toIso8601String(),
        ];
    }
}
