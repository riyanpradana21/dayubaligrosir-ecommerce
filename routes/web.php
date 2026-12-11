<?php

use App\Http\Controllers\Admin\AdminBankAccountController;
use App\Http\Controllers\Admin\AdminBannerController;
use App\Http\Controllers\Admin\AdminCategoryController;
use App\Http\Controllers\Admin\AdminCustomerController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminOrderController;
use App\Http\Controllers\Admin\AdminPaymentController;
use App\Http\Controllers\Admin\AdminProductController;
use App\Http\Controllers\Admin\AdminReportController;
use App\Http\Controllers\Admin\AdminSettingController;
use App\Http\Controllers\Admin\AdminShippingMethodController;
use App\Http\Controllers\Auth\AdminAuthController;
use App\Http\Controllers\Auth\CustomerAuthController;
use App\Http\Controllers\Auth\CustomerGoogleAuthController;
use App\Http\Controllers\SeoController;
use App\Http\Controllers\Storefront\CartController;
use App\Http\Controllers\Storefront\CatalogController;
use App\Http\Controllers\Storefront\CheckoutController;
use App\Http\Controllers\Storefront\CustomerAccountController;
use App\Http\Controllers\Storefront\HomeController;
use App\Http\Controllers\Storefront\IndonesiaRegionController;
use App\Http\Controllers\Storefront\OrderSuccessController;
use Illuminate\Support\Facades\Route;

// Public Storefront Routes
Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/shop', [CatalogController::class, 'shop'])->name('shop');
Route::get('/category/{slug}', [CatalogController::class, 'category'])->name('category.show');
Route::get('/product/{slug}', [CatalogController::class, 'product'])->name('product.show');
Route::get('/about', [HomeController::class, 'about'])->name('about');
Route::get('/contact', [HomeController::class, 'contact'])->name('contact');

// SEO, PWA & Media Routes
Route::get('/sitemap.xml', [SeoController::class, 'sitemap'])->name('sitemap');
Route::get('/robots.txt', [SeoController::class, 'robots'])->name('robots');
Route::get('/manifest.webmanifest', [SeoController::class, 'manifest'])->name('manifest');
Route::get('/media/{path}', [SeoController::class, 'media'])->where('path', '.*')->name('media');

// Shopping Cart (supports browsing before login, merges on login)
Route::get('/cart', [CartController::class, 'index'])->name('cart.index');
Route::post('/cart/add', [CartController::class, 'add'])->middleware('throttle:60,1')->name('cart.add');
Route::patch('/cart/{itemId}', [CartController::class, 'update'])->middleware('throttle:60,1')->name('cart.update');
Route::delete('/cart/{itemId}', [CartController::class, 'remove'])->name('cart.remove');

