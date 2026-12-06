import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { MessageCircle, Save } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';

interface SettingsProps {
    settings: {
        store_name: string;
        store_tagline: string;
        store_description: string;
        whatsapp_owner: string;
        store_email: string;
        store_phone: string;
        store_address: string;
        announcement_text: string;
        instagram_url: string;
        tiktok_url: string;
        facebook_url: string;
        seo_meta_title: string;
        seo_meta_description: string;
        store_logo: string;
        store_favicon: string;
    };
}

export default function SettingsIndex({ settings }: SettingsProps) {
    const form = useForm({
        ...settings,
        logo_file: null as File | null,
        favicon_file: null as File | null,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/settings', { forceFormData: true });
    };

    return (
        <AdminLayout title="Pengaturan Toko & WhatsApp">
            <Head title="Pengaturan Toko — Admin" />

            <form onSubmit={submit} className="space-y-6">
                {/* WhatsApp Owner Highlight */}
                <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-2xs sm:p-6">
                    <h2 className="flex items-center gap-2 text-base font-bold text-[#174D38]">
                        <MessageCircle className="h-5 w-5 text-[#25D366]" />
                        Nomor WhatsApp Pribadi Pemilik Toko
                    </h2>
                    <p className="mt-1 text-xs text-neutral-600">
                        Digunakan sebagai tujuan tombol &ldquo;Kirim Pesanan ke WhatsApp&rdquo; pada halaman Order Success. Gunakan format internasional tanpa tanda <strong>+</strong> (contoh: <code>6281234567890</code>).
                    </p>
                    <div className="mt-3 max-w-md">
                        <input
                            type="text"
                            required
                            value={form.data.whatsapp_owner}
                            onChange={(e) => form.setData('whatsapp_owner', e.target.value)}
                            placeholder="6281234567890"
                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm font-bold text-[#174D38]"
                        />
                        {form.errors.whatsapp_owner && (
                            <p className="mt-1 text-xs text-rose-600">{form.errors.whatsapp_owner}</p>
                        )}
                    </div>
                </div>

                {/* Store Profile */}
                <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs sm:p-6">
                    <h2 className="text-base font-bold text-[#174D38]">Identitas & Kontak Toko</h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-bold uppercase text-neutral-600">Nama Toko</label>
                            <input
                                type="text"
                                required
                                value={form.data.store_name}
                                onChange={(e) => form.setData('store_name', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-neutral-600">Tagline</label>
                            <input
                                type="text"
                                value={form.data.store_tagline}
                                onChange={(e) => form.setData('store_tagline', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-neutral-600">Email Toko</label>
                            <input
                                type="email"
                                value={form.data.store_email}
                                onChange={(e) => form.setData('store_email', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-neutral-600">Telepon Toko</label>
                            <input
                                type="text"
                                value={form.data.store_phone}
                                onChange={(e) => form.setData('store_phone', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold uppercase text-neutral-600">Teks Announcement Bar</label>
                            <input
                                type="text"
                                value={form.data.announcement_text}
                                onChange={(e) => form.setData('announcement_text', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold uppercase text-neutral-600">Alamat Toko</label>
                            <input
                                type="text"
                                value={form.data.store_address}
                                onChange={(e) => form.setData('store_address', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold uppercase text-neutral-600">Deskripsi Toko</label>
                            <textarea
                                rows={3}
                                value={form.data.store_description}
                                onChange={(e) => form.setData('store_description', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-neutral-600">Upload Logo Toko</label>
                            {settings.store_logo && (
                                <img src={settings.store_logo} alt="Logo" className="mt-2 h-14 w-14 rounded-xl object-cover" />
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => form.setData('logo_file', e.target.files?.[0] || null)}
                                className="mt-2 w-full rounded-xl border border-dashed border-neutral-300 px-3 py-2 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-neutral-600">Upload Favicon</label>
                            {settings.store_favicon && (
                                <img src={settings.store_favicon} alt="Favicon" className="mt-2 h-10 w-10 rounded-lg object-cover" />
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => form.setData('favicon_file', e.target.files?.[0] || null)}
                                className="mt-2 w-full rounded-xl border border-dashed border-neutral-300 px-3 py-2 text-xs"
                            />
                        </div>
                    </div>
                </div>

                {/* Social & SEO */}
                <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs sm:p-6">
                    <h2 className="text-base font-bold text-[#174D38]">Media Sosial & SEO Metadata</h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                            <label className="block text-xs font-bold uppercase text-neutral-600">Instagram URL</label>
                            <input type="url" value={form.data.instagram_url} onChange={(e) => form.setData('instagram_url', e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-neutral-600">TikTok URL</label>
                            <input type="url" value={form.data.tiktok_url} onChange={(e) => form.setData('tiktok_url', e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-neutral-600">Facebook URL</label>
                            <input type="url" value={form.data.facebook_url} onChange={(e) => form.setData('facebook_url', e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm" />
                        </div>
                        <div className="sm:col-span-3">
                            <label className="block text-xs font-bold uppercase text-neutral-600">SEO Meta Title</label>
                            <input type="text" value={form.data.seo_meta_title} onChange={(e) => form.setData('seo_meta_title', e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm" />
                        </div>
                        <div className="sm:col-span-3">
                            <label className="block text-xs font-bold uppercase text-neutral-600">SEO Meta Description</label>
                            <textarea rows={2} value={form.data.seo_meta_description} onChange={(e) => form.setData('seo_meta_description', e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm" />
                        </div>
                    </div>

                    <div className="mt-6">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#174D38] px-6 py-3 text-sm font-bold text-white hover:bg-[#36865B] disabled:opacity-50"
                        >
                            <Save className="h-4 w-4" />
                            {form.processing ? 'Menyimpan...' : 'Simpan Pengaturan Toko'}
                        </button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
