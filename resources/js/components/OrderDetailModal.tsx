import { router } from '@inertiajs/react';
import { useState } from 'react';

import {
    formatCurrency,
    formatDate,
    ORDER_STATUS_META,
    type Order,
    type OrderStatus,
    PAYMENT_METHOD_META,
    PAYMENT_STATUS_META,
} from '../types/order';

interface OrderDetailModalProps {
    order: Order;
    onClose: () => void;
    onEdit: (order: Order) => void;
}

const PROGRESS_STEPS: { key: OrderStatus; label: string }[] = [
    { key: 'pending', label: 'Chờ xử lý' },
    { key: 'processing', label: 'Đang xử lý' },
    { key: 'shipping', label: 'Đang giao' },
    { key: 'completed', label: 'Hoàn thành' },
];

const NEXT_STATUS: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
    pending: { status: 'processing', label: 'Xác nhận xử lý' },
    processing: { status: 'shipping', label: 'Chuyển giao hàng' },
    shipping: { status: 'completed', label: 'Đánh dấu hoàn thành' },
};

export default function OrderDetailModal({ order, onClose, onEdit }: OrderDetailModalProps) {
    const [updating, setUpdating] = useState(false);

    const statusMeta = ORDER_STATUS_META[order.status];
    const paymentMeta = PAYMENT_STATUS_META[order.payment_status];
    const methodMeta = PAYMENT_METHOD_META[order.payment_method];
    const nextAction = NEXT_STATUS[order.status];
    const currentStepIndex = PROGRESS_STEPS.findIndex((step) => step.key === order.status);

    const runQuickPatch = (payload: { status?: OrderStatus; payment_status?: string }) => {
        setUpdating(true);
        router.patch(`/orders/${order.id}/status`, payload, {
            preserveScroll: true,
            onFinish: () => setUpdating(false),
            onSuccess: () => onClose(),
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="no-print fixed inset-0 animate-fade-in bg-[#090B12]/65 backdrop-blur-xs"
                onClick={onClose}
            />

            <div className="print-invoice relative z-10 flex max-h-[90vh] w-full max-w-2xl animate-scale-in flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl">
                <div className="flex items-start justify-between border-b border-zinc-200 bg-zinc-50/70 px-6 py-5">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-sm font-bold text-[#F53003]">{order.order_number}</span>
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusMeta.badge}`}
                            >
                                <span className={`size-1.5 rounded-full ${statusMeta.dot}`} />
                                {statusMeta.label}
                            </span>
                            <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${paymentMeta.badge}`}
                            >
                                {paymentMeta.label}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-zinc-500">
                            Tạo lúc {formatDate(order.created_at)} · Cập nhật {formatDate(order.updated_at)}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Đóng"
                        className="no-print rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-200/70 hover:text-zinc-700"
                    >
                        <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-5">
                    {order.status === 'cancelled' ? (
                        <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                            <span className="size-2 rounded-full bg-rose-500" />
                            Đơn hàng này đã bị hủy và không được tính vào tổng doanh thu.
                        </div>
                    ) : (
                        <div className="grid grid-cols-4 gap-2">
                            {PROGRESS_STEPS.map((step, idx) => {
                                const done = idx <= currentStepIndex;
                                const isCurrent = idx === currentStepIndex;

                                return (
                                    <div key={step.key} className="flex flex-col gap-2">
                                        <div
                                            className={`h-1.5 rounded-full transition-all duration-300 ${
                                                done ? 'bg-[#F53003]' : 'bg-zinc-200'
                                            }`}
                                        />
                                        <span
                                            className={`text-[11px] font-semibold ${
                                                isCurrent ? 'text-[#F53003]' : done ? 'text-zinc-800' : 'text-zinc-400'
                                            }`}
                                        >
                                            {step.label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-4">
                            <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                                Khách hàng
                            </p>
                            <p className="mt-1.5 text-sm font-bold text-zinc-950">{order.customer_name}</p>
                            <p className="mt-1 text-xs text-zinc-600">{order.customer_phone || 'Chưa có SĐT'}</p>
                            <p className="text-xs text-zinc-500">{order.customer_email || 'Chưa có email'}</p>
                        </div>

                        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-4">
                            <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                                Thanh toán
                            </p>
                            <p className="mt-1.5 text-sm font-bold text-zinc-950">{methodMeta.label}</p>
                            <p className="mt-1 text-xs text-zinc-600">Trạng thái: {paymentMeta.label}</p>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-zinc-200/80">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-zinc-100 bg-zinc-50 text-xs font-semibold text-zinc-500 uppercase">
                                    <th className="px-4 py-2.5">Sản phẩm</th>
                                    <th className="px-4 py-2.5 text-center">SL</th>
                                    <th className="px-4 py-2.5 text-right">Đơn giá</th>
                                    <th className="px-4 py-2.5 text-right">Thành tiền</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td className="px-4 py-3 font-medium text-zinc-900">{order.product_name}</td>
                                    <td className="px-4 py-3 text-center text-zinc-700 tabular-nums">
                                        {order.quantity}
                                    </td>
                                    <td className="px-4 py-3 text-right text-zinc-700 tabular-nums">
                                        {formatCurrency(order.unit_price)}
                                    </td>
                                    <td className="px-4 py-3 text-right font-bold text-zinc-950 tabular-nums">
                                        {formatCurrency(order.total_amount)}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                        <div className="flex items-center justify-between border-t border-zinc-200 bg-zinc-50/80 px-4 py-3">
                            <span className="text-xs font-semibold text-zinc-600 uppercase">Tổng cộng</span>
                            <span className="font-display text-lg font-extrabold text-[#F53003] tabular-nums">
                                {formatCurrency(order.total_amount)}
                            </span>
                        </div>
                    </div>

                    {order.notes && (
                        <div className="rounded-xl border border-zinc-200/80 bg-amber-50/40 px-4 py-3">
                            <p className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">Ghi chú</p>
                            <p className="mt-1 text-sm text-zinc-700">{order.notes}</p>
                        </div>
                    )}
                </div>

                <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 bg-zinc-50 px-6 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100 active:scale-[0.98]"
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
                                    d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5Zm-3 0h.008v.008H15V10.5Z"
                                />
                            </svg>
                            In hóa đơn
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                onClose();
                                onEdit(order);
                            }}
                            className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100 active:scale-[0.98]"
                        >
                            Chỉnh sửa
                        </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {order.payment_status === 'unpaid' && order.status !== 'cancelled' && (
                            <button
                                type="button"
                                disabled={updating}
                                onClick={() => runQuickPatch({ payment_status: 'paid' })}
                                className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 active:scale-[0.98] disabled:opacity-60"
                            >
                                Đánh dấu đã thu tiền
                            </button>
                        )}

                        {nextAction && (
                            <button
                                type="button"
                                disabled={updating}
                                onClick={() => runQuickPatch({ status: nextAction.status })}
                                className="rounded-xl bg-[#F53003] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-[#F53003]/25 transition hover:bg-[#dc2b02] active:scale-[0.98] disabled:opacity-60"
                            >
                                {updating ? 'Đang cập nhật...' : nextAction.label}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
