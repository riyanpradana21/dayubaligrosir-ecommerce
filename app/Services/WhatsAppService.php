<?php

namespace App\Services;

use App\Models\Order;
use App\Models\StoreSetting;

class WhatsAppService
{
    public function sanitizePhone(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone) ?? '';

        if ($digits === '') {
            return '';
        }

        if (str_starts_with($digits, '0')) {
            return '62' . substr($digits, 1);
        }

        return $digits;
    }

    public function formatCurrency(float|int|string $amount): string
    {
        return 'Rp' . number_format((float) $amount, 0, ',', '.');
    }

    public function buildOrderMessage(Order $order): string
    {
        $order->loadMissing(['items', 'payment']);

        $storeName = strtoupper((string) StoreSetting::getValue('store_name', 'DAYU BALI GROSIR'));
        $brandDisplay = (string) StoreSetting::getValue('store_name', 'Dayu Bali Grosir');

        $lines = [
            "PESANAN BARU - {$storeName}",
            '',
            "Halo {$brandDisplay}!",
            'Saya ingin menginformasikan pesanan baru dari website.',
            '',
            "Nomor Order: {$order->order_number}",
            "Nama Customer: {$order->recipient_name}",
            "Nomor WhatsApp: {$order->recipient_whatsapp}",
            'Detail Produk:',
        ];

        foreach ($order->items as $item) {
            $lines[] = "- {$item->product_name}";
            $lines[] = "  Qty: {$item->quantity}";
            $lines[] = '  Harga: ' . $this->formatCurrency($item->unit_price);
        }

        $lines[] = 'Ongkos Kirim: ' . $this->formatCurrency($order->shipping_fee) . " ({$order->shipping_method_name})";
        $lines[] = 'Total Pembayaran: ' . $this->formatCurrency($order->total_amount);

        $bankName = $order->payment?->bank_name;
        $paymentLabel = $bankName ? "Transfer Bank ({$bankName})" : 'Transfer Bank';

        $lines[] = "Metode Pembayaran: {$paymentLabel}";
        $lines[] = 'Status Pesanan: ' . strtoupper($order->order_status);
        $lines[] = 'Status Pembayaran: ' . strtoupper($order->payment_status);
        $lines[] = '';
        $lines[] = 'Silakan periksa pesanan melalui dashboard.';
        $lines[] = 'Terima kasih.';

        return implode("\n", $lines);
    }

    public function buildOrderUrl(Order $order): string
    {
        $ownerRaw = (string) StoreSetting::getValue('whatsapp_owner', '6281234567890');
        $ownerNumber = $this->sanitizePhone($ownerRaw);
        $encodedMessage = rawurlencode($this->buildOrderMessage($order));

        return "https://wa.me/{$ownerNumber}?text={$encodedMessage}";
    }
}
