import { Form, Head, Link, router } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

import DeleteConfirmModal from '../../components/DeleteConfirmModal';
import { FieldError, FormErrorBanner } from '../../components/FieldError';
import OrderDetailModal from '../../components/OrderDetailModal';
import AppLayout from '../../layouts/AppLayout';
import {
    formatCurrency,
    formatDate,
    ORDER_STATUS_META,
    type Order,
    type OrderStatus,
    PAYMENT_METHOD_META,
    PAYMENT_STATUS_META,
    type PaymentMethod,
    type PaymentStatus,
} from '../../types/order';

interface Filters {
    status: OrderStatus | '';
    payment_status: PaymentStatus | '';
    q: string;
}

interface Props {
    orders: Order[];
    filteredTotal: string;
    counts: Record<string, number>;
    filters: Filters;
}

const STATUS_TABS: { value: OrderStatus | ''; label: string; countKey: string }[] = [
    { value: '', label: 'Tất cả', countKey: 'all' },
    { value: 'pending', label: 'Chờ xử lý', countKey: 'pending' },
    { value: 'processing', label: 'Đang xử lý', countKey: 'processing' },
    { value: 'shipping', label: 'Đang giao', countKey: 'shipping' },
    { value: 'completed', label: 'Hoàn thành', countKey: 'completed' },
    { value: 'cancelled', label: 'Đã hủy', countKey: 'cancelled' },
];

function buildFilterQuery(next: Partial<Filters>, current: Filters): string {
    const merged: Filters = { ...current, ...next };
    const params = new URLSearchParams();
    if (merged.status) params.set('status', merged.status);
    if (merged.payment_status) params.set('payment_status', merged.payment_status);
    if (merged.q.trim()) params.set('q', merged.q.trim());
    return params.toString();
}

function buildFilterUrl(next: Partial<Filters>, current: Filters): string {
    const qs = buildFilterQuery(next, current);
    return qs ? `/orders?${qs}` : '/orders';
}

interface OrderDrawerProps {
    mode: 'create' | 'edit';
    order?: Order | null;
    onClose: () => void;
}

