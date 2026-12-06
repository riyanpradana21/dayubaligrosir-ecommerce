<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class MediaService
{
    public function resolveUrl(?string $path, ?string $fallback = null): string
    {
        if (! $path) {
            return $fallback ?: config('store_media.fallback_image');
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, '/')) {
            return $path;
        }

        return '/media/' . ltrim($path, '/');
    }

    public function storePublicImage(UploadedFile $file, string $directory): string
    {
        return $file->store($directory, 'public');
    }

    public function storePrivatePaymentProof(UploadedFile $file): string
    {
        return $file->store('payment-proofs/' . now()->format('Y/m'), 'local');
    }

    public function deletePublicImage(?string $path): void
    {
        if (! $path || str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return;
        }

        $cleanPath = ltrim(str_replace('/media/', '', $path), '/');

        if (Storage::disk('public')->exists($cleanPath)) {
            Storage::disk('public')->delete($cleanPath);
        }
    }
}
