<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class CustomerAuthController extends Controller
{
    public function __construct(private CartService $cartService) {}

    public function showLogin(Request $request): Response|RedirectResponse
    {
        if ($request->user()?->isCustomer()) {
            return redirect()->route('account.index');
        }

        return Inertia::render('Auth/Login', [
            'googleLoginEnabled' => config('services.google.enabled'),
        ]);
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $previousSessionId = $request->session()->getId();

        if (! Auth::attempt($credentials, $request->boolean('remember'))) {
            return back()->withErrors([
                'email' => 'Email atau kata sandi tidak sesuai.',
            ])->onlyInput('email');
        }

        /** @var User $user */
        $user = $request->user();

        if (! $user->is_active) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return back()->withErrors([
                'email' => 'Akun Anda sedang dinonaktifkan.',
            ])->onlyInput('email');
        }

        if ($user->isAdmin()) {
            $request->session()->regenerate();

            return redirect()->intended(route('admin.dashboard'));
        }

        $request->session()->regenerate();
        $this->cartService->mergeGuestCartToUser($previousSessionId, $user);

        return redirect()->intended(route('home'))
            ->with('success', 'Selamat datang kembali, '.$user->name.'!');
    }

    public function showRegister(Request $request): Response|RedirectResponse
    {
        if ($request->user()?->isCustomer()) {
            return redirect()->route('account.index');
        }

        return Inertia::render('Auth/Register');
    }

    public function register(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:160', 'unique:users,email'],
            'phone' => ['required', 'string', 'min:8', 'max:25'],
            'password' => ['required', 'confirmed', Password::min(8)],
        ]);

        $previousSessionId = $request->session()->getId();

        $user = User::query()->create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'role' => User::ROLE_CUSTOMER,
            'is_active' => true,
            'password' => Hash::make($validated['password']),
        ]);

        Auth::login($user);
        $request->session()->regenerate();
        $this->cartService->mergeGuestCartToUser($previousSessionId, $user);

        return redirect()->intended(route('home'))
            ->with('success', 'Pendaftaran berhasil! Selamat berbelanja di Dayu Bali Grosir.');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home')
            ->with('info', 'Anda telah keluar dari akun.');
    }
}
