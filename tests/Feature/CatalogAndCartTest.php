<?php

namespace Tests\Feature;

use App\Models\CartItem;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CatalogAndCartTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_listing_search_and_category_filter(): void
    {
        $catPie = Category::factory()->create(['name' => 'Pie Bali', 'slug' => 'pie-bali']);
        $catKopi = Category::factory()->create(['name' => 'Kopi Bali', 'slug' => 'kopi-bali']);

        Product::factory()->create(['category_id' => $catPie->id, 'name' => 'Pie Susu Enak', 'is_active' => true]);
        Product::factory()->create(['category_id' => $catKopi->id, 'name' => 'Kopi Kintamani', 'is_active' => true]);
        Product::factory()->create(['category_id' => $catPie->id, 'name' => 'Produk Nonaktif', 'is_active' => false]);

        $this->get('/shop')->assertOk();
        $this->get('/shop?search=Kintamani')->assertOk()->assertSee('Kopi Kintamani')->assertDontSee('Pie Susu Enak');
        $this->get('/shop?search=Pie%20Bali')->assertOk()->assertSee('Pie Susu Enak')->assertDontSee('Kopi Kintamani');
        $this->get('/category/pie-bali')->assertOk()->assertSee('Pie Susu Enak')->assertDontSee('Kopi Kintamani');
    }

    public function test_product_detail_and_inactive_product_returns_404(): void
    {
        $active = Product::factory()->create(['slug' => 'pie-aktif', 'is_active' => true]);
        $inactive = Product::factory()->create(['slug' => 'pie-nonaktif', 'is_active' => false]);

        $this->get('/product/'.$active->slug)->assertOk();
        $this->get('/product/'.$inactive->slug)->assertNotFound();
    }

    public function test_cart_add_update_remove_and_stock_validation(): void
    {
        $customer = User::factory()->create();
        $this->actingAs($customer);

        $product = Product::factory()->create(['stock' => 3, 'is_active' => true]);
        $inactive = Product::factory()->create(['stock' => 10, 'is_active' => false]);

        // Cannot add inactive product
        $this->post('/cart/add', ['product_id' => $inactive->id, 'quantity' => 1])
            ->assertSessionHasErrors('product_id');

        // Cannot exceed stock
        $this->post('/cart/add', ['product_id' => $product->id, 'quantity' => 5])
            ->assertSessionHasErrors('quantity');

        // Valid add
        $this->post('/cart/add', ['product_id' => $product->id, 'quantity' => 2])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('cart_items', ['product_id' => $product->id, 'quantity' => 2]);

        $itemId = (int) CartItem::query()->where('product_id', $product->id)->value('id');

        // Update within stock
        $this->patch("/cart/{$itemId}", ['quantity' => 3])
            ->assertRedirect()
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('cart_items', ['id' => $itemId, 'quantity' => 3]);

        // Update beyond stock fails
        $this->patch("/cart/{$itemId}", ['quantity' => 4])->assertSessionHasErrors('quantity');

        // Remove item
        $this->delete("/cart/{$itemId}")->assertSessionHasNoErrors();
        $this->assertDatabaseMissing('cart_items', ['id' => $itemId]);
    }
}
