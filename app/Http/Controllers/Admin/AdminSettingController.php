<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StoreSetting;
use App\Services\MediaService;
use App\Services\WhatsAppService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminSettingController extends Controller
{
    public function __construct(
        private MediaService $media,
        private WhatsAppService $whatsApp
    ) {
    }

    public function index(): Response
    {
        $settings = StoreSetting::getAllMapped();

        return Inertia::render('Admin/Settings/Index', [
            'settings' => [
                'store_name' => $settings['store_name'] ?? 'Dayu Bali Grosir',
                'store_tagline' => $settings['store_tagline'] ?? '',
                'store_description' => $settings['store_description'] ?? '',
                'whatsapp_owner' => $settings['whatsapp_owner'] ?? '',
                'store_email' => $settings['store_email'] ?? '',
                'store_phone' => $settings['store_phone'] ?? '',
                'store_address' => $settings['store_address'] ?? '',
                'announcement_text' => $settings['announcement_text'] ?? '',
                'instagram_url' => $settings['instagram_url'] ?? '',
                'tiktok_url' => $settings['tiktok_url'] ?? '',
                'facebook_url' => $settings['facebook_url'] ?? '',
                'seo_meta_title' => $settings['seo_meta_title'] ?? '',
                'seo_meta_description' => $settings['seo_meta_description'] ?? '',
                'store_logo' => ! empty($settings['store_logo']) ? $this->media->resolveUrl($settings['store_logo']) : '',
                'store_favicon' => ! empty($settings['store_favicon']) ? $this->media->resolveUrl($settings['store_favicon']) : '',
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'store_name' => ['required', 'string', 'max:120'],
            'store_tagline' => ['nullable', 'string', 'max:200'],
            'store_description' => ['nullable', 'string', 'max:1000'],
            'whatsapp_owner' => ['required', 'string', 'min:8', 'max:30'],
            'store_email' => ['nullable', 'email', 'max:160'],
            'store_phone' => ['nullable', 'string', 'max:30'],
            'store_address' => ['nullable', 'string', 'max:500'],
            'announcement_text' => ['nullable', 'string', 'max:300'],
            'instagram_url' => ['nullable', 'url', 'max:255'],
            'tiktok_url' => ['nullable', 'url', 'max:255'],
            'facebook_url' => ['nullable', 'url', 'max:255'],
            'seo_meta_title' => ['nullable', 'string', 'max:160'],
            'seo_meta_description' => ['nullable', 'string', 'max:300'],
            'logo_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,svg', 'max:2048'],
            'favicon_file' => ['nullable', 'image', 'mimes:png,ico,jpg,jpeg,webp', 'max:1024'],
        ]);

        $payload = [
            'store_name' => $validated['store_name'],
            'store_tagline' => $validated['store_tagline'] ?? '',
            'store_description' => $validated['store_description'] ?? '',
            'whatsapp_owner' => $this->whatsApp->sanitizePhone($validated['whatsapp_owner']),
            'store_email' => $validated['store_email'] ?? '',
            'store_phone' => $validated['store_phone'] ?? '',
            'store_address' => $validated['store_address'] ?? '',
            'announcement_text' => $validated['announcement_text'] ?? '',
            'instagram_url' => $validated['instagram_url'] ?? '',
            'tiktok_url' => $validated['tiktok_url'] ?? '',
            'facebook_url' => $validated['facebook_url'] ?? '',
            'seo_meta_title' => $validated['seo_meta_title'] ?? '',
            'seo_meta_description' => $validated['seo_meta_description'] ?? '',
        ];

        if ($request->hasFile('logo_file')) {
            $oldLogo = StoreSetting::getValue('store_logo');
            $this->media->deletePublicImage($oldLogo);
            $payload['store_logo'] = $this->media->storePublicImage($request->file('logo_file'), 'branding');
        }

        if ($request->hasFile('favicon_file')) {
            $oldFav = StoreSetting::getValue('store_favicon');
            $this->media->deletePublicImage($oldFav);
            $payload['store_favicon'] = $this->media->storePublicImage($request->file('favicon_file'), 'branding');
        }

        StoreSetting::setMany($payload, 'general');

        return back()->with('success', 'Pengaturan toko berhasil disimpan.');
    }

    public function markNotificationsRead(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications->markAsRead();

        return back()->with('success', 'Semua notifikasi ditandai sudah dibaca.');
    }
}
