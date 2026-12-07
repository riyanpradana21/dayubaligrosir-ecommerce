import React, { useState } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { Check, CheckCircle2, Landmark, MapPin, ShieldCheck, Truck } from 'lucide-react';
import { SafeImage } from '@/Components/UI/SafeImage';
import { SeoHead } from '@/Components/UI/SeoHead';
import { StorefrontLayout } from '@/Layouts/StorefrontLayout';
import { formatIDR } from '@/lib/format';
import type {
    AddressItem,
    BankAccountItem,
    CartPayload,
    SharedPageProps,
    ShippingMethodItem,
} from '@/types';

interface CheckoutProps {
    cart: CartPayload;
    addresses: AddressItem[];
    shippingMethods: ShippingMethodItem[];
    bankAccounts: BankAccountItem[];
    idempotencyKey: string;
}

export default function Checkout({
    cart,
    addresses,
    shippingMethods,
    bankAccounts,
    idempotencyKey,
}: CheckoutProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const defaultAddress = addresses.find((a) => a.is_default) || addresses[0];
    const [selectedAddressId, setSelectedAddressId] = useState<number | null>(defaultAddress?.id ?? null);

    const { data, setData, post, processing, errors } = useForm({
        recipient_name: defaultAddress?.recipient_name || auth.user?.name || '',
        recipient_whatsapp: defaultAddress?.whatsapp || auth.user?.phone || '',
        shipping_address: defaultAddress?.address_line || '',
        shipping_city: defaultAddress?.city || '',
        shipping_district: defaultAddress?.district || '',
        shipping_postal_code: defaultAddress?.postal_code || '',
        shipping_method_id: shippingMethods[0]?.id ?? '',
        bank_account_id: bankAccounts[0]?.id ?? '',
        notes: '',
        idempotency_key: idempotencyKey,
        save_address: addresses.length === 0,
    });

    const selectedShipping = shippingMethods.find((m) => Number(m.id) === Number(data.shipping_method_id));
    const shippingFee = Number(selectedShipping?.base_cost ?? 0);
    const totalAmount = cart.subtotal + shippingFee;

    const applySavedAddress = (addr: AddressItem) => {
        setSelectedAddressId(addr.id);
        setData((prev) => ({
            ...prev,
            recipient_name: addr.recipient_name,
            recipient_whatsapp: addr.whatsapp,
            shipping_address: addr.address_line,
            shipping_city: addr.city,
            shipping_district: addr.district,
            shipping_postal_code: addr.postal_code,
            save_address: false,
        }));
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/checkout');
    };

    const inputClass =
        'mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm transition focus:border-[#174D38] focus:outline-none focus:ring-2 focus:ring-[#174D38]/10';
    const labelClass = 'block text-xs font-medium text-neutral-600';

    return (
        <StorefrontLayout>
            <SeoHead title="Checkout Pesanan" />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <h1 className="text-2xl font-semibold text-[#174D38] sm:text-3xl">Checkout Pesanan</h1>
                <p className="mt-1 text-sm text-neutral-600">
                    Lengkapi informasi penerima, metode pengiriman, dan rekening bank tujuan transfer.
                </p>

                {(errors as Record<string, string | undefined>).cart && (
                    <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                        {(errors as Record<string, string | undefined>).cart}
                    </div>
                )}

                <form onSubmit={submit} className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-7">
                        {/* Saved Addresses */}
                        {addresses.length > 0 && (
                            <div className="rounded-2xl border border-[#174D38]/10 bg-white p-5 shadow-2xs sm:p-6">
                                <h2 className="flex items-center gap-2 text-base font-semibold text-[#174D38]">
                                    <MapPin className="h-4 w-4 text-[#D6A84B]" />
                                    Pilih dari Alamat Tersimpan
                                </h2>
                                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                    {addresses.map((addr) => {
                                        const active = selectedAddressId === addr.id;
                                        return (
                                            <button
                                                key={addr.id}
                                                type="button"
                                                onClick={() => applySavedAddress(addr)}
                                                className={`relative rounded-2xl border p-3.5 text-left transition ${
                                                    active
                                                        ? 'border-[#174D38] bg-[#FFF9EF]'
                                                        : 'border-neutral-200 hover:border-[#36865B] hover:bg-[#FFF9EF]/50'
                                                }`}
                                            >
                                                {active && (
                                                    <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#174D38] text-white">
                                                        <Check className="h-3 w-3" />
                                                    </span>
                                                )}
                                                <p className="pr-6 text-xs font-semibold text-[#174D38]">
                                                    {addr.label} {addr.is_default ? '(Utama)' : ''}
                                                </p>
                                                <p className="mt-0.5 text-sm font-semibold text-[#242424]">
                                                    {addr.recipient_name}
                                                </p>
                                                <p className="line-clamp-2 text-xs text-neutral-600">
                                                    {addr.address_line}, {addr.district}, {addr.city} {addr.postal_code}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Recipient & Address Form */}
                        <div className="rounded-2xl border border-[#174D38]/10 bg-white p-5 shadow-2xs sm:p-6">
                            <h2 className="text-base font-semibold text-[#174D38]">1. Informasi Penerima & Alamat</h2>

                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>Nama Penerima</label>
                                    <input
                                        type="text"
                                        required
                                        value={data.recipient_name}
                                        onChange={(e) => {
                                            setSelectedAddressId(null);
                                            setData('recipient_name', e.target.value);
                                        }}
                                        className={inputClass}
                                    />
                                    {errors.recipient_name && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.recipient_name}</p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>Nomor WhatsApp</label>
                                    <input
                                        type="tel"
                                        required
                                        value={data.recipient_whatsapp}
                                        onChange={(e) => setData('recipient_whatsapp', e.target.value)}
                                        placeholder="08xxxxxxxxxx"
                                        className={inputClass}
                                    />
                                    {errors.recipient_whatsapp && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.recipient_whatsapp}</p>
                                    )}
                                </div>

                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Alamat Lengkap</label>
                                    <textarea
                                        required
                                        rows={3}
                                        value={data.shipping_address}
                                        onChange={(e) => {
                                            setSelectedAddressId(null);
                                            setData('shipping_address', e.target.value);
                                        }}
                                        placeholder="Nama jalan, nomor rumah, RT/RW, patokan"
                                        className={inputClass}
                                    />
                                    {errors.shipping_address && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.shipping_address}</p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>Kota / Kabupaten</label>
                                    <input
                                        type="text"
                                        required
                                        value={data.shipping_city}
                                        onChange={(e) => setData('shipping_city', e.target.value)}
                                        className={inputClass}
                                    />
                                    {errors.shipping_city && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.shipping_city}</p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>Kecamatan</label>
                                    <input
                                        type="text"
                                        required
                                        value={data.shipping_district}
                                        onChange={(e) => setData('shipping_district', e.target.value)}
                                        className={inputClass}
                                    />
                                    {errors.shipping_district && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.shipping_district}</p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>Kode Pos</label>
                                    <input
                                        type="text"
                                        required
                                        value={data.shipping_postal_code}
                                        onChange={(e) => setData('shipping_postal_code', e.target.value)}
                                        className={inputClass}
                                    />
                                    {errors.shipping_postal_code && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.shipping_postal_code}</p>
                                    )}
                                </div>

                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Catatan Pesanan (Opsional)</label>
                                    <input
                                        type="text"
                                        value={data.notes}
                                        onChange={(e) => setData('notes', e.target.value)}
                                        placeholder="Contoh: Packing ekstra aman untuk oleh-oleh pesawat"
                                        className={inputClass}
                                    />
                                </div>

                                <label className="flex items-center gap-2 text-xs font-medium text-neutral-600 sm:col-span-2">
                                    <input
                                        type="checkbox"
                                        checked={Boolean(data.save_address)}
                                        onChange={(e) => setData('save_address', e.target.checked)}
                                        className="rounded border-neutral-300 text-[#174D38] focus:ring-[#174D38]"
                                    />
                                    Simpan alamat ini ke daftar alamat saya
                                </label>
                            </div>
                        </div>

                        {/* Shipping Method */}
                        <div className="rounded-2xl border border-[#174D38]/10 bg-white p-5 shadow-2xs sm:p-6">
                            <h2 className="flex items-center gap-2 text-base font-semibold text-[#174D38]">
                                <Truck className="h-4 w-4 text-[#D6A84B]" />
                                2. Metode Pengiriman
                            </h2>
                            <div className="mt-4 space-y-2.5">
                                {shippingMethods.map((method) => {
                                    const active = Number(data.shipping_method_id) === Number(method.id);
                                    return (
                                        <label
                                            key={method.id}
                                            className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 transition ${
                                                active
                                                    ? 'border-[#174D38] bg-[#FFF9EF]'
                                                    : 'border-neutral-200 hover:border-[#36865B]'
                                            }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <input
                                                    type="radio"
                                                    name="shipping_method_id"
                                                    checked={active}
                                                    onChange={() => setData('shipping_method_id', method.id)}
                                                    className="mt-1 text-[#174D38] focus:ring-[#174D38]"
                                                />
                                                <div>
                                                    <p className="text-sm font-semibold text-[#242424]">{method.name}</p>
                                                    <p className="text-xs text-neutral-600">{method.description}</p>
                                                    {method.estimated_days && (
                                                        <p className="mt-0.5 text-[11px] font-medium text-[#36865B]">
                                                            Estimasi: {method.estimated_days}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            <span className="shrink-0 text-sm font-bold tabular-nums text-[#174D38]">
                                                {Number(method.base_cost) === 0
                                                    ? 'Gratis'
                                                    : formatIDR(method.base_cost)}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                            {errors.shipping_method_id && (
                                <p className="mt-2 text-xs text-rose-600">{errors.shipping_method_id}</p>
                            )}
                        </div>

                        {/* Bank Selection */}
                        <div className="rounded-2xl border border-[#174D38]/10 bg-white p-5 shadow-2xs sm:p-6">
                            <h2 className="flex items-center gap-2 text-base font-semibold text-[#174D38]">
                                <Landmark className="h-4 w-4 text-[#D6A84B]" />
                                3. Rekening Bank Transfer Manual
                            </h2>
                            <p className="mt-1 text-xs text-neutral-500">
                                Pembayaran dilakukan melalui transfer bank manual. Anda akan mendapatkan detail rekening dan tombol konfirmasi WhatsApp setelah pesanan dibuat.
                            </p>
                            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {bankAccounts.map((bank) => {
                                    const active = Number(data.bank_account_id) === Number(bank.id);
                                    return (
                                        <label
                                            key={bank.id}
                                            className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                                                active
                                                    ? 'border-[#174D38] bg-[#FFF9EF]'
                                                    : 'border-neutral-200 hover:border-[#36865B]'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="bank_account_id"
                                                checked={active}
                                                onChange={() => setData('bank_account_id', bank.id)}
                                                className="mt-1 text-[#174D38] focus:ring-[#174D38]"
                                            />
                                            <div>
                                                <p className="text-sm font-semibold text-[#174D38]">{bank.bank_name}</p>
                                                <p className="mt-0.5 text-xs font-semibold tabular-nums text-[#242424]">
                                                    No. Rek: {bank.account_number}
                                                </p>
                                                <p className="text-xs text-neutral-600">a.n. {bank.account_name}</p>
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                            {errors.bank_account_id && (
                                <p className="mt-2 text-xs text-rose-600">{errors.bank_account_id}</p>
                            )}
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-5">
                        <div className="sticky top-28 rounded-2xl border border-[#174D38]/10 bg-white p-5 shadow-xs sm:p-6">
                            <h2 className="text-lg font-semibold text-[#174D38]">Ringkasan Pesanan</h2>

                            <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
                                {cart.items.map((item) => (
                                    <div key={item.id} className="flex items-center gap-3">
                                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#FFF9EF]">
                                            <SafeImage
                                                src={item.image}
                                                alt={item.name}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium text-[#242424]">{item.name}</p>
                                            <p className="text-xs tabular-nums text-neutral-500">
                                                {item.quantity} × {formatIDR(item.unit_price)}
                                            </p>
                                        </div>
                                        <p className="shrink-0 text-sm font-semibold tabular-nums text-[#174D38]">
                                            {formatIDR(item.subtotal)}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-5 space-y-2.5 border-t border-neutral-100 pt-4 text-sm">
                                <div className="flex justify-between text-neutral-600">
                                    <span>Estimasi Berat ({cart.total_items} pcs)</span>
                                    <span className="font-medium tabular-nums text-[#242424]">
                                        {(cart.total_weight / 1000).toFixed(2)} kg
                                    </span>
                                </div>
                                <div className="flex justify-between text-neutral-600">
                                    <span>Subtotal Produk</span>
                                    <span className="font-semibold tabular-nums text-[#242424]">{formatIDR(cart.subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-neutral-600">
                                    <span>Ongkos Kirim ({selectedShipping?.name || '-'})</span>
                                    <span className="font-semibold tabular-nums text-[#242424]">
                                        {shippingFee === 0 ? 'Gratis' : formatIDR(shippingFee)}
                                    </span>
                                </div>
                                <div className="flex justify-between border-t border-neutral-100 pt-3 text-base font-bold text-[#174D38]">
                                    <span>Total Pembayaran</span>
                                    <span className="tabular-nums">{formatIDR(totalAmount)}</span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={processing || cart.has_unavailable}
                                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#174D38] px-5 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#36865B] disabled:opacity-50"
                            >
                                <CheckCircle2 className="h-4 w-4 text-[#D6A84B]" />
                                {processing ? 'Membuat Pesanan...' : 'Buat Pesanan Sekarang'}
                            </button>

                            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-neutral-500">
                                <ShieldCheck className="h-4 w-4 text-[#36865B]" />
                                Stok produk akan dikunci otomatis saat pesanan dibuat
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </StorefrontLayout>
    );
}
