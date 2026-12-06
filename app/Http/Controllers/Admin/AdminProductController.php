<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductStockHistory;
use App\Services\MediaService;
use App\Support\CatalogSerializer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminProductController extends Controller
{
    public function __construct(
        private MediaService $media,
        private CatalogSerializer $serializer
    ) {
    }

    public function index(Request $request): Response
    {
        $search = trim((string) $request->string('search'));
        $categoryId = (string) $request->string('category_id');
        $status = (string) $request->string('status', 'all');

        $query = Product::query()->with(['category', 'images', 'stockHistories' => fn ($q) => $q->take(5)]);

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        if ($categoryId !== '' && $categoryId !== 'all') {
            $query->where('category_id', (int) $categoryId);
        }

        match ($status) {
            'active' => $query->where('is_active', true),
            'inactive' => $query->where('is_active', false),
            'low_stock' => $query->whereColumn('stock', '<=', 'low_stock_threshold'),
            'out_of_stock' => $query->where('stock', '<=', 0),
            default => null,
        };

        $products = $query->latest()->paginate(12)->withQueryString();
        $products->through(fn (Product $p) => [
            ...$this->serializer->productDetail($p),
            'category_id' => $p->category_id,
            'gallery_records' => $p->images->map(fn ($img) => [
                'id' => $img->id,
                'url' => $this->media->resolveUrl($img->image_path),
            ]),
        ]);

        return Inertia::render('Admin/Products/Index', [
            'products' => $products,
            'categories' => Category::query()->ordered()->get(['id', 'name']),
            'filters' => [
                'search' => $search,
                'category_id' => $categoryId,
                'status' => $status,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateProduct($request);

        DB::transaction(function () use ($request, $validated) {
            $mainImage = $validated['main_image_url'] ?? null;
            if ($request->hasFile('main_image_file')) {
                $mainImage = $this->media->storePublicImage($request->file('main_image_file'), 'products');
            }

            $product = Product::query()->create([
                'category_id' => $validated['category_id'],
                'name' => $validated['name'],
                'slug' => ($validated['slug'] ?? null) ?: $this->uniqueSlug($validated['name']),
                'sku' => $validated['sku'],
                'short_description' => $validated['short_description'] ?? null,
                'description' => $validated['description'] ?? null,
                'price' => $validated['price'],
                'discount_price' => $validated['discount_price'] ?? null,
                'stock' => $validated['stock'],
                'low_stock_threshold' => $validated['low_stock_threshold'] ?? 5,
                'weight' => $validated['weight'],
                'main_image' => $mainImage,
                'is_active' => $request->boolean('is_active', true),
                'is_featured' => $request->boolean('is_featured', false),
                'meta_title' => $validated['meta_title'] ?? null,
                'meta_description' => $validated['meta_description'] ?? null,
            ]);

            if ($request->hasFile('gallery_files')) {
                foreach ($request->file('gallery_files') as $idx => $file) {
                    $path = $this->media->storePublicImage($file, 'products/gallery');
                    ProductImage::query()->create([
                        'product_id' => $product->id,
                        'image_path' => $path,
                        'alt_text' => $product->name,
                        'sort_order' => $idx + 1,
                    ]);
                }
            }

            if ($product->stock > 0) {
                ProductStockHistory::query()->create([
                    'product_id' => $product->id,
                    'user_id' => $request->user()->id,
                    'change_amount' => $product->stock,
                    'stock_before' => 0,
                    'stock_after' => $product->stock,
                    'type' => 'restock',
                    'notes' => 'Stok awal produk baru.',
                ]);
            }
        });

        return back()->with('success', 'Produk baru berhasil ditambahkan.');
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $this->validateProduct($request, $product->id);

        DB::transaction(function () use ($request, $validated, $product) {
            $mainImage = $product->main_image;
            if ($request->hasFile('main_image_file')) {
                $this->media->deletePublicImage($product->main_image);
                $mainImage = $this->media->storePublicImage($request->file('main_image_file'), 'products');
            } elseif (! empty($validated['main_image_url'])) {
                $mainImage = $validated['main_image_url'];
            }

            $stockBefore = $product->stock;
            $stockAfter = (int) $validated['stock'];

            $product->update([
                'category_id' => $validated['category_id'],
                'name' => $validated['name'],
                'slug' => ($validated['slug'] ?? null) ?: $product->slug,
                'sku' => $validated['sku'],
                'short_description' => $validated['short_description'] ?? null,
                'description' => $validated['description'] ?? null,
                'price' => $validated['price'],
                'discount_price' => $validated['discount_price'] ?? null,
                'stock' => $stockAfter,
                'low_stock_threshold' => $validated['low_stock_threshold'] ?? 5,
                'weight' => $validated['weight'],
                'main_image' => $mainImage,
                'is_active' => $request->boolean('is_active', true),
                'is_featured' => $request->boolean('is_featured', false),
                'meta_title' => $validated['meta_title'] ?? null,
                'meta_description' => $validated['meta_description'] ?? null,
            ]);

            if ($stockBefore !== $stockAfter) {
                ProductStockHistory::query()->create([
                    'product_id' => $product->id,
                    'user_id' => $request->user()->id,
                    'change_amount' => $stockAfter - $stockBefore,
                    'stock_before' => $stockBefore,
                    'stock_after' => $stockAfter,
                    'type' => 'adjustment',
                    'notes' => 'Penyesuaian stok melalui form edit produk.',
                ]);
            }

            if ($request->hasFile('gallery_files')) {
                $nextOrder = (int) $product->images()->max('sort_order') + 1;
                foreach ($request->file('gallery_files') as $file) {
                    $path = $this->media->storePublicImage($file, 'products/gallery');
                    ProductImage::query()->create([
                        'product_id' => $product->id,
                        'image_path' => $path,
                        'alt_text' => $product->name,
                        'sort_order' => $nextOrder++,
                    ]);
                }
            }
        });

        return back()->with('success', 'Data produk berhasil diperbarui.');
    }

    public function adjustStock(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'adjustment' => ['required', 'integer', 'not_in:0'],
            'notes' => ['nullable', 'string', 'max:300'],
        ]);

        DB::transaction(function () use ($request, $product, $validated) {
            /** @var Product $locked */
            $locked = Product::query()->whereKey($product->id)->lockForUpdate()->firstOrFail();
            $before = $locked->stock;
            $after = max(0, $before + (int) $validated['adjustment']);

            $locked->update(['stock' => $after]);

            ProductStockHistory::query()->create([
                'product_id' => $locked->id,
                'user_id' => $request->user()->id,
                'change_amount' => $after - $before,
                'stock_before' => $before,
                'stock_after' => $after,
                'type' => $after >= $before ? 'restock' : 'adjustment',
                'notes' => $validated['notes'] ?? 'Penyesuaian stok manual oleh admin.',
            ]);
        });

        return back()->with('success', 'Stok produk berhasil disesuaikan.');
    }

    public function deleteImage(ProductImage $image): RedirectResponse
    {
        $this->media->deletePublicImage($image->image_path);
        $image->delete();

        return back()->with('info', 'Foto galeri produk dihapus.');
    }

    public function destroy(Product $product): RedirectResponse
    {
        if ($product->orderItems()->exists()) {
            $product->update(['is_active' => false]);
            $product->delete();

            return back()->with('info', 'Produk memiliki histori transaksi sehingga diarsipkan (soft delete) dan dinonaktifkan demi menjaga integritas data pesanan.');
        }

        $this->media->deletePublicImage($product->main_image);
        foreach ($product->images as $img) {
            $this->media->deletePublicImage($img->image_path);
        }
        $product->forceDelete();

        return back()->with('info', 'Produk berhasil dihapus permanen.');
    }

    private function validateProduct(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:180'],
            'slug' => ['nullable', 'string', 'max:200', 'unique:products,slug,' . ($ignoreId ?? 'NULL')],
            'sku' => ['required', 'string', 'max:64', 'unique:products,sku,' . ($ignoreId ?? 'NULL')],
            'short_description' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'discount_price' => ['nullable', 'numeric', 'min:0', 'lt:price'],
            'stock' => ['required', 'integer', 'min:0'],
            'low_stock_threshold' => ['nullable', 'integer', 'min:0'],
            'weight' => ['required', 'integer', 'min:1'],
            'main_image_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'main_image_url' => ['nullable', 'url', 'max:500'],
            'gallery_files.*' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'is_active' => ['boolean'],
            'is_featured' => ['boolean'],
            'meta_title' => ['nullable', 'string', 'max:160'],
            'meta_description' => ['nullable', 'string', 'max:300'],
        ]);
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name);
        $slug = $base;
        $i = 1;
        while (Product::withTrashed()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }
}
