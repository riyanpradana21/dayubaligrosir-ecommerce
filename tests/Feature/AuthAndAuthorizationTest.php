<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthAndAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_register_and_is_assigned_customer_role(): void
    {
        $response = $this->post('/register', [
            'name' => 'Komang Ayu',
            'email' => 'komang@example.com',
            'phone' => '081234567890',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertRedirect(route('home'));
        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', [
            'email' => 'komang@example.com',
            'role' => User::ROLE_CUSTOMER,
        ]);
    }

    public function test_customer_can_login_and_guest_cart_merges(): void
    {
        $product = Product::factory()->create(['stock' => 10]);
        $customer = User::factory()->create(['password' => 'secret123']);

        $addResponse = $this->post('/cart/add', [
            'product_id' => $product->id,
            'quantity' => 2,
        ]);
        $addResponse->assertRedirect();

        $sessionCookie = collect($addResponse->headers->getCookies())
            ->firstWhere(fn ($cookie) => $cookie->getName() === config('session.cookie'));

        $loginRequest = $sessionCookie
            ? $this->withUnencryptedCookie($sessionCookie->getName(), $sessionCookie->getValue())
            : $this;

        $response = $loginRequest->post('/login', [
            'email' => $customer->email,
            'password' => 'secret123',
        ]);

        $response->assertRedirect(route('home'));
        $this->assertAuthenticatedAs($customer);
        $userCart = $customer->cart()->firstOrFail();
        $this->assertDatabaseHas('cart_items', [
            'cart_id' => $userCart->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);
    }

    public function test_admin_can_login_via_admin_portal(): void
    {
        $admin = User::factory()->admin()->create(['password' => 'adminpass123']);

        $response = $this->post('/admin/login', [
            'email' => $admin->email,
            'password' => 'adminpass123',
        ]);

        $response->assertRedirect(route('admin.dashboard'));
        $this->assertAuthenticatedAs($admin);
    }

    public function test_customer_cannot_access_admin_routes(): void
    {
        $customer = User::factory()->create();

        $this->actingAs($customer)
            ->get('/admin/dashboard')
            ->assertForbidden();

        $this->actingAs($customer)
            ->post('/admin/categories', ['name' => 'Hack'])
            ->assertForbidden();
    }

    public function test_guest_is_redirected_appropriately(): void
    {
        $this->get('/checkout')->assertRedirect(route('login'));
        $this->get('/admin/dashboard')->assertRedirect(route('admin.login'));
    }
}
