import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

import AppLayout from '../layouts/AppLayout';
import {
    formatCurrency,
    formatDate,
    ORDER_STATUS_META,
    type Order,
    type OrderStatus,
    PAYMENT_METHOD_META,
    PAYMENT_STATUS_META,
    type PaymentMethod,
    type User,
} from '../types/order';

interface DashboardStats {
    totalRevenue: string;
    paidRevenue: string;
    avgOrderValue: string;
    totalOrders: number;
    activeOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    completionRate: number;
}

interface StatusBreakdownItem {
    status: OrderStatus;
    count: number;
    revenue: string;
}

interface PaymentBreakdownItem {
    method: PaymentMethod;
    count: number;
    revenue: string;
}

interface DailyTrendPoint {
    date: string;
    label: string;
    orders: number;
    revenue: string;
}

interface Props {
    user: User;
    stats: DashboardStats;
    statusBreakdown: StatusBreakdownItem[];
    paymentBreakdown: PaymentBreakdownItem[];
    dailyTrend: DailyTrendPoint[];
    recentOrders: Order[];
}

export default function Dashboard({ user, stats, statusBreakdown, paymentBreakdown, dailyTrend, recentOrders }: Props) {
    const [hoveredDay, setHoveredDay] = useState<string | null>(null);

    const totalPaymentRevenue = paymentBreakdown.reduce((sum, item) => sum + Number(item.revenue || 0), 0);
    const maxDailyRevenue = Math.max(...dailyTrend.map((d) => Number(d.revenue || 0)), 1);
    const weekRevenue = dailyTrend.reduce((sum, item) => sum + Number(item.revenue || 0), 0);
    const weekOrders = dailyTrend.reduce((sum, item) => sum + item.orders, 0);

    return (
        <>
            <Head title="Tổng quan — LaraGopher" />

            <AppLayout
                title={`Xin chào, ${user.name}`}
                subtitle="Theo dõi doanh thu, tiến độ xử lý đơn hàng và hiệu suất bán hàng theo thời gian thực."
                activeNav="dashboard"
                actions={
                    <div className="flex items-center gap-2">
                        <a
                            href="/orders/export"
                            className="hidden items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-zinc-700 shadow-xs transition hover:border-zinc-300 hover:bg-zinc-50 active:scale-[0.98] sm:inline-flex"
                        >
                            <svg
                                className="size-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.8}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
                                />
                            </svg>
                            Xuất CSV
                        </a>
                        <Link
                            href="/orders"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#F53003] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#F53003]/25 transition hover:bg-[#dc2b02] active:scale-[0.98]"
                        >
                            <svg
                                className="size-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2.2}
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                            Quản lý đơn hàng
                        </Link>
                    </div>
                }
            >
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div
                        className="group relative animate-fade-up overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F53003]/30 hover:shadow-md"
                        style={{ animationDelay: '0ms' }}
                    >
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-[#F53003]/10 blur-2xl transition-opacity duration-300 group-hover:opacity-100 sm:opacity-60"
                        />
                        <div className="relative flex items-center justify-between">
                            <p className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">
                                Tổng doanh thu
                            </p>
                            <div className="flex size-9 items-center justify-center rounded-xl bg-[#F53003]/10 text-[#F53003] transition-transform duration-200 group-hover:scale-110">
                                <svg
                                    className="size-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={1.8}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                                    />
                                </svg>
                            </div>
                        </div>
                        <p className="relative mt-3 font-display text-2xl font-bold tracking-tight text-zinc-950 tabular-nums">
                            {formatCurrency(stats.totalRevenue)}
                        </p>
                        <p className="relative mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
                            <span className="inline-flex items-center rounded-md bg-emerald-50 px-1.5 py-0.5 font-medium text-emerald-700">
                                Đã thu {formatCurrency(stats.paidRevenue)}
                            </span>
                        </p>
                    </div>

                    <div
                        className="group relative animate-fade-up overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md"
                        style={{ animationDelay: '60ms' }}
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">Tổng đơn hàng</p>
                            <div className="flex size-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 transition-transform duration-200 group-hover:scale-110">
                                <svg
                                    className="size-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={1.8}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"
                                    />
                                </svg>
                            </div>
                        </div>
                        <p className="mt-3 font-display text-2xl font-bold tracking-tight text-zinc-950 tabular-nums">
                            {stats.totalOrders}
                        </p>
                        <p className="mt-2 text-xs text-zinc-500">
                            TB mỗi đơn:{' '}
                            <span className="font-semibold text-zinc-700 tabular-nums">
                                {formatCurrency(stats.avgOrderValue)}
                            </span>
                        </p>
                    </div>

                    <div
                        className="group relative animate-fade-up overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300/70 hover:shadow-md"
                        style={{ animationDelay: '120ms' }}
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">
                                Đang xử lý &amp; giao
                            </p>
                            <div className="flex size-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition-transform duration-200 group-hover:scale-110">
                                <svg
                                    className="size-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={1.8}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"
                                    />
                                </svg>
                            </div>
                        </div>
                        <p className="mt-3 font-display text-2xl font-bold tracking-tight text-zinc-950 tabular-nums">
                            {stats.activeOrders}
                        </p>
                        <p className="mt-2 text-xs text-zinc-500">Cần theo dõi &amp; cập nhật trạng thái</p>
                    </div>

                    <div
                        className="group relative animate-fade-up overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300/70 hover:shadow-md"
                        style={{ animationDelay: '180ms' }}
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">
                                Đơn hoàn thành
                            </p>
                            <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-transform duration-200 group-hover:scale-110">
                                <svg
                                    className="size-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={1.8}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                                    />
                                </svg>
                            </div>
                        </div>
                        <p className="mt-3 font-display text-2xl font-bold tracking-tight text-zinc-950 tabular-nums">
                            {stats.completedOrders}
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
                            <span className="inline-flex items-center rounded-md bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
                                {stats.completionRate}% hoàn tất
                            </span>
                            {stats.cancelledOrders > 0 && (
                                <span className="text-rose-600">{stats.cancelledOrders} đã hủy</span>
                            )}
                        </p>
                    </div>
                </section>

                <section
                    className="animate-fade-up rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs"
                    style={{ animationDelay: '220ms' }}
                >
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 className="font-display text-base font-bold text-zinc-950">
                                Biểu đồ doanh thu 7 ngày gần nhất
                            </h2>
                            <p className="mt-0.5 text-xs text-zinc-500">
                                Di chuột vào từng cột để xem doanh thu và số đơn trong ngày
                            </p>
                        </div>
                        <div className="flex items-center gap-4 text-right">
                            <div>
                                <p className="text-[11px] font-medium text-zinc-400 uppercase">7 ngày qua</p>
                                <p className="font-display text-lg font-bold text-zinc-950 tabular-nums">
                                    {formatCurrency(weekRevenue)}
                                </p>
                            </div>
                            <span className="h-8 w-px bg-zinc-200" />
                            <div>
                                <p className="text-[11px] font-medium text-zinc-400 uppercase">Số đơn</p>
                                <p className="font-display text-lg font-bold text-[#F53003] tabular-nums">
                                    {weekOrders}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 grid h-48 grid-cols-7 items-end gap-2 sm:gap-4">
                        {dailyTrend.map((point, index) => {
                            const val = Number(point.revenue || 0);
                            const heightPct = val > 0 ? Math.max(Math.round((val / maxDailyRevenue) * 100), 10) : 4;
                            const isToday = index === dailyTrend.length - 1;
                            const isHovered = hoveredDay === point.date;

                            return (
                                <div
                                    key={point.date}
                                    onMouseEnter={() => setHoveredDay(point.date)}
                                    onMouseLeave={() => setHoveredDay(null)}
                                    className="relative flex h-full flex-col items-center justify-end gap-2"
                                >
                                    {isHovered && (
                                        <div className="pointer-events-none absolute -top-12 z-20 animate-scale-in rounded-xl bg-[#090B12] px-3 py-1.5 text-center whitespace-nowrap text-white shadow-xl">
                                            <p className="text-xs font-bold tabular-nums">
                                                {formatCurrency(point.revenue)}
                                            </p>
                                            <p className="text-[10px] text-zinc-400">{point.orders} đơn hàng</p>
                                        </div>
                                    )}

                                    <div className="flex h-36 w-full items-end justify-center rounded-xl bg-zinc-50/90 p-1">
                                        <div
                                            className={`w-full max-w-12 rounded-lg transition-all duration-300 ${
                                                val === 0
                                                    ? 'bg-zinc-200/70'
                                                    : isToday
                                                      ? 'bg-gradient-to-t from-[#F53003] to-[#ff6b47] shadow-sm shadow-[#F53003]/30'
                                                      : 'bg-zinc-900/85 hover:bg-[#F53003]'
                                            } ${isHovered ? 'scale-y-[1.03] brightness-110' : ''}`}
                                            style={{ height: `${heightPct}%` }}
                                        />
                                    </div>

                                    <div className="text-center">
                                        <p
                                            className={`text-xs font-semibold tabular-nums ${
                                                isToday ? 'text-[#F53003]' : 'text-zinc-600'
                                            }`}
                                        >
                                            {point.label}
                                        </p>
                                        <p className="text-[10px] text-zinc-400 tabular-nums">{point.orders} đơn</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                    <div
                        className="animate-fade-up rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs lg:col-span-3"
                        style={{ animationDelay: '260ms' }}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="font-display text-base font-bold text-zinc-950">
                                    Phân bổ trạng thái đơn hàng
                                </h2>
                                <p className="mt-0.5 text-xs text-zinc-500">
                                    Số lượng và tổng giá trị đơn hàng theo từng giai đoạn xử lý
                                </p>
                            </div>
                            <Link
                                href="/orders"
                                className="text-xs font-semibold text-[#F53003] transition hover:text-[#dc2b02]"
                            >
                                Chi tiết →
                            </Link>
                        </div>

                        <div className="mt-6 flex flex-col gap-3">
                            {statusBreakdown.map((item) => {
                                const meta = ORDER_STATUS_META[item.status];
                                const pct =
                                    stats.totalOrders > 0 ? Math.round((item.count / stats.totalOrders) * 100) : 0;

                                return (
                                    <Link
                                        key={item.status}
                                        href={`/orders?status=${item.status}`}
                                        className="group -mx-2 flex flex-col gap-1.5 rounded-xl p-2 transition hover:bg-zinc-50"
                                    >
                                        <div className="flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-2.5">
                                                <span className={`size-2.5 rounded-full ${meta.dot}`} />
                                                <span className="font-medium text-zinc-800 group-hover:text-zinc-950">
                                                    {meta.label}
                                                </span>
                                                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-600 tabular-nums">
                                                    {item.count}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-3 tabular-nums">
                                                <span className="text-xs font-semibold text-zinc-900">
                                                    {formatCurrency(item.revenue)}
                                                </span>
                                                <span className="w-9 text-right text-xs text-zinc-400">{pct}%</span>
                                            </div>
                                        </div>
                                        <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                                            <div
                                                className={`h-full rounded-full transition-all duration-500 ${meta.bar}`}
                                                style={{ width: `${Math.max(pct, item.count > 0 ? 4 : 0)}%` }}
                                            />
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    <div
                        className="animate-fade-up rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs lg:col-span-2"
                        style={{ animationDelay: '300ms' }}
                    >
                        <h2 className="font-display text-base font-bold text-zinc-950">Phương thức thanh toán</h2>
                        <p className="mt-0.5 text-xs text-zinc-500">
                            Tỷ trọng doanh thu theo kênh thanh toán (không tính đơn hủy)
                        </p>

                        <div className="mt-6 flex flex-col gap-4">
                            {paymentBreakdown.map((item) => {
                                const meta = PAYMENT_METHOD_META[item.method];
                                const value = Number(item.revenue || 0);
                                const pct =
                                    totalPaymentRevenue > 0 ? Math.round((value / totalPaymentRevenue) * 100) : 0;

                                return (
                                    <div key={item.method} className="flex flex-col gap-1.5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-medium text-zinc-700">{meta.label}</span>
                                            <span className="font-semibold text-zinc-900 tabular-nums">
                                                {formatCurrency(item.revenue)}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-500 ${meta.accent}`}
                                                    style={{ width: `${Math.max(pct, item.count > 0 ? 5 : 0)}%` }}
                                                />
                                            </div>
                                            <span className="w-16 text-right text-[11px] font-medium text-zinc-500 tabular-nums">
                                                {item.count} đơn · {pct}%
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                <section
                    className="animate-fade-up overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs"
                    style={{ animationDelay: '340ms' }}
                >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/80 px-6 py-4">
                        <div>
                            <h2 className="font-display text-base font-bold text-zinc-950">Đơn hàng gần đây</h2>
                            <p className="text-xs text-zinc-500">6 giao dịch mới nhất trong hệ thống</p>
                        </div>
                        <Link
                            href="/orders"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50"
                        >
                            Xem tất cả đơn hàng
                            <span aria-hidden="true">→</span>
                        </Link>
                    </div>

                    {recentOrders.length === 0 ? (
                        <div className="px-6 py-12 text-center">
                            <p className="text-sm font-semibold text-zinc-700">Chưa có đơn hàng nào</p>
                            <p className="mt-1 text-xs text-zinc-500">
                                Bắt đầu bằng việc tạo đơn hàng đầu tiên để theo dõi doanh thu.
                            </p>
                            <Link
                                href="/orders"
                                className="mt-4 inline-flex items-center rounded-xl bg-[#F53003] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#dc2b02]"
                            >
                                + Tạo đơn hàng mới
                            </Link>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-zinc-100 bg-zinc-50/80 text-xs font-semibold tracking-wide text-zinc-500 uppercase">
                                        <th className="px-6 py-3">Mã đơn</th>
                                        <th className="px-6 py-3">Khách hàng</th>
                                        <th className="px-6 py-3">Sản phẩm</th>
                                        <th className="px-6 py-3 text-right">Tổng tiền</th>
                                        <th className="px-6 py-3">Thanh toán</th>
                                        <th className="px-6 py-3">Trạng thái</th>
                                        <th className="px-6 py-3 text-right">Thời gian</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100">
                                    {recentOrders.map((order) => {
                                        const statusMeta = ORDER_STATUS_META[order.status];
                                        const paymentMeta = PAYMENT_STATUS_META[order.payment_status];

                                        return (
                                            <tr key={order.id} className="transition hover:bg-zinc-50/80">
                                                <td className="px-6 py-3.5 font-mono text-xs font-semibold text-[#F53003]">
                                                    {order.order_number}
                                                </td>
                                                <td className="px-6 py-3.5">
                                                    <p className="font-medium text-zinc-900">{order.customer_name}</p>
                                                    {order.customer_phone && (
                                                        <p className="text-xs text-zinc-500">{order.customer_phone}</p>
                                                    )}
                                                </td>
                                                <td className="px-6 py-3.5">
                                                    <p className="max-w-xs truncate font-medium text-zinc-800">
                                                        {order.product_name}
                                                    </p>
                                                    <p className="text-xs text-zinc-500">SL: {order.quantity}</p>
                                                </td>
                                                <td className="px-6 py-3.5 text-right font-semibold text-zinc-950 tabular-nums">
                                                    {formatCurrency(order.total_amount)}
                                                </td>
                                                <td className="px-6 py-3.5">
                                                    <span
                                                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${paymentMeta.badge}`}
                                                    >
                                                        {paymentMeta.label}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-3.5">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusMeta.badge}`}
                                                    >
                                                        <span className={`size-1.5 rounded-full ${statusMeta.dot}`} />
                                                        {statusMeta.label}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-3.5 text-right text-xs text-zinc-500 tabular-nums">
                                                    {formatDate(order.created_at)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </AppLayout>
        </>
    );
}
