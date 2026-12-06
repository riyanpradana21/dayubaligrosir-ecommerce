import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { LayoutDashboard, MapPin, Package, User } from 'lucide-react';
import { StorefrontLayout } from '@/Layouts/StorefrontLayout';
import type { SharedPageProps } from '@/types';

const ACCOUNT_LINKS = [
    { name: 'Ringkasan', href: '/account', icon: LayoutDashboard, exact: true },
    { name: 'Pesanan Saya', href: '/account/orders', icon: Package, exact: false },
    { name: 'Daftar Alamat', href: '/account/addresses', icon: MapPin, exact: false },
    { name: 'Profil & Sandi', href: '/account/profile', icon: User, exact: false },
];

export function AccountLayout({ children }: { children: React.ReactNode }) {
    const { auth } = usePage<SharedPageProps>().props;
    const { url } = usePage();

    return (
        <StorefrontLayout>
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <aside className="lg:col-span-3">
                        <div className="rounded-3xl border border-[#174D38]/10 bg-white p-5 shadow-2xs">
                            <div className="border-b border-neutral-100 pb-4">
                                <p className="text-xs font-bold uppercase tracking-wider text-[#36865B]">Akun Pelanggan</p>
                                <p className="mt-1 truncate text-base font-bold text-[#174D38]">{auth.user?.name}</p>
                                <p className="truncate text-xs text-neutral-500">{auth.user?.email}</p>
                            </div>

                            <nav className="mt-4 flex flex-row gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                                {ACCOUNT_LINKS.map((item) => {
                                    const Icon = item.icon;
                                    const active = item.exact
                                        ? url === item.href
                                        : url.startsWith(item.href);

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                                                active
                                                    ? 'bg-[#174D38] text-white'
                                                    : 'text-[#242424] hover:bg-[#FFF9EF] hover:text-[#174D38]'
                                            }`}
                                        >
                                            <Icon className="h-4 w-4" />
                                            <span>{item.name}</span>
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>
                    </aside>

                    <div className="lg:col-span-9">{children}</div>
                </div>
            </div>
        </StorefrontLayout>
    );
}
