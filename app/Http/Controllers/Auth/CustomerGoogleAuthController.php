<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Socialite\Socialite;
use Laravel\Socialite\Two\InvalidStateException;
use Symfony\Component\HttpFoundation\RedirectResponse as SymfonyRedirectResponse;

class CustomerGoogleAuthController extends Controller
{
    public function __construct(private CartService $cartService) {}

    public function redirect(): SymfonyRedirectResponse
    {
        if (! config('services.google.enabled')) {
            return redirect()->route('login')->withErrors([
                'google' => 'Login Google belum dikonfigurasi untuk lingkungan ini.',
            ]);
        }

        return Socialite::driver('google')->redirect();
    }

    public function callback(Request $request): RedirectResponse
    {
        if (! config('services.google.enabled')) {
            return redirect()->route('login')->withErrors([
                'google' => 'Login Google belum dikonfigurasi untuk lingkungan ini.',
            ]);
        }

        if ($request->query('error')) {
            return redirect()->route('login')->withErrors([
                'google' => 'Proses masuk dengan Google dibatalkan atau gagal.',
            ]);
        }

        try {
            $googleUser = Socialite::driver('google')->user();
        } catch (InvalidStateException) {
            return redirect()->route('login')->withErrors([
                'google' => 'Sesi login Google kedaluwarsa. Silakan coba lagi.',
            ]);
        }

        $googleId = $googleUser->getId();
        $email = $googleUser->getEmail();
        $name = trim((string) $googleUser->getName());

        if (
            ! is_string($googleId)
            || $googleId === ''
            || ! is_string($email)
            || filter_var(trim($email), FILTER_VALIDATE_EMAIL) === false
            || ($googleUser->getRaw()['email_verified'] ?? false) !== true
            || $name === ''
        ) {
            return redirect()->route('login')->withErrors([
                'google' => 'Google tidak memberikan identitas dan email terverifikasi yang valid.',
            ]);
        }

        $email = Str::lower(trim($email));
        $name = Str::limit($name, 120, '');

        $user = User::query()->where('google_id', $googleId)->first()
            ?? User::query()->whereRaw('LOWER(email) = ?', [$email])->first();

        if (! $user) {
            $user = User::query()->create([
                'name' => $name,
                'email' => $email,
                'google_id' => $googleId,
                'role' => User::ROLE_CUSTOMER,
                'is_active' => true,
                'password' => Str::random(64),
            ]);
            $user->forceFill(['email_verified_at' => now()])->save();
        } elseif (! $user->isCustomer() || ! $user->is_active) {
            return redirect()->route('login')->withErrors([
                'google' => 'Akun ini tidak dapat digunakan untuk masuk sebagai pelanggan.',
            ]);
        } elseif ($user->google_id !== null && $user->google_id !== $googleId) {
            return redirect()->route('login')->withErrors([
                'google' => 'Email Google ini sudah terhubung ke akun yang berbeda.',
            ]);
        } elseif ($user->google_id === null) {
            $user->forceFill([
                'google_id' => $googleId,
                'email_verified_at' => $user->email_verified_at ?? now(),
            ])->save();
        }

        $previousSessionId = $request->session()->getId();

        Auth::login($user);
        $request->session()->regenerate();
        $this->cartService->mergeGuestCartToUser($previousSessionId, $user);

        return redirect()->intended(route('home'))
            ->with('success', 'Berhasil masuk dengan Google. Selamat datang, '.$user->name.'!');
    }
}
