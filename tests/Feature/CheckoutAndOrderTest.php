<?php

namespace Tests\Feature;

use App\Models\BankAccount;
use App\Models\Order;
use App\Models\Product;
use App\Models\ShippingMethod;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class CheckoutAndOrderTest extends TestCase
{
    use RefreshDatabase;

    private function createCheckoutFixtures(): array
    {
        $customer = User::factory()->create();
        $admin = User::factory()->admin()->create();
        $product = Product::factory()->create([
            'name' => 'Pie Susu Bali',
            'price' => 50000,
            'discount_price' => 40000,
            'stock' => 10,
            'is_active' => true,
        ]);
        $shipping = ShippingMethod::query()->create([
            'name' => 'JNE Reguler',
            'code' => 'jne_test',
            'base_cost' => 20000,
            'is_active' => true,
        ]);
        $bank = BankAccount::query()->create([
            'bank_name' => 'Bank BCA',
            'account_name' => 'Dayu Bali Grosir',
            'account_number' => '1234567890',
            'is_active' => true,
        ]);

        return compact('customer', 'admin', 'product', 'shipping', 'bank');
    }

    public function test_successful_checkout_persists_order_ignores_tampered_price_and_deducts_stock(): void
    {
        $fx = $this->createCheckoutFixtures();
        $this->actingAs($fx['customer']);

        $this->post('/cart/add', ['product_id' => $fx['product']->id, 'quantity' => 2]);

        $response = $this->post('/checkout', [
            'recipient_name' => 'Budi Santoso',
            'recipient_whatsapp' => '081234567899',
            'shipping_address' => 'Jl. Merdeka No. 1',
            'shipping_city' => 'Denpasar',
            'shipping_district' => 'Denpasar Barat',
            'shipping_postal_code' => '80111',
            'shipping_method_id' => $fx['shipping']->id,
            'bank_account_id' => $fx['bank']->id,
            'idempotency_key' => (string) Str::uuid(),
            // Tampering attempt from client:
            'total_amount' => 1,
            'subtotal' => 1,
            'payment_status' => 'paid',
        ]);

        $order = Order::query()->firstOrFail();
        $response->assertRedirect(route('order.success', $order->order_number));

        // 2 * 40000 (discount price) + 20000 shipping = 100000
        $this->assertEquals(80000.0, (float) $order->subtotal);
        $this->assertEquals(20000.0, (float) $order->shipping_fee);
        $this->assertEquals(100000.0, (float) $order->total_amount);
        $this->assertEquals(Order::STATUS_PENDING, $order->order_status);
        $this->assertEquals(Order::PAYMENT_PENDING, $order->payment_status);

        $this->assertEquals(8, $fx['product']->fresh()->stock);
        $this->assertDatabaseHas('product_stock_histories', [
            'product_id' => $fx['product']->id,
            'order_id' => $order->id,
            'change_amount' => -2,
        ]);
        $this->assertDatabaseCount('cart_items', 0);
    }

    public function test_duplicate_checkout_with_same_idempotency_key_does_not_create_second_order(): void
    {
        $fx = $this->createCheckoutFixtures();
        $this->actingAs($fx['customer']);

        $this->post('/cart/add', ['product_id' => $fx['product']->id, 'quantity' => 2]);
        $key = (string) Str::uuid();

        $payload = [
            'recipient_name' => 'Budi',
            'recipient_whatsapp' => '08123456789',
            'shipping_address' => 'Jl. Sudirman',
            'shipping_city' => 'Denpasar',
            'shipping_district' => 'Renon',
            'shipping_postal_code' => '80226',
            'shipping_method_id' => $fx['shipping']->id,
            'bank_account_id' => $fx['bank']->id,
            'idempotency_key' => $key,
        ];

        $this->post('/checkout', $payload)->assertRedirect();
        $this->post('/checkout', $payload)->assertRedirect();

        $this->assertDatabaseCount('orders', 1);
        $this->assertEquals(8, $fx['product']->fresh()->stock);
    }

    public function test_checkout_fails_when_stock_insufficient_or_product_inactive(): void
    {
        $fx = $this->createCheckoutFixtures();
        $this->actingAs($fx['customer']);

        $this->post('/cart/add', ['product_id' => $fx['product']->id, 'quantity' => 3]);
        // Simulate stock dropping concurrently before checkout
        $fx['product']->update(['stock' => 1]);

        $this->post('/checkout', [
            'recipient_name' => 'Budi',
            'recipient_whatsapp' => '08123456789',
            'shipping_address' => 'Jl. Sudirman',
            'shipping_city' => 'Denpasar',
            'shipping_district' => 'Renon',
            'shipping_postal_code' => '80226',
            'shipping_method_id' => $fx['shipping']->id,
            'bank_account_id' => $fx['bank']->id,
        ])->assertSessionHasErrors('cart');

        $this->assertDatabaseCount('orders', 0);

        // Inactive product case
        $fx['product']->update(['stock' => 10, 'is_active' => false]);
        $this->post('/checkout', [
            'recipient_name' => 'Budi',
            'recipient_whatsapp' => '08123456789',
            'shipping_address' => 'Jl. Sudirman',
            'shipping_city' => 'Denpasar',
            'shipping_district' => 'Renon',
            'shipping_postal_code' => '80226',
            'shipping_method_id' => $fx['shipping']->id,
            'bank_account_id' => $fx['bank']->id,
        ])->assertSessionHasErrors('cart');
    }

    public function test_customer_cannot_access_another_customers_order_and_admin_can_cancel_and_restore_stock(): void
    {
        $fx = $this->createCheckoutFixtures();
        $otherCustomer = User::factory()->create();

        $this->actingAs($fx['customer']);
        $this->post('/cart/add', ['product_id' => $fx['product']->id, 'quantity' => 2]);
        $this->post('/checkout', [
            'recipient_name' => 'Budi',
            'recipient_whatsapp' => '08123456789',
            'shipping_address' => 'Jl. Sudirman',
            'shipping_city' => 'Denpasar',
            'shipping_district' => 'Renon',
            'shipping_postal_code' => '80226',
            'shipping_method_id' => $fx['shipping']->id,
            'bank_account_id' => $fx['bank']->id,
        ]);

        $order = Order::query()->firstOrFail();

        $this->actingAs($otherCustomer)
            ->get("/account/orders/{$order->order_number}")
            ->assertForbidden();

        $this->actingAs($otherCustomer)
            ->get("/order-success/{$order->order_number}")
            ->assertForbidden();

        // Admin cancels order -> stock restored
        $this->actingAs($fx['admin'])
            ->patch("/admin/orders/{$order->id}/status", [
                'order_status' => Order::STATUS_CANCELLED,
                'notes' => 'Dibatalkan atas permintaan pelanggan.',
            ])->assertRedirect();

        $this->assertEquals(Order::STATUS_CANCELLED, $order->fresh()->order_status);
        $this->assertEquals(10, $fx['product']->fresh()->stock);
        $this->assertDatabaseHas('order_status_histories', [
            'order_id' => $order->id,
            'to_status' => Order::STATUS_CANCELLED,
        ]);
    }

    public function test_checkout_index_redirects_when_cart_has_unavailable_item_and_avoids_duplicate_saved_addresses(): void
    {
        $fx = $this->createCheckoutFixtures();
        $this->actingAs($fx['customer']);

        $this->post('/cart/add', ['product_id' => $fx['product']->id, 'quantity' => 3]);
        $fx['product']->update(['stock' => 1]);

        $this->get('/checkout')
            ->assertRedirect(route('cart.index'))
            ->assertSessionHas('error');

        $fx['product']->update(['stock' => 10]);

        $payload = [
            'recipient_name' => 'Budi Santoso',
            'recipient_whatsapp' => '081234567899',
            'shipping_address' => 'Jl. Merdeka No. 1',
            'shipping_city' => 'Denpasar',
            'shipping_district' => 'Denpasar Barat',
            'shipping_postal_code' => '80111',
            'shipping_method_id' => $fx['shipping']->id,
            'bank_account_id' => $fx['bank']->id,
            'save_address' => true,
        ];

        $this->post('/checkout', $payload + ['idempotency_key' => (string) Str::uuid()])->assertRedirect();
        $this->assertDatabaseCount('addresses', 1);

        $this->post('/cart/add', ['product_id' => $fx['product']->id, 'quantity' => 1]);
        $this->post('/checkout', $payload + ['idempotency_key' => (string) Str::uuid()])->assertRedirect();
        $this->assertDatabaseCount('addresses', 1);
    }

    public function test_deleting_default_address_promotes_another_saved_address_as_default(): void
    {
        $customer = User::factory()->create();
        $this->actingAs($customer);

        $first = $customer->addresses()->create([
            'label' => 'Rumah',
            'recipient_name' => 'Made',
            'whatsapp' => '081234567890',
            'address_line' => 'Jl. Pertama',
            'city' => 'Denpasar',
            'district' => 'Renon',
            'postal_code' => '80226',
            'is_default' => true,
        ]);

        $second = $customer->addresses()->create([
            'label' => 'Kantor',
            'recipient_name' => 'Made',
            'whatsapp' => '081234567890',
            'address_line' => 'Jl. Kedua',
            'city' => 'Badung',
            'district' => 'Kuta',
            'postal_code' => '80361',
            'is_default' => false,
        ]);

        $this->delete("/account/addresses/{$first->id}")->assertRedirect();

        $this->assertTrue($second->fresh()->is_default);
    }
}
