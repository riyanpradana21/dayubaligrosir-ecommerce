<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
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
            'Sitemap: ' . url('/sitemap.xml'),
        ];

        return response(implode("\n", $lines), 200, ['Content-Type' => 'text/plain']);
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