// Customer Authentication
Route::middleware('guest')->group(function () {
    Route::get('/login', [CustomerAuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [CustomerAuthController::class, 'login'])->middleware('throttle:15,1')->name('login.attempt');
    Route::get('/auth/google', [CustomerGoogleAuthController::class, 'redirect'])
        ->middleware('throttle:15,1')
        ->name('auth.google.redirect');
    Route::get('/auth/google/callback', [CustomerGoogleAuthController::class, 'callback'])
        ->middleware('throttle:15,1')
        ->name('auth.google.callback');
    Route::get('/register', [CustomerAuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [CustomerAuthController::class, 'register'])->middleware('throttle:10,1')->name('register.store');
});

Route::post('/logout', [CustomerAuthController::class, 'logout'])->middleware('auth')->name('logout');

// Authenticated Customer Routes
Route::middleware(['auth', 'role:customer'])->group(function () {
    Route::get('/checkout', [CheckoutController::class, 'index'])->name('checkout.index');
    Route::post('/checkout', [CheckoutController::class, 'store'])->middleware('throttle:15,1')->name('checkout.store');
    Route::get('/order-success/{order_number}', [OrderSuccessController::class, 'show'])->name('order.success');

    Route::prefix('account')->name('account.')->group(function () {
        Route::get('/', [CustomerAccountController::class, 'dashboard'])->name('index');
        Route::get('/profile', [CustomerAccountController::class, 'profile'])->name('profile');
        Route::put('/profile', [CustomerAccountController::class, 'updateProfile'])->name('profile.update');
        Route::put('/password', [CustomerAccountController::class, 'updatePassword'])->name('password.update');

        Route::get('/addresses', [CustomerAccountController::class, 'addresses'])->name('addresses');
        Route::post('/addresses', [CustomerAccountController::class, 'storeAddress'])->name('addresses.store');
        Route::put('/addresses/{address}', [CustomerAccountController::class, 'updateAddress'])->name('addresses.update');
        Route::delete('/addresses/{address}', [CustomerAccountController::class, 'deleteAddress'])->name('addresses.destroy');

        Route::prefix('regions')->name('regions.')->middleware('throttle:60,1')->group(function () {
            Route::get('/provinces', [IndonesiaRegionController::class, 'provinces'])->name('provinces');
            Route::get('/provinces/{provinceCode}/cities', [IndonesiaRegionController::class, 'cities'])->name('cities');
            Route::get('/cities/{cityCode}/districts', [IndonesiaRegionController::class, 'districts'])->name('districts');
            Route::get('/districts/{districtCode}/villages', [IndonesiaRegionController::class, 'villages'])->name('villages');
        });

        Route::get('/orders', [CustomerAccountController::class, 'orders'])->name('orders');
        Route::get('/orders/{order_number}', [CustomerAccountController::class, 'orderDetail'])->name('orders.show');
        Route::post('/orders/{order_number}/payment-proof', [CustomerAccountController::class, 'uploadPaymentProof'])
            ->middleware('throttle:10,1')
            ->name('orders.payment-proof');

        Route::get('/payment-proofs/{proof}', [CustomerAccountController::class, 'paymentProofFile'])
            ->name('payment-proof.show');
    });
});

// Admin Authentication & Dashboard Routes
Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('/login', [AdminAuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AdminAuthController::class, 'login'])->middleware('throttle:15,1')->name('login.attempt');

    Route::middleware(['auth', 'role:admin'])->group(function () {
        Route::post('/logout', [AdminAuthController::class, 'logout'])->name('logout');
        Route::get('/', fn () => redirect()->route('admin.dashboard'))->name('home');
        Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

        // Categories
        Route::get('/categories', [AdminCategoryController::class, 'index'])->name('categories.index');
        Route::post('/categories', [AdminCategoryController::class, 'store'])->name('categories.store');
        Route::put('/categories/{category}', [AdminCategoryController::class, 'update'])->name('categories.update');
        Route::delete('/categories/{category}', [AdminCategoryController::class, 'destroy'])->name('categories.destroy');

        // Products & Stock
        Route::get('/products', [AdminProductController::class, 'index'])->name('products.index');
        Route::post('/products', [AdminProductController::class, 'store'])->name('products.store');
        Route::put('/products/{product}', [AdminProductController::class, 'update'])->name('products.update');
        Route::post('/products/{product}/adjust-stock', [AdminProductController::class, 'adjustStock'])->name('products.adjust-stock');
        Route::delete('/products/images/{image}', [AdminProductController::class, 'deleteImage'])->name('products.images.destroy');
        Route::delete('/products/{product}', [AdminProductController::class, 'destroy'])->name('products.destroy');

        // Orders
        Route::get('/orders', [AdminOrderController::class, 'index'])->name('orders.index');
        Route::get('/orders/{order}', [AdminOrderController::class, 'show'])->name('orders.show');
        Route::patch('/orders/{order}/status', [AdminOrderController::class, 'updateStatus'])->name('orders.update-status');

        // Payments
        Route::get('/payments', [AdminPaymentController::class, 'index'])->name('payments.index');
        Route::post('/payments/{payment}/approve', [AdminPaymentController::class, 'approve'])->name('payments.approve');
        Route::post('/payments/{payment}/reject', [AdminPaymentController::class, 'reject'])->name('payments.reject');
        Route::get('/payment-proofs/{proof}', [AdminPaymentController::class, 'proofFile'])->name('payment-proof.show');

        // Customers
        Route::get('/customers', [AdminCustomerController::class, 'index'])->name('customers.index');
        Route::patch('/customers/{customer}/toggle-active', [AdminCustomerController::class, 'toggleActive'])->name('customers.toggle-active');

        // Bank Accounts
        Route::get('/bank-accounts', [AdminBankAccountController::class, 'index'])->name('bank-accounts.index');
        Route::post('/bank-accounts', [AdminBankAccountController::class, 'store'])->name('bank-accounts.store');
        Route::put('/bank-accounts/{bankAccount}', [AdminBankAccountController::class, 'update'])->name('bank-accounts.update');
        Route::delete('/bank-accounts/{bankAccount}', [AdminBankAccountController::class, 'destroy'])->name('bank-accounts.destroy');

        // Shipping Methods
        Route::get('/shipping-methods', [AdminShippingMethodController::class, 'index'])->name('shipping-methods.index');
        Route::post('/shipping-methods', [AdminShippingMethodController::class, 'store'])->name('shipping-methods.store');
        Route::put('/shipping-methods/{shippingMethod}', [AdminShippingMethodController::class, 'update'])->name('shipping-methods.update');
        Route::delete('/shipping-methods/{shippingMethod}', [AdminShippingMethodController::class, 'destroy'])->name('shipping-methods.destroy');

        // Banners
        Route::get('/banners', [AdminBannerController::class, 'index'])->name('banners.index');
        Route::post('/banners', [AdminBannerController::class, 'store'])->name('banners.store');
        Route::put('/banners/{banner}', [AdminBannerController::class, 'update'])->name('banners.update');
        Route::delete('/banners/{banner}', [AdminBannerController::class, 'destroy'])->name('banners.destroy');

        // Reports & Settings
        Route::get('/reports', [AdminReportController::class, 'index'])->name('reports.index');
        Route::get('/settings', [AdminSettingController::class, 'index'])->name('settings.index');
        Route::post('/settings', [AdminSettingController::class, 'update'])->name('settings.update');
        Route::post('/notifications/read-all', [AdminSettingController::class, 'markNotificationsRead'])->name('notifications.read-all');
    });
});
