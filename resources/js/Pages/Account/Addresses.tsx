import React, { useEffect, useState } from 'react';
import { router, useForm, useHttp } from '@inertiajs/react';
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmModal } from '@/Components/UI/ConfirmModal';
import { SeoHead } from '@/Components/UI/SeoHead';
import { AccountLayout } from '@/Layouts/AccountLayout';
import type { AddressItem } from '@/types';

interface RegionOption {
    code: string;
    name: string;
}

interface RegionOptionsResponse {
    data: RegionOption[];
}

function useRegionOptions(url: string | null) {
    const { get, cancel } = useHttp<{}, RegionOptionsResponse>({});
    const [options, setOptions] = useState<RegionOption[]>([]);
    const [loading, setLoading] = useState(Boolean(url));
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        setOptions([]);
        setError(null);

        if (!url) {
            setLoading(false);
            return;
        }

        setLoading(true);
        get(url)
            .then((response) => {
                if (!cancelled) setOptions(response.data);
            })
            .catch(() => {
                if (!cancelled) setError('Data wilayah gagal dimuat. Silakan coba lagi.');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
            cancel();
        };
    }, [url]);

    return { options, loading, error };
}

function RegionSelect({
    id,
    label,
    placeholder,
    value,
    options,
    loading,
    disabled,
    error,
    onChange,
}: {
    id: string;
    label: string;
    placeholder: string;
    value: string;
    options: RegionOption[];
    loading: boolean;
    disabled: boolean;
    error?: string;
    onChange: (value: string) => void;
}) {
    const prompt = loading
        ? 'Memuat data...'
        : !disabled && options.length === 0
          ? 'Data wilayah belum tersedia'
          : placeholder;

    return (
        <div>
            <label htmlFor={id} className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                {label}
            </label>
            <select
                id={id}
                required
                value={value}
                disabled={disabled || loading}
                onChange={(event) => onChange(event.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none disabled:cursor-not-allowed disabled:bg-neutral-100"
            >
                <option value="">{prompt}</option>
                {options.map((option) => (
                    <option key={option.code} value={option.code}>
                        {option.name}
                    </option>
                ))}
            </select>
            {error && (
                <p id={`${id}-error`} className="mt-1 text-xs text-rose-600">
                    {error}
                </p>
            )}
        </div>
    );
}

export default function Addresses({ addresses }: { addresses: AddressItem[] }) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<AddressItem | null>(null);

    const form = useForm({
        label: 'Rumah',
        recipient_name: '',
        whatsapp: '',
        address_line: '',
        province_code: '',
        city_code: '',
        district_code: '',
        village_code: '',
        postal_code: '',
        notes: '',
        is_default: false,
    });

    const provinces = useRegionOptions('/account/regions/provinces');
    const cities = useRegionOptions(
        form.data.province_code
            ? `/account/regions/provinces/${encodeURIComponent(form.data.province_code)}/cities`
            : null,
    );
    const districts = useRegionOptions(
        form.data.city_code
            ? `/account/regions/cities/${encodeURIComponent(form.data.city_code)}/districts`
            : null,
    );
    const villages = useRegionOptions(
        form.data.district_code
            ? `/account/regions/districts/${encodeURIComponent(form.data.district_code)}/villages`
            : null,
    );
    const regionError = provinces.error || cities.error || districts.error || villages.error;
    const editingAddress = addresses.find((address) => address.id === editingId);

    const startEdit = (addr: AddressItem) => {
        setEditingId(addr.id);
        form.setData({
            label: addr.label,
            recipient_name: addr.recipient_name,
            whatsapp: addr.whatsapp,
            address_line: addr.address_line,
            province_code: addr.province_code || '',
            city_code: addr.city_code || '',
            district_code: addr.district_code || '',
            village_code: addr.village_code || '',
            postal_code: addr.postal_code,
            notes: addr.notes || '',
            is_default: addr.is_default,
        });
    };

    const resetForm = () => {
        setEditingId(null);
        form.reset();
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingId) {
            form.put(`/account/addresses/${editingId}`, { onSuccess: resetForm });
        } else {
            form.post('/account/addresses', { onSuccess: resetForm });
        }
    };

    return (
        <AccountLayout>
            <SeoHead title="Daftar Alamat Pengiriman" />

            <div className="space-y-6">
                <div className="rounded-3xl border border-[#174D38]/10 bg-white p-5 shadow-2xs sm:p-6">
                    <h1 className="flex items-center gap-2 text-lg font-bold text-[#174D38]">
                        <Plus className="h-5 w-5 text-[#D6A84B]" />
                        {editingId ? 'Ubah Alamat Pengiriman' : 'Tambah Alamat Baru'}
                    </h1>

                    {editingAddress && (
                        (!editingAddress.province_code ||
                            !editingAddress.city_code ||
                            !editingAddress.district_code ||
                            !editingAddress.village_code) && (
                            <p role="status" className="mt-3 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
                                Alamat lama belum memiliki kode wilayah. Pilih ulang provinsi, kota/kabupaten, kecamatan,
                                dan desa/kelurahan sebelum menyimpan.
                            </p>
                        )
                    )}

                    {regionError && (
                        <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                            {regionError}
                        </p>
                    )}

                    <form onSubmit={submit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Label Alamat</label>
                            <input
                                type="text"
                                required
                                value={form.data.label}
                                onChange={(e) => form.setData('label', e.target.value)}
                                placeholder="Rumah / Kantor"
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Nama Penerima</label>
                            <input
                                type="text"
                                required
                                value={form.data.recipient_name}
                                onChange={(e) => form.setData('recipient_name', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Nomor WhatsApp</label>
                            <input
                                type="tel"
                                required
                                value={form.data.whatsapp}
                                onChange={(e) => form.setData('whatsapp', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                        <RegionSelect
                            id="province_code"
                            label="Provinsi"
                            placeholder="Pilih provinsi"
                            value={form.data.province_code}
                            options={provinces.options}
                            loading={provinces.loading}
                            disabled={false}
                            error={form.errors.province_code}
                            onChange={(province_code) =>
                                form.setData({
                                    ...form.data,
                                    province_code,
                                    city_code: '',
                                    district_code: '',
                                    village_code: '',
                                })
                            }
                        />
                        <RegionSelect
                            id="city_code"
                            label="Kota / Kabupaten"
                            placeholder="Pilih kota/kabupaten"
                            value={form.data.city_code}
                            options={cities.options}
                            loading={cities.loading}
                            disabled={!form.data.province_code}
                            error={form.errors.city_code}
                            onChange={(city_code) =>
                                form.setData({
                                    ...form.data,
                                    city_code,
                                    district_code: '',
                                    village_code: '',
                                })
                            }
                        />
                        <RegionSelect
                            id="district_code"
                            label="Kecamatan"
                            placeholder="Pilih kecamatan"
                            value={form.data.district_code}
                            options={districts.options}
                            loading={districts.loading}
                            disabled={!form.data.city_code}
                            error={form.errors.district_code}
                            onChange={(district_code) =>
                                form.setData({
                                    ...form.data,
                                    district_code,
                                    village_code: '',
                                })
                            }
                        />
                        <RegionSelect
                            id="village_code"
                            label="Desa / Kelurahan"
                            placeholder="Pilih desa/kelurahan"
                            value={form.data.village_code}
                            options={villages.options}
                            loading={villages.loading}
                            disabled={!form.data.district_code}
                            error={form.errors.village_code}
                            onChange={(village_code) => form.setData('village_code', village_code)}
                        />
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Kode Pos</label>
                            <input
                                type="text"
                                required
                                value={form.data.postal_code}
                                onChange={(e) => form.setData('postal_code', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Alamat Lengkap</label>
                            <textarea
                                rows={2}
                                required
                                value={form.data.address_line}
                                onChange={(e) => form.setData('address_line', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-neutral-700 sm:col-span-2">
                            <input
                                type="checkbox"
                                checked={form.data.is_default}
                                onChange={(e) => form.setData('is_default', e.target.checked)}
                                className="rounded border-neutral-300 text-[#174D38]"
                            />
                            Jadikan alamat utama
                        </label>
                        <div className="flex gap-2 sm:col-span-2">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="rounded-xl bg-[#174D38] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#36865B] disabled:opacity-50"
                            >
                                {editingId ? 'Simpan Perubahan' : 'Simpan Alamat'}
                            </button>
                            {editingId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="rounded-xl border border-neutral-200 px-4 py-2.5 text-sm font-semibold text-neutral-700"
                                >
                                    Batal
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {addresses.map((addr) => (
                        <div key={addr.id} className="rounded-3xl border border-[#174D38]/10 bg-white p-5 shadow-2xs">
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-[#174D38]" />
                                    <span className="text-sm font-bold text-[#174D38]">{addr.label}</span>
                                    {addr.is_default && (
                                        <span className="rounded-full bg-[#D6A84B]/20 px-2 py-0.5 text-[10px] font-bold text-[#174D38]">
                                            Utama
                                        </span>
                                    )}
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        type="button"
                                        onClick={() => startEdit(addr)}
                                        className="rounded-lg p-1.5 text-neutral-500 hover:bg-[#FFF9EF] hover:text-[#174D38]"
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeleteTarget(addr)}
                                        className="rounded-lg p-1.5 text-neutral-500 hover:bg-rose-50 hover:text-rose-600"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                            <p className="mt-2 text-sm font-semibold text-[#242424]">{addr.recipient_name}</p>
                            <p className="text-xs text-neutral-500">{addr.whatsapp}</p>
                            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                                {[
                                    addr.address_line,
                                    addr.village,
                                    addr.district,
                                    addr.city,
                                    addr.province,
                                    addr.postal_code,
                                ]
                                    .filter((part): part is string => Boolean(part))
                                    .join(', ')}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            <ConfirmModal
                open={Boolean(deleteTarget)}
                title="Hapus Alamat?"
                description={`Apakah Anda yakin ingin menghapus alamat "${deleteTarget?.label}"?`}
                danger
                confirmLabel="Hapus"
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (!deleteTarget) return;
                    router.delete(`/account/addresses/${deleteTarget.id}`, {
                        onFinish: () => setDeleteTarget(null),
                    });
                }}
            />
        </AccountLayout>
    );
}
