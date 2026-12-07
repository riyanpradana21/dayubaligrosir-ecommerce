<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\StoreSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class SeoController extends Controller
{
    public function sitemap(): Response
    {
        $categories = Category::query()->active()->get(['slug', 'updated_at']);
        $products = Product::query()->active()->get(['slug', 'updated_at']);

        $xml = view('seo.sitemap', [
            'categories' => $categories,
            'products' => $products,
        ])->render();

        return response($xml, 200, ['Content-Type' => 'application/xml']);
    }

    public function robots(): Response
    {
        $lines = [
            'User-agent: *',
            'Disallow: /admin',
            'Disallow: /checkout',
            'Disallow: /cart',
            'Disallow: /account',
            'Sitemap: '.url('/sitemap.xml'),
        ];

        return response(implode("\n", $lines), 200, ['Content-Type' => 'text/plain']);
    }

    public function manifest(): JsonResponse
    {
        $storeName = config('app.name', 'Dayu Bali Grosir');
        $storeTagline = 'Pusat Grosir & Eceran Busana & Oleh-Oleh Khas Bali';

        if (Schema::hasTable('store_settings')) {
            $storeName = StoreSetting::getValue('store_name', $storeName) ?: $storeName;
            $storeTagline = StoreSetting::getValue('store_tagline', $storeTagline) ?: $storeTagline;
        }

        $words = preg_split('/\s+/', trim($storeName)) ?: [];
        $shortName = count($words) >= 2
            ? Str::limit($words[0].' '.$words[1], 16, '')
            : Str::limit($storeName, 16, '');

        return response()->json([
            'id' => '/',
            'name' => $storeName,
            'short_name' => $shortName,
            'description' => $storeTagline,
            'start_url' => '/?source=pwa',
            'scope' => '/',
            'display' => 'standalone',
            'orientation' => 'portrait-primary',
            'lang' => 'id',
            'background_color' => '#FFFDF9',
            'theme_color' => '#174D38',
            'categories' => ['shopping', 'lifestyle'],
            'icons' => [
                [
                    'src' => '/icons/icon-192x192.png',
                    'sizes' => '192x192',
                    'type' => 'image/png',
                    'purpose' => 'any',
                ],
                [
                    'src' => '/icons/icon-512x512.png',
                    'sizes' => '512x512',
                    'type' => 'image/png',
                    'purpose' => 'any',
                ],
                [
                    'src' => '/icons/icon-maskable-512x512.png',
                    'sizes' => '512x512',
                    'type' => 'image/png',
                    'purpose' => 'maskable',
                ],
                [
                    'src' => '/logo.svg',
                    'sizes' => 'any',
                    'type' => 'image/svg+xml',
                    'purpose' => 'any',
                ],
            ],
            'shortcuts' => [
                [
                    'name' => 'Katalog Produk',
                    'short_name' => 'Katalog',
                    'url' => '/shop',
                    'icons' => [['src' => '/icons/icon-192x192.png', 'sizes' => '192x192']],
                ],
                [
                    'name' => 'Keranjang Belanja',
                    'short_name' => 'Keranjang',
                    'url' => '/cart',
                    'icons' => [['src' => '/icons/icon-192x192.png', 'sizes' => '192x192']],
                ],
                [
                    'name' => 'Pesanan Saya',
                    'short_name' => 'Pesanan',
                    'url' => '/account/orders',
                    'icons' => [['src' => '/icons/icon-192x192.png', 'sizes' => '192x192']],
                ],
            ],
        ], 200, [
            'Content-Type' => 'application/manifest+json; charset=utf-8',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }

    public function media(string $path): BinaryFileResponse
    {
        $cleanPath = ltrim(str_replace(['..', '\\'], ['', '/'], $path), '/');
        abort_if($cleanPath === '', 404);

        abort_unless(Storage::disk('public')->exists($cleanPath), 404);

        return response()->file(Storage::disk('public')->path($cleanPath), [
            'Cache-Control' => 'public, max-age=604800',
        ]);
    }
}
