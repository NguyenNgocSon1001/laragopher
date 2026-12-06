package factories

import (
	"fmt"
	"sync/atomic"

	"go.laravel.com/factory"
	"go.laravel.com/numeric"

	"app/models"
)

var orderSeq atomic.Int64

var Order = factory.New(func(fake *factory.Faker) models.Order {
	seq := orderSeq.Add(1)
	phone := "0901234567"
	email := fake.Email()
	notes := fake.Sentence()
	unitPrice := numeric.MustParse("250000.00")
	qty := int64(2)

	return models.Order{
		OrderNumber:   fmt.Sprintf("ORD-2026-%05d", seq),
		CustomerName:  fake.Name(),
		CustomerPhone: &phone,
		CustomerEmail: &email,
		ProductName:   fake.Sentence(),
		Quantity:      qty,
		UnitPrice:     unitPrice,
		TotalAmount:   unitPrice.Mul(numeric.FromInt(qty)),
		Status:        models.OrderStatusPending,
		PaymentMethod: models.PaymentMethodCOD,
		PaymentStatus: models.PaymentStatusUnpaid,
		Notes:         &notes,
	}
}).For("user", User)
