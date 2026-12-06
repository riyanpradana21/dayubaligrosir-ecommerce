<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use App\Models\Category;
use App\Models\Product;
use App\Support\CatalogSerializer;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __construct(private CatalogSerializer $serializer)
    {
    }

    public function index(): Response
    {
        $banners = Banner::query()->active()->get();

        $heroBanners = $banners->where('position', 'hero')->values()
            ->map(fn (Banner $b) => $this->serializer->banner($b))
            ->all();

        $promoBanner = $banners->firstWhere('position', 'promo');

        $categories = Category::query()
            ->active()
            ->ordered()
            ->withCount(['products' => fn ($q) => $q->active()])
            ->get()
            ->map(fn (Category $cat) => $this->serializer->category($cat))
            ->values();

        // Group 1 carousel: Busana & Daster Bali Pilihan (baju, daster, celana)
        $apparelSlugs = ['baju-kaos-bali', 'daster-dress-bali', 'celana-pantai-bali'];
        $apparelProducts = Product::query()
            ->with('category')
            ->active()
            ->whereHas('category', fn ($q) => $q->whereIn('slug', $apparelSlugs))
            ->orderByDesc('sold_count')
            ->take(10)
            ->get()
            ->map(fn (Product $p) => $this->serializer->productCard($p));

        // Group 2 carousel: Kamen, Kipas & Kerajinan Khas
        $craftSlugs = ['kamen-kain-bali', 'kipas-aksesoris-bali', 'tas-kerajinan-bali'];
        $craftProducts = Product::query()
            ->with('category')
            ->active()
            ->whereHas('category', fn ($q) => $q->whereIn('slug', $craftSlugs))
            ->orderByDesc('sold_count')
            ->take(10)
            ->get()
            ->map(fn (Product $p) => $this->serializer->productCard($p));

        // Discovery grid products (all active products ordered by featured + sold_count)
        $discoveryProducts = Product::query()
            ->with('category')
            ->active()
            ->orderByDesc('is_featured')
            ->orderByDesc('sold_count')
            ->take(20)
            ->get()
            ->map(fn (Product $p) => $this->serializer->productCard($p));

        return Inertia::render('Storefront/Home', [
            'heroBanners' => $heroBanners,
            'promoBanner' => $promoBanner ? $this->serializer->banner($promoBanner) : null,
            'bentoCategories' => $categories->take(6)->values(),
            'allCategories' => $categories,
            'apparelProducts' => $apparelProducts,
            'craftProducts' => $craftProducts,
            'discoveryProducts' => $discoveryProducts,
        ]);
    }

    public function about(): Response
    {
        return Inertia::render('Storefront/About');
    }

    public function contact(): Response
    {
        return Inertia::render('Storefront/Contact');
    }
}
