<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Support\CatalogSerializer;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function __construct(private CatalogSerializer $serializer) {}

    public function shop(Request $request): Response
    {
        return $this->renderListing($request, null);
    }

    public function category(Request $request, string $slug): Response
    {
        $category = Category::query()->active()->where('slug', $slug)->firstOrFail();

        return $this->renderListing($request, $category);
    }

    private function renderListing(Request $request, ?Category $activeCategory): Response
    {
        $search = trim((string) $request->string('search'));
        $categorySlug = $activeCategory?->slug ?? trim((string) $request->string('category'));
        $sort = (string) $request->string('sort', 'best_selling');
        $availability = (string) $request->string('availability', 'all');
        $minPrice = ($request->filled('min_price') && is_numeric($request->input('min_price')))
            ? max(0.0, (float) $request->input('min_price'))
            : null;
        $maxPrice = ($request->filled('max_price') && is_numeric($request->input('max_price')))
            ? max(0.0, (float) $request->input('max_price'))
            : null;

        $query = Product::query()->with('category')->active();

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%")
                    ->orWhereHas('category', fn ($cq) => $cq->where('name', 'like', "%{$search}%"));
            });
        }

        if ($categorySlug !== '' && $categorySlug !== 'all') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug)->where('is_active', true));
        }

        if ($availability === 'in_stock') {
            $query->where('stock', '>', 0);
        } elseif ($availability === 'promo') {
            $query->whereNotNull('discount_price')->whereColumn('discount_price', '<', 'price');
        }

        if ($minPrice !== null && $minPrice >= 0) {
            $query->whereRaw('COALESCE(discount_price, price) >= ?', [$minPrice]);
        }

        if ($maxPrice !== null && $maxPrice > 0) {
            $query->whereRaw('COALESCE(discount_price, price) <= ?', [$maxPrice]);
        }

        match ($sort) {
            'price_asc' => $query->orderByRaw('COALESCE(discount_price, price) ASC'),
            'price_desc' => $query->orderByRaw('COALESCE(discount_price, price) DESC'),
            'newest' => $query->latest('id'),
            default => $query->orderByDesc('sold_count')->latest('id'),
        };

        $products = $query->paginate(15)->withQueryString();
        $products->through(fn (Product $product) => $this->serializer->productCard($product));

        $categories = Category::query()
            ->active()
            ->ordered()
            ->withCount(['products' => fn ($q) => $q->active()])
            ->get()
            ->map(fn (Category $cat) => $this->serializer->category($cat));

        return Inertia::render('Storefront/Shop', [
            'products' => $products,
            'categories' => $categories,
            'activeCategory' => $activeCategory ? $this->serializer->category($activeCategory) : null,
            'filters' => [
                'search' => $search,
                'category' => $categorySlug,
                'sort' => $sort,
                'availability' => $availability,
                'min_price' => $minPrice !== null ? (string) $minPrice : '',
                'max_price' => $maxPrice !== null ? (string) $maxPrice : '',
            ],
        ]);
    }

    public function product(string $slug): Response
    {
        $product = Product::query()
            ->with(['category', 'images'])
            ->active()
            ->where('slug', $slug)
            ->firstOrFail();

        $relatedProducts = Product::query()
            ->with('category')
            ->active()
            ->whereKeyNot($product->id)
            ->when($product->category_id, fn ($q) => $q->where('category_id', $product->category_id))
            ->orderByDesc('sold_count')
            ->take(5)
            ->get()
            ->map(fn (Product $p) => $this->serializer->productCard($p));

        return Inertia::render('Storefront/ProductDetail', [
            'product' => $this->serializer->productDetail($product),
            'relatedProducts' => $relatedProducts,
        ]);
    }
}
