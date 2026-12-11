<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Socialite\Socialite;
use Laravel\Socialite\Two\InvalidStateException;
use Laravel\Socialite\Two\User as GoogleUser;
use Tests\TestCase;

class CustomerGoogleAuthControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_google_redirect_uses_the_configured_environment_callback(): void
    {
        $callbackUrl = 'https://shop.example.com/auth/google/callback';
        $this->configureGoogle($callbackUrl);

        $response = $this->get(route('auth.google.redirect'));

        $response->assertRedirect();

        parse_str((string) parse_url($response->headers->get('Location'), PHP_URL_QUERY), $query);

        $this->assertSame($callbackUrl, $query['redirect_uri'] ?? null);
    }

    public function test_google_login_is_rejected_when_environment_credentials_are_missing(): void
    {
        config([
            'app.url' => 'https://shop.example.com',
            'services.google.client_id' => '',
            'services.google.client_secret' => '',
            'services.google.redirect' => '',
            'services.google.enabled' => false,
        ]);

        $this->get(route('login'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/Login')
                ->where('googleLoginEnabled', false));

        $this->get(route('auth.google.redirect'))
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors('google');
    }

    public function test_login_page_exposes_google_login_when_environment_credentials_are_configured(): void
    {
        $this->configureGoogle();

        $this->get(route('login'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/Login')
                ->where('googleLoginEnabled', true));
    }

    public function test_verified_google_user_can_register_and_keep_the_guest_cart(): void
    {
        $this->configureGoogle();
        $product = Product::factory()->create(['stock' => 10]);

        $cartResponse = $this->post('/cart/add', [
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        $sessionCookie = collect($cartResponse->headers->getCookies())
            ->firstWhere(fn ($cookie) => $cookie->getName() === config('session.cookie'));

        Socialite::fake('google', GoogleUser::fake([
            'id' => 'google-customer-123',
            'name' => 'Komang Ayu',
            'email' => 'komang@example.com',
            'email_verified' => true,
        ]));

        $callbackRequest = $sessionCookie
            ? $this->withUnencryptedCookie($sessionCookie->getName(), $sessionCookie->getValue())
            : $this;
        $response = $callbackRequest->get(route('auth.google.callback'));

        $response->assertRedirect(route('home'));

        $customer = User::query()->where('email', 'komang@example.com')->firstOrFail();
        $this->assertAuthenticatedAs($customer);
        $this->assertDatabaseHas('users', [
            'id' => $customer->id,
            'role' => User::ROLE_CUSTOMER,
            'google_id' => 'google-customer-123',
        ]);
        $this->assertNotNull($customer->email_verified_at);

        $userCart = $customer->cart()->firstOrFail();
        $this->assertDatabaseHas('cart_items', [
            'cart_id' => $userCart->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);
    }

    public function test_verified_google_email_can_be_linked_to_an_existing_customer(): void
    {
        $this->configureGoogle();
        $customer = User::factory()->create([
            'email' => 'Komang@Example.com',
            'email_verified_at' => null,
        ]);
        Socialite::fake('google', GoogleUser::fake([
            'id' => 'google-customer-456',
            'name' => 'Komang Ayu',
            'email' => 'komang@example.com',
            'email_verified' => true,
        ]));

        $this->get(route('auth.google.callback'))
            ->assertRedirect(route('home'));

        $customer->refresh();
        $this->assertAuthenticatedAs($customer);
        $this->assertSame('google-customer-456', $customer->google_id);
        $this->assertNotNull($customer->email_verified_at);
    }

    public function test_google_login_rejects_an_unverified_email(): void
    {
        $this->configureGoogle();
        Socialite::fake('google', GoogleUser::fake([
            'id' => 'google-unverified-123',
            'name' => 'Unverified User',
            'email' => 'unverified@example.com',
            'email_verified' => false,
        ]));

        $this->get(route('auth.google.callback'))
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors('google');

        $this->assertGuest();
        $this->assertDatabaseMissing('users', ['email' => 'unverified@example.com']);
    }

    public function test_google_login_rejects_an_admin_account(): void
    {
        $this->configureGoogle();
        $admin = User::factory()->admin()->create(['email' => 'admin@example.com']);
        Socialite::fake('google', GoogleUser::fake([
            'id' => 'google-admin-123',
            'name' => 'Store Admin',
            'email' => $admin->email,
            'email_verified' => true,
        ]));

        $this->get(route('auth.google.callback'))
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors('google');

        $this->assertGuest();
        $this->assertNull($admin->fresh()->google_id);
    }

    public function test_google_login_rejects_an_inactive_customer(): void
    {
        $this->configureGoogle();
        $customer = User::factory()->create([
            'email' => 'inactive@example.com',
            'is_active' => false,
        ]);
        Socialite::fake('google', GoogleUser::fake([
            'id' => 'google-inactive-123',
            'name' => 'Inactive Customer',
            'email' => $customer->email,
            'email_verified' => true,
        ]));

        $this->get(route('auth.google.callback'))
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors('google');

        $this->assertGuest();
        $this->assertNull($customer->fresh()->google_id);
    }

    public function test_google_login_rejects_a_conflicting_google_identity(): void
    {
        $this->configureGoogle();
        $customer = User::factory()->create([
            'email' => 'komang@example.com',
            'google_id' => 'google-original-123',
        ]);
        Socialite::fake('google', GoogleUser::fake([
            'id' => 'google-conflicting-456',
            'name' => 'Komang Ayu',
            'email' => $customer->email,
            'email_verified' => true,
        ]));

        $this->get(route('auth.google.callback'))
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors('google');

        $this->assertGuest();
        $this->assertSame('google-original-123', $customer->fresh()->google_id);
    }

    public function test_google_login_returns_to_login_when_oauth_state_is_invalid(): void
    {
        $this->configureGoogle();
        Socialite::fake('google', fn () => throw new InvalidStateException);

        $this->get(route('auth.google.callback'))
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors('google');

        $this->assertGuest();
    }

    private function configureGoogle(string $callbackUrl = 'http://localhost:8000/auth/google/callback'): void
    {
        config([
            'services.google.client_id' => 'test-google-client-id',
            'services.google.client_secret' => 'test-google-client-secret',
            'services.google.redirect' => $callbackUrl,
            'services.google.enabled' => true,
        ]);
    }
}
