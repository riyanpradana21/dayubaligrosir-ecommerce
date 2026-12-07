import { usePage } from '@inertiajs/react';
import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SeoHead } from '@/Components/UI/SeoHead';
import { StorefrontLayout } from '@/Layouts/StorefrontLayout';
import type { SharedPageProps } from '@/types';

export default function Contact() {
    const { store } = usePage<SharedPageProps>().props;
    const ownerWa = (store.whatsapp_owner || '6281234567890').replace(/\D+/g, '');
    const waLink = `https://wa.me/${ownerWa}?text=${encodeURIComponent(`Halo ${store.name}, saya ingin bertanya mengenai produk oleh-oleh Bali.`)}`;

    return (
        <StorefrontLayout>
            <SeoHead title={`Hubungi ${store.name}`} />

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="rounded-3xl border border-[#174D38]/10 bg-white p-6 shadow-xs sm:p-10">
                    <p className="text-xs font-semibold text-[#36865B]">Hubungi Kami</p>
                    <h1 className="mt-1 text-2xl font-semibold text-[#174D38] sm:text-3xl">
                        Layanan Pelanggan &amp; Grosir
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm text-neutral-600">
                        Untuk pemesanan dalam jumlah besar, kerja sama reseller, atau bantuan terkait pesanan Anda, hubungi kami melalui kontak resmi di bawah ini.
                    </p>

                    <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div className="rounded-2xl bg-[#FFF9EF] p-5">
                            <MapPin className="h-5 w-5 text-[#174D38]" />
                            <h2 className="mt-3 text-sm font-semibold text-[#174D38]">Alamat Outlet &amp; Gudang</h2>
                            <p className="mt-1 text-sm text-neutral-700">{store.address}</p>
                        </div>

                        <div className="rounded-2xl bg-[#FFF9EF] p-5">
                            <Phone className="h-5 w-5 text-[#174D38]" />
                            <h2 className="mt-3 text-sm font-semibold text-[#174D38]">Telepon &amp; Email</h2>
                            <p className="mt-1 text-sm text-neutral-700">{store.phone}</p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-neutral-700">
                                <Mail className="h-3.5 w-3.5 text-[#36865B]" />
                                {store.email}
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 sm:flex sm:items-center sm:justify-between">
                        <div>
                            <h3 className="flex items-center gap-2 text-base font-semibold text-[#174D38]">
                                <MessageCircle className="h-5 w-5 text-[#25D366]" />
                                Chat WhatsApp Pemilik Toko
                            </h3>
                            <p className="mt-1 text-xs text-neutral-600">
                                Terhubung langsung ke WhatsApp pribadi {store.name} (+{ownerWa}).
                            </p>
                        </div>
                        <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1fb658] sm:mt-0"
                        >
                            Buka WhatsApp
                            <ExternalLink className="h-4 w-4" />
                        </a>
                    </div>
                </div>
            </div>
        </StorefrontLayout>
    );
}
