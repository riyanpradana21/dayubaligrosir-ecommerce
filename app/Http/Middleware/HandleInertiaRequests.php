<?php

namespace App\Http\Middleware;

use App\Models\Cart;
use App\Models\Category;
use App\Models\StoreSetting;
use App\Services\MediaService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function __construct(private MediaService $media) {}

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();
        $settings = $this->safeSettings();

        $cartCount = 0;
        $cartSubtotal = 0.0;

        if (Schema::hasTable('carts')) {
            $cart = $user
                ? Cart::query()->with('items.product')->where('user_id', $user->id)->first()
                : Cart::query()->with('items.product')->where('session_id', $request->session()->getId())->whereNull('user_id')->first();

            if ($cart) {
                foreach ($cart->items as $item) {
                    if ($item->product && $item->product->is_active) {
                        $cartCount += $item->quantity;
                        $cartSubtotal += (float) $item->product->effective_price * $item->quantity;
                    }
                }
            }
        }

        $navCategories = Schema::hasTable('categories')
            ? Category::query()
                ->active()
                ->ordered()
                ->withCount(['products' => fn ($q) => $q->active()])
                ->take(10)
                ->get(['id', 'name', 'slug', 'description', 'image'])
                ->map(fn (Category $cat) => [
                    'id' => $cat->id,
                    'name' => $cat->name,
                    'slug' => $cat->slug,
                    'description' => $cat->description,
                    'image' => $this->media->resolveUrl($cat->image),
                    'products_count' => $cat->products_count,
                ])
                ->all()
            : [];

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'phone' => $user->phone,
                    'role' => $user->role,
                    'avatar' => $user->avatar ? $this->media->resolveUrl($user->avatar) : null,
                ] : null,
            ],
            'store' => [
                'name' => $settings['store_name'] ?? 'Dayu Bali Grosir',
                'tagline' => $settings['store_tagline'] ?? 'Pusat Oleh-Oleh & Camilan Khas Bali Terpercaya',
                'description' => $settings['store_description'] ?? '',
                'whatsapp_owner' => $settings['whatsapp_owner'] ?? '6281234567890',
                'email' => $settings['store_email'] ?? 'halo@dayubaligrosir.id',
                'phone' => $settings['store_phone'] ?? '+62 812-3456-7890',
                'address' => $settings['store_address'] ?? 'Denpasar, Bali',
                'announcement_text' => $settings['announcement_text'] ?? '',
                'instagram_url' => $settings['instagram_url'] ?? '',
                'tiktok_url' => $settings['tiktok_url'] ?? '',
                'facebook_url' => $settings['facebook_url'] ?? '',
                'seo_meta_title' => $settings['seo_meta_title'] ?? 'Dayu Bali Grosir',
                'seo_meta_description' => $settings['seo_meta_description'] ?? '',
                'logo' => ! empty($settings['store_logo']) ? $this->media->resolveUrl($settings['store_logo']) : null,
                'favicon' => ! empty($settings['store_favicon']) ? $this->media->resolveUrl($settings['store_favicon']) : null,
            ],
            'navCategories' => $navCategories,
            'cartSummary' => [
                'total_items' => $cartCount,
                'subtotal' => $cartSubtotal,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'info' => fn () => $request->session()->get('info'),
            ],
            'reverb' => [
                'key' => config('broadcasting.connections.reverb.key'),
                'host' => config('broadcasting.connections.reverb.options.host'),
                'port' => config('broadcasting.connections.reverb.options.port'),
                'scheme' => config('broadcasting.connections.reverb.options.scheme'),
            ],
            'mediaFallback' => config('store_media.fallback_image'),
            'adminUnreadNotifications' => ($user && $user->isAdmin() && Schema::hasTable('notifications'))
                ? $user->unreadNotifications()->count()
                : 0,
        ];
    }

    private function safeSettings(): array
    {
        if (! Schema::hasTable('store_settings')) {
            return [];
        }

        return StoreSetting::getAllMapped();
    }
}
