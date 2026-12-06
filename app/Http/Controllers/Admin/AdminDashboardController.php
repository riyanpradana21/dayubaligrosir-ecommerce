<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Product;
use App\Models\User;
use App\Services\MediaService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function __construct(private MediaService $media)
    {
    }

    public function index(Request $request): Response
    {
        $days = in_array((int) $request->integer('days', 14), [7, 14, 30, 90], true)
            ? (int) $request->integer('days', 14)
            : 14;

        $startDate = now()->subDays($days - 1)->startOfDay();

        $totalRevenue = (float) Order::query()
            ->where('payment_status', Order::PAYMENT_PAID)
            ->where('order_status', '!=', Order::STATUS_CANCELLED)
            ->sum('total_amount');

        $stats = [
            'total_revenue' => $totalRevenue,
            'total_orders' => Order::query()->count(),
            'pending_orders' => Order::query()->where('order_status', Order::STATUS_PENDING)->count(),
            'processing_orders' => Order::query()->where('order_status', Order::STATUS_PROCESSING)->count(),
            'completed_orders' => Order::query()->where('order_status', Order::STATUS_COMPLETED)->count(),
            'pending_verifications' => Payment::query()->where('status', Order::PAYMENT_SUBMITTED)->count(),
            'total_customers' => User::query()->where('role', User::ROLE_CUSTOMER)->count(),
            'total_products' => Product::query()->count(),
            'low_stock_products' => Product::query()->whereColumn('stock', '<=', 'low_stock_threshold')->count(),
        ];

        $dailyRows = Order::query()
            ->select(
                DB::raw('DATE(created_at) as date_key'),
                DB::raw('COUNT(*) as orders_count'),
                DB::raw("SUM(CASE WHEN payment_status = 'paid' AND order_status != 'cancelled' THEN total_amount ELSE 0 END) as revenue")
            )
            ->where('created_at', '>=', $startDate)
            ->groupBy('date_key')
            ->orderBy('date_key')
            ->get()
            ->keyBy('date_key');

        $chartSeries = [];
        for ($i = 0; $i < $days; $i++) {
            $date = Carbon::parse($startDate)->addDays($i);
            $key = $date->toDateString();
            $row = $dailyRows->get($key);

            $chartSeries[] = [
                'date' => $date->format('d M'),
                'orders' => $row ? (int) $row->orders_count : 0,
                'revenue' => $row ? (float) $row->revenue : 0.0,
            ];
        }

        $bestSelling = OrderItem::query()
            ->select(
                'product_name',
                'sku',
                DB::raw('SUM(quantity) as qty_sold'),
                DB::raw('SUM(subtotal) as total_sales')
            )
            ->whereHas('order', fn ($q) => $q->where('order_status', '!=', Order::STATUS_CANCELLED))
            ->groupBy('product_name', 'sku')
            ->orderByDesc('qty_sold')
            ->take(5)
            ->get()
            ->map(fn ($row) => [
                'product_name' => $row->product_name,
                'sku' => $row->sku,
                'qty_sold' => (int) $row->qty_sold,
                'total_sales' => (float) $row->total_sales,
            ]);

        $recentOrders = Order::query()
            ->with('user')
            ->latest()
            ->take(6)
            ->get()
            ->map(fn (Order $order) => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'recipient_name' => $order->recipient_name,
                'total_amount' => (float) $order->total_amount,
                'order_status' => $order->order_status,
                'payment_status' => $order->payment_status,
                'created_at' => $order->created_at?->toIso8601String(),
            ]);

        $recentPayments = Payment::query()
            ->with('order')
            ->latest()
            ->take(6)
            ->get()
            ->map(fn (Payment $payment) => [
                'id' => $payment->id,
                'order_id' => $payment->order_id,
                'order_number' => $payment->order?->order_number,
                'bank_name' => $payment->bank_name,
                'amount' => (float) $payment->amount,
                'status' => $payment->status,
                'created_at' => $payment->created_at?->toIso8601String(),
            ]);

        $lowStockAlerts = Product::query()
            ->with('category')
            ->whereColumn('stock', '<=', 'low_stock_threshold')
            ->orderBy('stock')
            ->take(8)
            ->get()
            ->map(fn (Product $p) => [
                'id' => $p->id,
                'name' => $p->name,
                'sku' => $p->sku,
                'stock' => $p->stock,
                'low_stock_threshold' => $p->low_stock_threshold,
                'category_name' => $p->category?->name,
                'main_image' => $this->media->resolveUrl($p->main_image),
            ]);

        $notifications = $request->user()
            ->notifications()
            ->latest()
            ->take(8)
            ->get()
            ->map(fn ($n) => [
                'id' => $n->id,
                'data' => $n->data,
                'read_at' => $n->read_at?->toIso8601String(),
                'created_at' => $n->created_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'days' => $days,
            'chartSeries' => $chartSeries,
            'bestSelling' => $bestSelling,
            'recentOrders' => $recentOrders,
            'recentPayments' => $recentPayments,
            'lowStockAlerts' => $lowStockAlerts,
            'notifications' => $notifications,
        ]);
    }
}
