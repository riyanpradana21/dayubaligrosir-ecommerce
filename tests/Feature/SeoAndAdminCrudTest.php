<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\StoreSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeoAndAdminCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_sitemap_and_robots_routes(): void
    {
        Category::factory()->create(['slug' => 'pie-bali', 'is_active' => true]);
        Product::factory()->create(['slug' => 'pie-susu-asli', 'is_active' => true]);

        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml')
            ->assertSee('/category/pie-bali')
            ->assertSee('/product/pie-susu-asli');

        $this->get('/robots.txt')
            ->assertOk()
            ->assertSee('Disallow: /admin');

        StoreSetting::setMany(['store_name' => 'Dayu Bali Grosir']);

        $this->get('/manifest.webmanifest')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/manifest+json; charset=utf-8')
            ->assertJsonFragment([
                'name' => 'Dayu Bali Grosir',
                'short_name' => 'Dayu Bali',
                'display' => 'standalone',
                'theme_color' => '#174D38',
            ]);
    }

    public function test_admin_can_crud_catalog_settings_and_protects_ordered_product_deletion(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $this->actingAs($admin);

        // Create category
        $this->post('/admin/categories', [
            'name' => 'Kopi Kintamani',
            'is_active' => true,
            'sort_order' => 1,
        ])->assertRedirect();

        $category = Category::query()->where('name', 'Kopi Kintamani')->firstOrFail();

        // Create product
        $this->post('/admin/products', [
            'category_id' => $category->id,
            'name' => 'Kopi Arabika 250g',
            'sku' => 'DBG-TEST-001',
            'price' => 65000,
            'stock' => 20,
            'weight' => 250,
            'is_active' => true,
            'is_featured' => true,
        ])->assertRedirect();

        $product = Product::query()->where('sku', 'DBG-TEST-001')->firstOrFail();

        // Adjust stock
        $this->post("/admin/products/{$product->id}/adjust-stock", [
            'adjustment' => 5,
            'notes' => 'Restock baru',
        ])->assertRedirect();
        $this->assertEquals(25, $product->fresh()->stock);

        // Create order item referencing product -> delete should soft-delete, NOT force-delete
        $order = Order::query()->create([
            'order_number' => 'DBG-20261206-9999',
            'user_id' => $customer->id,
            'recipient_name' => 'Tester',
            'recipient_whatsapp' => '0812345',
            'shipping_address' => 'Denpasar',
            'shipping_city' => 'Denpasar',
            'shipping_district' => 'Selatan',
            'shipping_postal_code' => '80222',
            'shipping_method_name' => 'JNE',
            'subtotal' => 65000,
            'shipping_fee' => 0,
            'total_amount' => 65000,
        ]);
        OrderItem::query()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_name' => $product->name,
            'sku' => $product->sku,
            'unit_price' => 65000,
            'quantity' => 1,
            'subtotal' => 65000,
        ]);

        $this->delete("/admin/products/{$product->id}")->assertRedirect();
        $this->assertSoftDeleted('products', ['id' => $product->id]);

        // Update store settings & WhatsApp owner
        $this->post('/admin/settings', [
            'store_name' => 'Dayu Bali Grosir',
            'whatsapp_owner' => '+62 811-2233-4455',
        ])->assertRedirect();

        $this->assertEquals('6281122334455', StoreSetting::getValue('whatsapp_owner'));

        // Create bank account
        $this->post('/admin/bank-accounts', [
            'bank_name' => 'Bank BNI',
            'account_name' => 'Dayu Bali Grosir',
            'account_number' => '8877665544',
            'is_active' => true,
        ])->assertRedirect();
        $this->assertDatabaseHas('bank_accounts', ['bank_name' => 'Bank BNI']);
    }
}
