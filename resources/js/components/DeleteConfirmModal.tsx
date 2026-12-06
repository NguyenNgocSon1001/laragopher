import { Form } from '@inertiajs/react';

import { formatCurrency, type Order } from '../types/order';

interface DeleteConfirmModalProps {
    order: Order;
    onClose: () => void;
}

export default function DeleteConfirmModal({ order, onClose }: DeleteConfirmModalProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 animate-fade-in bg-[#090B12]/65 backdrop-blur-xs" onClick={onClose} />

            <div className="relative z-10 w-full max-w-md animate-scale-in overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl">
                <div className="p-6">
                    <div className="flex items-start gap-4">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200">
                            <svg
                                className="size-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                                />
                            </svg>
                        </div>

                        <div>
                            <h3 className="font-display text-base font-bold text-zinc-950">Xác nhận xóa đơn hàng</h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                                Bạn có chắc muốn xóa đơn{' '}
                                <span className="font-mono font-semibold text-zinc-950">{order.order_number}</span> của{' '}
                                <span className="font-semibold text-zinc-900">{order.customer_name}</span> (
                                <span className="font-semibold text-[#F53003] tabular-nums">
                                    {formatCurrency(order.total_amount)}
                                </span>
                                )? Hành động này không thể hoàn tác.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 border-t border-zinc-100 bg-zinc-50 px-6 py-3.5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100"
                    >
                        Giữ lại
                    </button>

                    <Form action={`/orders/${order.id}`} method="delete" onSuccess={onClose}>
                        {({ processing }) => (
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-rose-600/20 transition hover:bg-rose-500 active:scale-[0.98] disabled:opacity-60"
                            >
                                {processing ? 'Đang xóa...' : 'Xóa vĩnh viễn'}
                            </button>
                        )}
                    </Form>
                </div>
            </div>
        </div>
    );
}
