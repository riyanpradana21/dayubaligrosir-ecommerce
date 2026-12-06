<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AdminReportController extends Controller
{
    public function index(Request $request): Response
    {
        $dateFrom = (string) $request->string('date_from', now()->subDays(30)->toDateString());
        $dateTo = (string) $request->string('date_to', now()->toDateString());

        $baseQuery = Order::query()
            ->whereDate('created_at', '>=', $dateFrom)
            ->whereDate('created_at', '<=', $dateTo);

        $paidOrders = (clone $baseQuery)
            ->where('payment_status', Order::PAYMENT_PAID)
            ->where('order_status', '!=', Order::STATUS_CANCELLED);

        $summary = [
            'total_orders' => (clone $baseQuery)->count(),
            'paid_orders' => (clone $paidOrders)->count(),
            'cancelled_orders' => (clone $baseQuery)->where('order_status', Order::STATUS_CANCELLED)->count(),
            'gross_revenue' => (float) (clone $paidOrders)->sum('total_amount'),
            'shipping_revenue' => (float) (clone $paidOrders)->sum('shipping_fee'),
            'average_order_value' => (float) ((clone $paidOrders)->avg('total_amount') ?? 0),
        ];

        $dailySales = (clone $baseQuery)
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('COUNT(*) as total_orders'),
                DB::raw("SUM(CASE WHEN payment_status = 'paid' AND order_status != 'cancelled' THEN total_amount ELSE 0 END) as paid_revenue")
            )
            ->groupBy('date')
            ->orderByDesc('date')
            ->get()
            ->map(fn ($r) => [
                'date' => $r->date,
                'total_orders' => (int) $r->total_orders,
                'paid_revenue' => (float) $r->paid_revenue,
            ]);

        $topProducts = OrderItem::query()
            ->select(
                'product_name',
                'sku',
                DB::raw('SUM(quantity) as qty_sold'),
                DB::raw('SUM(subtotal) as revenue')
            )
            ->whereHas('order', function ($q) use ($dateFrom, $dateTo) {
                $q->whereDate('created_at', '>=', $dateFrom)
                    ->whereDate('created_at', '<=', $dateTo)
                    ->where('payment_status', Order::PAYMENT_PAID)
                    ->where('order_status', '!=', Order::STATUS_CANCELLED);
            })
            ->groupBy('product_name', 'sku')
            ->orderByDesc('revenue')
            ->take(10)
            ->get()
            ->map(fn ($r) => [
                'product_name' => $r->product_name,
                'sku' => $r->sku,
                'qty_sold' => (int) $r->qty_sold,
                'revenue' => (float) $r->revenue,
            ]);

        return Inertia::render('Admin/Reports/Index', [
            'filters' => [
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
            ],
            'summary' => $summary,
            'dailySales' => $dailySales,
            'topProducts' => $topProducts,
        ]);
    }
}
