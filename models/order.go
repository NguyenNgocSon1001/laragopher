package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/numeric"
)

type OrderStatus string

const (
	OrderStatusPending    OrderStatus = "pending"
	OrderStatusProcessing OrderStatus = "processing"
	OrderStatusShipping   OrderStatus = "shipping"
	OrderStatusCompleted  OrderStatus = "completed"
	OrderStatusCancelled  OrderStatus = "cancelled"
)

type PaymentMethod string

const (
	PaymentMethodCOD          PaymentMethod = "cod"
	PaymentMethodBankTransfer PaymentMethod = "bank_transfer"
	PaymentMethodCard         PaymentMethod = "card"
	PaymentMethodEWallet      PaymentMethod = "ewallet"
)

type PaymentStatus string

const (
	PaymentStatusUnpaid   PaymentStatus = "unpaid"
	PaymentStatusPaid     PaymentStatus = "paid"
	PaymentStatusRefunded PaymentStatus = "refunded"
)

type Order struct {
	ID            int64           `json:"id"`
	UserID        int64           `json:"user_id"`
	OrderNumber   string          `json:"order_number"`
	CustomerName  string          `json:"customer_name"`
	CustomerPhone *string         `json:"customer_phone"`
	CustomerEmail *string         `json:"customer_email"`
	ProductName   string          `json:"product_name"`
	Quantity      int64           `json:"quantity" db:",default"`
	UnitPrice     numeric.Decimal `json:"unit_price"`
	TotalAmount   numeric.Decimal `json:"total_amount"`
	Status        OrderStatus     `json:"status" db:",default"`
	PaymentMethod PaymentMethod   `json:"payment_method" db:",default"`
	PaymentStatus PaymentStatus   `json:"payment_status" db:",default"`
	Notes         *string         `json:"notes"`
	CreatedAt     time.Time       `json:"created_at"`
	UpdatedAt     time.Time       `json:"updated_at"`

	User *User `json:"user,omitzero" model:"belongs_to"`
}

func ViewOrder(order *Order) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == order.UserID)
	}
}

func UpdateOrder(order *Order) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == order.UserID)
	}
}

func DeleteOrder(order *Order) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == order.UserID)
	}
}
