package orderstatuses

import (
	"fmt"

	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type UpdateStatus struct {
	Status        validation.Sometimes[models.OrderStatus]   `json:"status"`
	PaymentStatus validation.Sometimes[models.PaymentStatus] `json:"payment_status"`
}

func (f *UpdateStatus) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Status, rule.Required, rule.In(
			models.OrderStatusPending,
			models.OrderStatusProcessing,
			models.OrderStatusShipping,
			models.OrderStatusCompleted,
			models.OrderStatusCancelled,
		).Message("Trạng thái đơn hàng không hợp lệ.")),
		rule.Field(&f.PaymentStatus, rule.Required, rule.In(
			models.PaymentStatusUnpaid,
			models.PaymentStatusPaid,
			models.PaymentStatusRefunded,
		).Message("Trạng thái thanh toán không hợp lệ.")),
	)
}

func Update(r *web.Request) *web.Response {
	order, err := model.FromRoute[models.Order](r, "order")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.UpdateOrder(&order)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[UpdateStatus]()
	if err != nil {
		return web.Fail(err)
	}

	if form.Status.Present {
		order.Status = form.Status.Value
	}
	if form.PaymentStatus.Present {
		order.PaymentStatus = form.PaymentStatus.Value
	}

	if err := model.Save(r, &order); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", fmt.Sprintf("Đã cập nhật trạng thái đơn %s.", order.OrderNumber))

	return web.Back()
}
