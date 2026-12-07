<?php

namespace Tests\Feature;

use App\Models\BankAccount;
use App\Models\Order;
use App\Models\Product;
use App\Models\ShippingMethod;
use App\Models\StoreSetting;
use App\Models\User;
use App\Services\WhatsAppService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PaymentAndWhatsAppTest extends TestCase
{
    use RefreshDatabase;

    private function createOrderForCustomer(): array
    {
        $customer = User::factory()->create();
        $admin = User::factory()->admin()->create();
        $product = Product::factory()->create(['name' => 'Oleh-Oleh Bali', 'price' => 75000, 'stock' => 10]);
        $shipping = ShippingMethod::query()->create([
            'name' => 'JNE Reguler',
            'code' => 'jne',
            'base_cost' => 0,
            'is_active' => true,
        ]);
        $bank = BankAccount::query()->create([
            'bank_name' => 'Bank BCA',
            'account_name' => 'Dayu Bali Grosir',
            'account_number' => '1460889912',
            'is_active' => true,
        ]);

        StoreSetting::setMany([
            'store_name' => 'Dayu Bali Grosir',
            'whatsapp_owner' => '6281234567890',
        ]);

        $this->actingAs($customer);
        $this->post('/cart/add', ['product_id' => $product->id, 'quantity' => 2]);
        $this->post('/checkout', [
            'recipient_name' => 'Nama Pelanggan',
            'recipient_whatsapp' => '081234567891',
            'shipping_address' => 'Jl. Pantai Kuta',
            'shipping_city' => 'Badung',
            'shipping_district' => 'Kuta',
            'shipping_postal_code' => '80361',
            'shipping_method_id' => $shipping->id,
            'bank_account_id' => $bank->id,
        ]);

        $order = Order::query()->with(['items', 'payment'])->firstOrFail();

        return compact('customer', 'admin', 'order');
    }

    public function test_customer_can_upload_valid_payment_proof_and_invalid_file_is_rejected(): void
    {
        Storage::fake('local');
        $fx = $this->createOrderForCustomer();
        $other = User::factory()->create();

        // Invalid extension rejected
        $this->actingAs($fx['customer'])
            ->post("/account/orders/{$fx['order']->order_number}/payment-proof", [
                'proof' => UploadedFile::fake()->create('malware.pdf', 100, 'application/pdf'),
                'sender_name' => 'Pengirim',
                'transfer_amount' => 150000,
                'transfer_date' => '2026-12-06',
            ])->assertSessionHasErrors('proof');

        // Another customer rejected
        $this->actingAs($other)
            ->post("/account/orders/{$fx['order']->order_number}/payment-proof", [
                'proof' => UploadedFile::fake()->image('bukti.jpg'),
                'sender_name' => 'Pengirim',
                'transfer_amount' => 150000,
                'transfer_date' => '2026-12-06',
            ])->assertForbidden();

        // Valid upload
        $this->actingAs($fx['customer'])
            ->post("/account/orders/{$fx['order']->order_number}/payment-proof", [
                'proof' => UploadedFile::fake()->image('bukti.jpg'),
                'sender_name' => 'Nama Pelanggan',
                'transfer_amount' => 150000,
                'transfer_date' => '2026-12-06',
            ])->assertSessionHasNoErrors();

        $this->assertEquals(Order::PAYMENT_SUBMITTED, $fx['order']->fresh()->payment_status);
        $this->assertDatabaseCount('payment_proofs', 1);
    }

    public function test_admin_can_approve_and_reject_payment_with_audit_trail(): void
    {
        Storage::fake('local');
        $fx = $this->createOrderForCustomer();

        $this->actingAs($fx['customer'])
            ->post("/account/orders/{$fx['order']->order_number}/payment-proof", [
                'proof' => UploadedFile::fake()->image('bukti.png'),
                'sender_name' => 'Nama Pelanggan',
                'transfer_amount' => 150000,
                'transfer_date' => '2026-12-06',
            ]);

        $payment = $fx['order']->payment;

        // Admin rejects first
        $this->actingAs($fx['admin'])
            ->post("/admin/payments/{$payment->id}/reject", [
                'rejection_reason' => 'Nominal transfer tidak sesuai tagihan.',
            ])->assertRedirect();

        $this->assertEquals(Order::PAYMENT_REJECTED, $fx['order']->fresh()->payment_status);

        // Customer uploads corrected proof
        $this->actingAs($fx['customer'])
            ->post("/account/orders/{$fx['order']->order_number}/payment-proof", [
                'proof' => UploadedFile::fake()->image('bukti_baru.jpg'),
                'sender_name' => 'Nama Pelanggan',
                'transfer_amount' => 150000,
                'transfer_date' => '2026-12-06',
            ]);

        // Admin approves
        $this->actingAs($fx['admin'])
            ->post("/admin/payments/{$payment->id}/approve")
            ->assertRedirect();

        $fresh = $fx['order']->fresh();
        $this->assertEquals(Order::PAYMENT_PAID, $fresh->payment_status);
        $this->assertEquals(Order::STATUS_PROCESSING, $fresh->order_status);

        // Cannot reject an already-paid payment
        $this->actingAs($fx['admin'])
            ->post("/admin/payments/{$payment->id}/reject", [
                'rejection_reason' => 'Coba tolak setelah lunas.',
            ])->assertSessionHasErrors('payment');
    }

    public function test_cancelled_order_payment_cannot_be_approved_and_tracking_number_updates_log_history(): void
    {
        $fx = $this->createOrderForCustomer();
        $payment = $fx['order']->payment;

        // Tracking number update logs history even if order status stays same
        $this->actingAs($fx['admin'])
            ->patch("/admin/orders/{$fx['order']->id}/status", [
                'order_status' => Order::STATUS_PENDING,
                'tracking_number' => 'JNE-888999',
            ])->assertRedirect();

        $this->assertEquals('JNE-888999', $fx['order']->fresh()->tracking_number);
        $this->assertDatabaseHas('order_status_histories', [
            'order_id' => $fx['order']->id,
            'notes' => 'Nomor resi diperbarui menjadi JNE-888999.',
        ]);

        // Cancel order then attempt approve payment -> rejected by guard
        $this->actingAs($fx['admin'])
            ->patch("/admin/orders/{$fx['order']->id}/status", [
                'order_status' => Order::STATUS_CANCELLED,
            ])->assertRedirect();

        $this->actingAs($fx['admin'])
            ->post("/admin/payments/{$payment->id}/approve")
            ->assertSessionHasErrors('payment');
    }

    public function test_whatsapp_url_uses_owner_number_and_encodes_order_data_correctly(): void
    {
        $fx = $this->createOrderForCustomer();
        $waService = app(WhatsAppService::class);

        StoreSetting::setMany(['whatsapp_owner' => '+62 819-9988-7766']);

        $url = $waService->buildOrderUrl($fx['order']);
        $message = $waService->buildOrderMessage($fx['order']);

        $this->assertStringStartsWith('https://wa.me/6281999887766?text=', $url);
        $this->assertStringContainsString($fx['order']->order_number, $message);
        $this->assertStringContainsString('Nama Pelanggan', $message);
        $this->assertStringContainsString('Oleh-Oleh Bali', $message);
        $this->assertStringContainsString('Rp150.000', $message);
        $this->assertStringContainsString(rawurlencode($message), $url);
    }
}