function OrderDrawer({ mode, order, onClose }: OrderDrawerProps) {
    const [quantity, setQuantity] = useState<string>(order ? String(order.quantity) : '1');
    const [unitPrice, setUnitPrice] = useState<string>(order ? String(Number(order.unit_price)) : '500000');

    const previewTotal = (Number(quantity) || 0) * (Number(unitPrice) || 0);
    const isEdit = mode === 'edit' && order;

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <div className="fixed inset-0 animate-fade-in bg-[#090B12]/60 backdrop-blur-xs" onClick={onClose} />

            <div className="relative z-10 flex h-full w-full max-w-xl animate-slide-in-right flex-col bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
                    <div>
                        <h2 className="font-display text-lg font-bold text-zinc-950">
                            {isEdit ? `Chỉnh sửa đơn ${order.order_number}` : 'Tạo đơn hàng mới'}
                        </h2>
                        <p className="text-xs text-zinc-500">
                            {isEdit
                                ? 'Cập nhật thông tin khách hàng, sản phẩm hoặc trạng thái đơn.'
                                : 'Nhập thông tin khách hàng và sản phẩm để tạo đơn bán hàng.'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Đóng"
                        className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
                    >
                        <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <Form
                    action={isEdit ? `/orders/${order.id}` : '/orders'}
                    method={isEdit ? 'put' : 'post'}
                    noValidate
                    onSuccess={onClose}
                    className="flex flex-1 flex-col overflow-hidden"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5">
                                <FormErrorBanner errors={errors} />

                                <div className="flex flex-col gap-3">
                                    <h3 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                                        Thông tin khách hàng
                                    </h3>

                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="customer_name" className="text-sm font-medium text-zinc-700">
                                            Tên khách hàng <span className="text-[#F53003]">*</span>
                                        </label>
                                        <input
                                            id="customer_name"
                                            name="customer_name"
                                            type="text"
                                            defaultValue={order?.customer_name ?? ''}
                                            placeholder="Nguyễn Văn A"
                                            aria-invalid={Boolean(errors.customer_name)}
                                            className={`w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:outline-none focus:ring-2 ${
                                                errors.customer_name
                                                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                                                    : 'border-zinc-200 focus:border-[#F53003] focus:ring-[#F53003]/15'
                                            }`}
                                        />
                                        <FieldError message={errors.customer_name} />
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="customer_phone"
                                                className="text-sm font-medium text-zinc-700"
                                            >
                                                Số điện thoại
                                            </label>
                                            <input
                                                id="customer_phone"
                                                name="customer_phone"
                                                type="text"
                                                defaultValue={order?.customer_phone ?? ''}
                                                placeholder="0901 234 567"
                                                aria-invalid={Boolean(errors.customer_phone)}
                                                className={`w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:outline-none focus:ring-2 ${
                                                    errors.customer_phone
                                                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                                                        : 'border-zinc-200 focus:border-[#F53003] focus:ring-[#F53003]/15'
                                                }`}
                                            />
                                            <FieldError message={errors.customer_phone} />
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="customer_email"
                                                className="text-sm font-medium text-zinc-700"
                                            >
                                                Email
                                            </label>
                                            <input
                                                id="customer_email"
                                                name="customer_email"
                                                type="email"
                                                defaultValue={order?.customer_email ?? ''}
                                                placeholder="khachhang@email.com"
                                                aria-invalid={Boolean(errors.customer_email)}
                                                className={`w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:outline-none focus:ring-2 ${
                                                    errors.customer_email
                                                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                                                        : 'border-zinc-200 focus:border-[#F53003] focus:ring-[#F53003]/15'
                                                }`}
                                            />
                                            <FieldError message={errors.customer_email} />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3 border-t border-zinc-100 pt-5">
                                    <h3 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                                        Chi tiết sản phẩm &amp; giá trị
                                    </h3>

                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="product_name" className="text-sm font-medium text-zinc-700">
                                            Tên sản phẩm <span className="text-[#F53003]">*</span>
                                        </label>
                                        <input
                                            id="product_name"
                                            name="product_name"
                                            type="text"
                                            defaultValue={order?.product_name ?? ''}
                                            placeholder="VD: MacBook Air M3 13-inch"
                                            aria-invalid={Boolean(errors.product_name)}
                                            className={`w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:outline-none focus:ring-2 ${
                                                errors.product_name
                                                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                                                    : 'border-zinc-200 focus:border-[#F53003] focus:ring-[#F53003]/15'
                                            }`}
                                        />
                                        <FieldError message={errors.product_name} />
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div className="flex flex-col gap-1.5">
                                            <label htmlFor="quantity" className="text-sm font-medium text-zinc-700">
                                                Số lượng <span className="text-[#F53003]">*</span>
                                            </label>
                                            <input
                                                id="quantity"
                                                name="quantity"
                                                type="number"
                                                value={quantity}
                                                onChange={(e) => setQuantity(e.target.value)}
                                                aria-invalid={Boolean(errors.quantity)}
                                                className={`w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-zinc-900 tabular-nums transition focus:outline-none focus:ring-2 ${
                                                    errors.quantity
                                                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                                                        : 'border-zinc-200 focus:border-[#F53003] focus:ring-[#F53003]/15'
                                                }`}
                                            />
                                            <FieldError message={errors.quantity} />
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label htmlFor="unit_price" className="text-sm font-medium text-zinc-700">
                                                Đơn giá (VND) <span className="text-[#F53003]">*</span>
                                            </label>
                                            <input
                                                id="unit_price"
                                                name="unit_price"
                                                type="number"
                                                step="1000"
                                                value={unitPrice}
                                                onChange={(e) => setUnitPrice(e.target.value)}
                                                aria-invalid={Boolean(errors.unit_price)}
                                                className={`w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-zinc-900 tabular-nums transition focus:outline-none focus:ring-2 ${
                                                    errors.unit_price
                                                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                                                        : 'border-zinc-200 focus:border-[#F53003] focus:ring-[#F53003]/15'
                                                }`}
                                            />
                                            <FieldError message={errors.unit_price} />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between rounded-xl bg-[#F53003]/[0.06] px-4 py-3 ring-1 ring-inset ring-[#F53003]/20">
                                        <span className="text-xs font-semibold text-zinc-800">
                                            Tổng thành tiền (tự động tính)
                                        </span>
                                        <span className="font-display text-base font-bold text-[#F53003] tabular-nums">
                                            {formatCurrency(Math.max(previewTotal, 0))}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3 border-t border-zinc-100 pt-5">
                                    <h3 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                                        Trạng thái &amp; thanh toán
                                    </h3>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                        <div className="flex flex-col gap-1.5">
                                            <label htmlFor="status" className="text-sm font-medium text-zinc-700">
                                                Trạng thái đơn
                                            </label>
                                            <select
                                                id="status"
                                                name="status"
                                                defaultValue={order?.status ?? 'pending'}
                                                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-[#F53003] focus:outline-none focus:ring-2 focus:ring-[#F53003]/15"
                                            >
                                                {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((key) => (
                                                    <option key={key} value={key}>
                                                        {ORDER_STATUS_META[key].label}
                                                    </option>
                                                ))}
                                            </select>
                                            <FieldError message={errors.status} />
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="payment_method"
                                                className="text-sm font-medium text-zinc-700"
                                            >
                                                Phương thức
                                            </label>
                                            <select
                                                id="payment_method"
                                                name="payment_method"
                                                defaultValue={order?.payment_method ?? 'cod'}
                                                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-[#F53003] focus:outline-none focus:ring-2 focus:ring-[#F53003]/15"
                                            >
                                                {(Object.keys(PAYMENT_METHOD_META) as PaymentMethod[]).map((key) => (
                                                    <option key={key} value={key}>
                                                        {PAYMENT_METHOD_META[key].shortLabel}
                                                    </option>
                                                ))}
                                            </select>
                                            <FieldError message={errors.payment_method} />
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="payment_status"
                                                className="text-sm font-medium text-zinc-700"
                                            >
                                                Thanh toán
                                            </label>
                                            <select
                                                id="payment_status"
                                                name="payment_status"
                                                defaultValue={order?.payment_status ?? 'unpaid'}
                                                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-[#F53003] focus:outline-none focus:ring-2 focus:ring-[#F53003]/15"
                                            >
                                                {(Object.keys(PAYMENT_STATUS_META) as PaymentStatus[]).map((key) => (
                                                    <option key={key} value={key}>
                                                        {PAYMENT_STATUS_META[key].label}
                                                    </option>
                                                ))}
                                            </select>
                                            <FieldError message={errors.payment_status} />
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="notes" className="text-sm font-medium text-zinc-700">
                                            Ghi chú đơn hàng{' '}
                                            <span className="font-normal text-zinc-400">(tùy chọn)</span>
                                        </label>
                                        <textarea
                                            id="notes"
                                            name="notes"
                                            rows={3}
                                            defaultValue={order?.notes ?? ''}
                                            placeholder="Địa chỉ giao hàng, yêu cầu xuất hóa đơn, thời gian nhận..."
                                            className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#F53003] focus:outline-none focus:ring-2 focus:ring-[#F53003]/15"
                                        />
                                        <FieldError message={errors.notes} />
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 border-t border-zinc-200 bg-zinc-50 px-6 py-4">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-[#F53003] px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-[#F53003]/25 transition hover:bg-[#dc2b02] active:scale-[0.98] disabled:opacity-60"
                                >
                                    {processing ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Tạo đơn hàng'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </div>
    );
}

export default function Index({ orders, filteredTotal, counts, filters }: Props) {
    const [createOpen, setCreateOpen] = useState(false);
    const [editingOrder, setEditingOrder] = useState<Order | null>(null);
    const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
    const [deletingOrder, setDeletingOrder] = useState<Order | null>(null);
    const [searchText, setSearchText] = useState(filters.q);

    const handleSearchSubmit = (e: FormEvent) => {
        e.preventDefault();
        router.get(buildFilterUrl({ q: searchText }, filters), {}, { preserveScroll: true });
    };

    const handlePaymentFilterChange = (paymentStatus: string) => {
        router.get(
            buildFilterUrl({ payment_status: paymentStatus as PaymentStatus | '' }, filters),
            {},
            { preserveScroll: true },
        );
    };

    const hasActiveFilters = Boolean(filters.status || filters.payment_status || filters.q);
    const exportQs = buildFilterQuery({}, filters);
    const exportHref = exportQs ? `/orders/export?${exportQs}` : '/orders/export';

    return (
        <>
            <Head title="Quản lý Đơn hàng — LaraGopher" />

            <AppLayout
                title="Quản lý Đơn hàng"
                subtitle={`${orders.length} đơn đang hiển thị · Tổng giá trị ${formatCurrency(filteredTotal)}`}
                activeNav="orders"
                actions={
                    <div className="flex items-center gap-2">
                        <a
                            href={exportHref}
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
                        <button
                            type="button"
                            onClick={() => setCreateOpen(true)}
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
                            Tạo đơn hàng
                        </button>
                    </div>
                }
            >
                <section className="flex animate-fade-up flex-col gap-4 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs sm:p-5">
                    <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-100 pb-4">
                        {STATUS_TABS.map((tab) => {
                            const active = filters.status === tab.value;
                            const count = counts[tab.countKey] ?? 0;

                            return (
                                <Link
                                    key={tab.countKey}
                                    href={buildFilterUrl({ status: tab.value }, filters)}
                                    preserveScroll
                                    className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold transition active:scale-[0.98] ${
                                        active
                                            ? 'bg-zinc-950 text-white shadow-xs'
                                            : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                                    }`}
                                >
                                    {tab.label}
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                                            active ? 'bg-white/15 text-white' : 'bg-zinc-100 text-zinc-600'
                                        }`}
                                    >
                                        {count}
                                    </span>
                                </Link>
                            );
                        })}
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <form onSubmit={handleSearchSubmit} className="flex flex-1 items-center gap-2">
                            <div className="relative flex-1 sm:max-w-sm">
                                <svg
                                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                                    />
                                </svg>
                                <input
                                    type="search"
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}
                                    placeholder="Tìm mã đơn, khách hàng, sản phẩm, SĐT..."
                                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 py-2 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-[#F53003] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F53003]/15"
                                />
                            </div>
                            <button
                                type="submit"
                                className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 active:scale-[0.98]"
                            >
                                Tìm
                            </button>
                        </form>

                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                aria-label="Lọc theo trạng thái thanh toán"
                                value={filters.payment_status}
                                onChange={(e) => handlePaymentFilterChange(e.target.value)}
                                className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 focus:border-[#F53003] focus:outline-none focus:ring-2 focus:ring-[#F53003]/15"
                            >
                                <option value="">Tất cả thanh toán</option>
                                <option value="paid">Đã thanh toán</option>
                                <option value="unpaid">Chưa thanh toán</option>
                                <option value="refunded">Đã hoàn tiền</option>
                            </select>

                            {hasActiveFilters && (
                                <Link
                                    href="/orders"
                                    onClick={() => setSearchText('')}
                                    className="rounded-xl px-3 py-2 text-xs font-semibold text-[#F53003] transition hover:bg-[#F53003]/10"
                                >
                                    Xóa bộ lọc
                                </Link>
                            )}
                        </div>
                    </div>
                </section>

                <section
                    className="animate-fade-up overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs"
                    style={{ animationDelay: '80ms' }}
                >
                    {orders.length === 0 ? (
                        <div className="px-6 py-16 text-center">
                            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
                                <svg
                                    className="size-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={1.6}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"
                                    />
                                </svg>
                            </div>
                            <p className="mt-4 text-sm font-semibold text-zinc-800">Không tìm thấy đơn hàng nào</p>
                            <p className="mt-1 text-xs text-zinc-500">
                                {hasActiveFilters
                                    ? 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm của bạn.'
                                    : 'Tạo đơn hàng đầu tiên để bắt đầu quản lý doanh số.'}
                            </p>
                            {!hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={() => setCreateOpen(true)}
                                    className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#F53003] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#dc2b02] active:scale-[0.98]"
                                >
                                    + Tạo đơn hàng mới
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-zinc-100 bg-zinc-50/80 text-xs font-semibold tracking-wide text-zinc-500 uppercase">
                                        <th className="px-5 py-3.5">Mã đơn &amp; Thời gian</th>
                                        <th className="px-5 py-3.5">Khách hàng</th>
                                        <th className="px-5 py-3.5">Sản phẩm</th>
                                        <th className="px-5 py-3.5 text-right">Thành tiền</th>
                                        <th className="px-5 py-3.5">Thanh toán</th>
                                        <th className="px-5 py-3.5">Trạng thái</th>
                                        <th className="px-5 py-3.5 text-right">Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100">
                                    {orders.map((order) => {
                                        const statusMeta = ORDER_STATUS_META[order.status];
                                        const paymentMeta = PAYMENT_STATUS_META[order.payment_status];
                                        const methodMeta = PAYMENT_METHOD_META[order.payment_method];

                                        return (
                                            <tr key={order.id} className="group transition hover:bg-zinc-50/80">
                                                <td className="px-5 py-4 align-top">
                                                    <button
                                                        type="button"
                                                        onClick={() => setViewingOrder(order)}
                                                        className="font-mono text-xs font-semibold text-[#F53003] underline-offset-2 transition hover:underline"
                                                    >
                                                        {order.order_number}
                                                    </button>
                                                    <p className="mt-0.5 text-[11px] text-zinc-400 tabular-nums">
                                                        {formatDate(order.created_at)}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-4 align-top">
                                                    <p className="font-semibold text-zinc-900">{order.customer_name}</p>
                                                    {order.customer_phone && (
                                                        <p className="mt-0.5 text-xs text-zinc-500">
                                                            {order.customer_phone}
                                                        </p>
                                                    )}
                                                    {order.customer_email && (
                                                        <p className="text-xs text-zinc-400">{order.customer_email}</p>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4 align-top">
                                                    <p className="max-w-xs font-medium text-zinc-800">
                                                        {order.product_name}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-zinc-500 tabular-nums">
                                                        SL: {order.quantity} × {formatCurrency(order.unit_price)}
                                                    </p>
                                                    {order.notes && (
                                                        <p className="mt-1 max-w-xs truncate text-xs text-zinc-400 italic">
                                                            “{order.notes}”
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4 text-right align-top font-display font-bold text-zinc-950 tabular-nums">
                                                    {formatCurrency(order.total_amount)}
                                                </td>
                                                <td className="px-5 py-4 align-top">
                                                    <div className="flex flex-col items-start gap-1">
                                                        <span
                                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${paymentMeta.badge}`}
                                                        >
                                                            {paymentMeta.label}
                                                        </span>
                                                        <span className="text-[11px] text-zinc-500">
                                                            {methodMeta.shortLabel}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 align-top">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusMeta.badge}`}
                                                    >
                                                        <span className={`size-1.5 rounded-full ${statusMeta.dot}`} />
                                                        {statusMeta.label}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-right align-top">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => setViewingOrder(order)}
                                                            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100 active:scale-[0.97]"
                                                        >
                                                            Xem
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditingOrder(order)}
                                                            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100 active:scale-[0.97]"
                                                        >
                                                            Sửa
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setDeletingOrder(order)}
                                                            className="rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 active:scale-[0.97]"
                                                        >
                                                            Xóa
                                                        </button>
                                                    </div>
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

            {createOpen && <OrderDrawer mode="create" onClose={() => setCreateOpen(false)} />}
            {editingOrder && (
                <OrderDrawer
                    key={editingOrder.id}
                    mode="edit"
                    order={editingOrder}
                    onClose={() => setEditingOrder(null)}
                />
            )}
            {viewingOrder && (
                <OrderDetailModal
                    order={viewingOrder}
                    onClose={() => setViewingOrder(null)}
                    onEdit={(order) => setEditingOrder(order)}
                />
            )}
            {deletingOrder && <DeleteConfirmModal order={deletingOrder} onClose={() => setDeletingOrder(null)} />}
        </>
    );
}
