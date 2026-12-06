import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, ShieldCheck, ShieldOff } from 'lucide-react';
import { Pagination } from '@/Components/UI/Pagination';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatDateID, formatIDR } from '@/lib/format';
import type { PaginatedData } from '@/types';

interface CustomerRow {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    is_active: boolean;
    orders_count: number;
    total_spent: number | string | null;
    created_at: string;
}

export default function CustomersIndex({
    customers,
    search: initialSearch,
}: {
    customers: PaginatedData<CustomerRow>;
    search: string;
}) {
    const [search, setSearch] = useState(initialSearch);

    return (
        <AdminLayout title="Daftar Pelanggan">
            <Head title="Pelanggan — Admin" />

            <div className="mb-5 rounded-2xl border border-neutral-200 bg-white p-4 shadow-2xs">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        router.get('/admin/customers', { search }, { preserveState: true });
                    }}
                    className="relative max-w-md"
                >
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama, email, atau nomor WhatsApp..."
                        className="w-full rounded-xl border border-neutral-200 py-2 pl-9 pr-3 text-sm"
                    />
                </form>
            </div>

            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xs">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left text-sm">
                        <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
                            <tr>
                                <th className="px-4 py-3">Pelanggan</th>
                                <th className="px-4 py-3">WhatsApp</th>
                                <th className="px-4 py-3">Total Pesanan</th>
                                <th className="px-4 py-3">Total Belanja</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                            {customers.data.map((c) => (
                                <tr key={c.id} className="hover:bg-[#FFF9EF]/40">
                                    <td className="px-4 py-3">
                                        <p className="font-bold text-[#242424]">{c.name}</p>
                                        <p className="text-xs text-neutral-500">{c.email}</p>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-neutral-600">{c.phone || '-'}</td>
                                    <td className="px-4 py-3 font-semibold">{c.orders_count}</td>
                                    <td className="px-4 py-3 font-bold text-[#174D38]">{formatIDR(c.total_spent)}</td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                                c.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                            }`}
                                        >
                                            {c.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                        <p className="mt-0.5 text-[10px] text-neutral-400">
                                            Bergabung {formatDateID(c.created_at, false)}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button
                                            type="button"
                                            onClick={() => router.patch(`/admin/customers/${c.id}/toggle-active`)}
                                            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                                                c.is_active
                                                    ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                            }`}
                                        >
                                            {c.is_active ? (
                                                <>
                                                    <ShieldOff className="h-3.5 w-3.5" /> Nonaktifkan
                                                </>
                                            ) : (
                                                <>
                                                    <ShieldCheck className="h-3.5 w-3.5" /> Aktifkan
                                                </>
                                            )}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Pagination links={customers.links} />
        </AdminLayout>
    );
}
