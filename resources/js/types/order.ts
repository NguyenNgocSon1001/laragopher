export type OrderStatus = 'pending' | 'processing' | 'shipping' | 'completed' | 'cancelled';

export type PaymentMethod = 'cod' | 'bank_transfer' | 'card' | 'ewallet';

export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export interface User {
    id: number;
    name: string;
    email: string;
    username?: string | null;
}

export interface Order {
    id: number;
    user_id: number;
    order_number: string;
    customer_name: string;
    customer_phone: string | null;
    customer_email: string | null;
    product_name: string;
    quantity: number;
    unit_price: string;
    total_amount: string;
    status: OrderStatus;
    payment_method: PaymentMethod;
    payment_status: PaymentStatus;
    notes: string | null;
    created_at: string;
    updated_at: string;
}

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; badge: string; dot: string; bar: string }> = {
    pending: {
        label: 'Chờ xử lý',
        badge: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
        dot: 'bg-amber-500',
        bar: 'bg-amber-500',
    },
    processing: {
        label: 'Đang xử lý',
        badge: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
        dot: 'bg-blue-500',
        bar: 'bg-blue-500',
    },
    shipping: {
        label: 'Đang giao',
        badge: 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-600/20',
        dot: 'bg-violet-500',
        bar: 'bg-violet-500',
    },
    completed: {
        label: 'Hoàn thành',
        badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
        dot: 'bg-emerald-500',
        bar: 'bg-emerald-500',
    },
    cancelled: {
        label: 'Đã hủy',
        badge: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
        dot: 'bg-rose-500',
        bar: 'bg-rose-500',
    },
};

export const PAYMENT_METHOD_META: Record<PaymentMethod, { label: string; shortLabel: string; accent: string }> = {
    bank_transfer: {
        label: 'Chuyển khoản ngân hàng',
        shortLabel: 'Chuyển khoản',
        accent: 'bg-[#F53003]',
    },
    cod: {
        label: 'Thanh toán khi nhận hàng (COD)',
        shortLabel: 'COD',
        accent: 'bg-amber-500',
    },
    card: {
        label: 'Thẻ tín dụng / Ghi nợ',
        shortLabel: 'Thẻ',
        accent: 'bg-emerald-500',
    },
    ewallet: {
        label: 'Ví điện tử',
        shortLabel: 'Ví điện tử',
        accent: 'bg-violet-500',
    },
};

export const PAYMENT_STATUS_META: Record<PaymentStatus, { label: string; badge: string }> = {
    unpaid: {
        label: 'Chưa thanh toán',
        badge: 'bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-500/20',
    },
    paid: {
        label: 'Đã thanh toán',
        badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    },
    refunded: {
        label: 'Đã hoàn tiền',
        badge: 'bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-600/20',
    },
};

const vndFormatter = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
});

export function formatCurrency(value: string | number): string {
    const numeric = typeof value === 'string' ? Number(value) : value;
    if (!Number.isFinite(numeric)) {
        return '0 ₫';
    }
    return vndFormatter.format(numeric);
}

export function formatDate(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }
    return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}
