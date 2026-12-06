package orders

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"strings"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/numeric"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type OrderFilters struct {
	Status        models.OrderStatus   `json:"status"`
	PaymentStatus models.PaymentStatus `json:"payment_status"`
	Q             string               `json:"q"`
}

func (f *OrderFilters) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Status, rule.In(
			models.OrderStatusPending,
			models.OrderStatusProcessing,
			models.OrderStatusShipping,
			models.OrderStatusCompleted,
			models.OrderStatusCancelled,
		).Message("Trạng thái đơn hàng không hợp lệ.")),
		rule.Field(&f.PaymentStatus, rule.In(
			models.PaymentStatusUnpaid,
			models.PaymentStatusPaid,
			models.PaymentStatusRefunded,
		).Message("Trạng thái thanh toán không hợp lệ.")),
		rule.Field(&f.Q, rule.Max(100).Message("Từ khóa tìm kiếm tối đa 100 ký tự.")),
	)
}

type StoreOrder struct {
	CustomerName  string               `json:"customer_name"`
	CustomerPhone *string              `json:"customer_phone"`
	CustomerEmail *string              `json:"customer_email"`
	ProductName   string               `json:"product_name"`
	Quantity      int64                `json:"quantity"`
	UnitPrice     numeric.Decimal      `json:"unit_price"`
	Status        models.OrderStatus   `json:"status"`
	PaymentMethod models.PaymentMethod `json:"payment_method"`
	PaymentStatus models.PaymentStatus `json:"payment_status"`
	Notes         *string              `json:"notes"`
}

func (f *StoreOrder) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.CustomerName,
			rule.Required.Message("Vui lòng nhập tên khách hàng."),
			rule.Max(255).Message("Tên khách hàng tối đa 255 ký tự."),
		),
		rule.Field(&f.CustomerPhone,
			rule.Max(50).Message("Số điện thoại tối đa 50 ký tự."),
		),
		rule.Field(&f.CustomerEmail,
			rule.Email.Message("Địa chỉ email không đúng định dạng."),
			rule.Max(255).Message("Email tối đa 255 ký tự."),
		),
		rule.Field(&f.ProductName,
			rule.Required.Message("Vui lòng nhập tên sản phẩm."),
			rule.Max(255).Message("Tên sản phẩm tối đa 255 ký tự."),
		),
		rule.Field(&f.Quantity,
			rule.Required.Message("Vui lòng nhập số lượng."),
			rule.Min(1).Message("Số lượng phải từ 1 trở lên."),
			rule.Max(100000).Message("Số lượng tối đa là 100.000."),
		),
		rule.Field(&f.UnitPrice,
			rule.Required.Message("Vui lòng nhập đơn giá."),
			rule.Min(0).Message("Đơn giá không được âm."),
		),
		rule.Field(&f.Status, rule.In(
			models.OrderStatusPending,
			models.OrderStatusProcessing,
			models.OrderStatusShipping,
			models.OrderStatusCompleted,
			models.OrderStatusCancelled,
		).Message("Trạng thái đơn hàng không hợp lệ.")),
		rule.Field(&f.PaymentMethod, rule.In(
			models.PaymentMethodCOD,
			models.PaymentMethodBankTransfer,
			models.PaymentMethodCard,
			models.PaymentMethodEWallet,
		).Message("Phương thức thanh toán không hợp lệ.")),
		rule.Field(&f.PaymentStatus, rule.In(
			models.PaymentStatusUnpaid,
			models.PaymentStatusPaid,
			models.PaymentStatusRefunded,
		).Message("Trạng thái thanh toán không hợp lệ.")),
		rule.Field(&f.Notes, rule.Max(2000).Message("Ghi chú tối đa 2.000 ký tự.")),
	)
}

type UpdateOrder struct {
	CustomerName  string               `json:"customer_name"`
	CustomerPhone *string              `json:"customer_phone"`
	CustomerEmail *string              `json:"customer_email"`
	ProductName   string               `json:"product_name"`
	Quantity      int64                `json:"quantity"`
	UnitPrice     numeric.Decimal      `json:"unit_price"`
	Status        models.OrderStatus   `json:"status"`
	PaymentMethod models.PaymentMethod `json:"payment_method"`
	PaymentStatus models.PaymentStatus `json:"payment_status"`
	Notes         *string              `json:"notes"`
}

func (f *UpdateOrder) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.CustomerName,
			rule.Required.Message("Vui lòng nhập tên khách hàng."),
			rule.Max(255).Message("Tên khách hàng tối đa 255 ký tự."),
		),
		rule.Field(&f.CustomerPhone,
			rule.Max(50).Message("Số điện thoại tối đa 50 ký tự."),
		),
		rule.Field(&f.CustomerEmail,
			rule.Email.Message("Địa chỉ email không đúng định dạng."),
			rule.Max(255).Message("Email tối đa 255 ký tự."),
		),
		rule.Field(&f.ProductName,
			rule.Required.Message("Vui lòng nhập tên sản phẩm."),
			rule.Max(255).Message("Tên sản phẩm tối đa 255 ký tự."),
		),
		rule.Field(&f.Quantity,
			rule.Required.Message("Vui lòng nhập số lượng."),
			rule.Min(1).Message("Số lượng phải từ 1 trở lên."),
			rule.Max(100000).Message("Số lượng tối đa là 100.000."),
		),
		rule.Field(&f.UnitPrice,
			rule.Required.Message("Vui lòng nhập đơn giá."),
			rule.Min(0).Message("Đơn giá không được âm."),
		),
		rule.Field(&f.Status,
			rule.Required.Message("Vui lòng chọn trạng thái đơn hàng."),
			rule.In(
				models.OrderStatusPending,
				models.OrderStatusProcessing,
				models.OrderStatusShipping,
				models.OrderStatusCompleted,
				models.OrderStatusCancelled,
			).Message("Trạng thái đơn hàng không hợp lệ."),
		),
		rule.Field(&f.PaymentMethod,
			rule.Required.Message("Vui lòng chọn phương thức thanh toán."),
			rule.In(
				models.PaymentMethodCOD,
				models.PaymentMethodBankTransfer,
				models.PaymentMethodCard,
				models.PaymentMethodEWallet,
			).Message("Phương thức thanh toán không hợp lệ."),
		),
		rule.Field(&f.PaymentStatus,
			rule.Required.Message("Vui lòng chọn trạng thái thanh toán."),
			rule.In(
				models.PaymentStatusUnpaid,
				models.PaymentStatusPaid,
				models.PaymentStatusRefunded,
			).Message("Trạng thái thanh toán không hợp lệ."),
		),
		rule.Field(&f.Notes, rule.Max(2000).Message("Ghi chú tối đa 2.000 ký tự.")),
	)
}

type statusCountRow struct {
	Status models.OrderStatus `json:"status"`
	Total  int                `json:"total"`
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	filters, err := r.Query[OrderFilters]()
	if err != nil {
		return web.Fail(err)
	}

	query := model.Query[models.Order]().WhereEq("user_id", user.ID)
	if filters.Status != "" {
		query = query.WhereEq("status", filters.Status)
	}
	if filters.PaymentStatus != "" {
		query = query.WhereEq("payment_status", filters.PaymentStatus)
	}
	if q := strings.TrimSpace(filters.Q); q != "" {
		pattern := "%" + q + "%"
		query = query.WhereGroup(func(g *model.Builder[models.Order]) *model.Builder[models.Order] {
			return g.WhereLike("order_number", pattern, false).
				OrWhereLike("customer_name", pattern, false).
				OrWhereLike("product_name", pattern, false).
				OrWhereLike("customer_phone", pattern, false)
		})
	}

	orders, err := query.Latest("created_at").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	filteredTotal := numeric.FromInt(0)
	for _, order := range orders {
		filteredTotal = filteredTotal.Add(order.TotalAmount)
	}

	rows, err := db.Table("orders").
		Select("status").
		SelectRaw("count(*) as total").
		WhereEq("user_id", user.ID).
		GroupBy("status").
		Get[statusCountRow](r)
	if err != nil {
		return web.Fail(err)
	}

	counts := map[string]int{
		"all":                                0,
		string(models.OrderStatusPending):    0,
		string(models.OrderStatusProcessing): 0,
		string(models.OrderStatusShipping):   0,
		string(models.OrderStatusCompleted):  0,
		string(models.OrderStatusCancelled):  0,
	}
	for _, row := range rows {
		counts[string(row.Status)] = row.Total
		counts["all"] += row.Total
	}

	return inertia.Render("Orders/Index", inertia.Props{
		"orders":        orders,
		"filteredTotal": filteredTotal,
		"counts":        counts,
		"filters": map[string]string{
			"status":         string(filters.Status),
			"payment_status": string(filters.PaymentStatus),
			"q":              strings.TrimSpace(filters.Q),
		},
	})
}

func Store(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	form, err := r.Validate[StoreOrder]()
	if err != nil {
		return web.Fail(err)
	}

	status := form.Status
	if status == "" {
		status = models.OrderStatusPending
	}

	paymentMethod := form.PaymentMethod
	if paymentMethod == "" {
		paymentMethod = models.PaymentMethodCOD
	}

	paymentStatus := form.PaymentStatus
	if paymentStatus == "" {
		paymentStatus = models.PaymentStatusUnpaid
	}

	orderNumber, err := generateOrderNumber(r)
	if err != nil {
		return web.Fail(err)
	}

	totalAmount := form.UnitPrice.Mul(numeric.FromInt(form.Quantity)).Round(2)

	order := models.Order{
		UserID:        user.ID,
		OrderNumber:   orderNumber,
		CustomerName:  form.CustomerName,
		CustomerPhone: form.CustomerPhone,
		CustomerEmail: form.CustomerEmail,
		ProductName:   form.ProductName,
		Quantity:      form.Quantity,
		UnitPrice:     form.UnitPrice.Round(2),
		TotalAmount:   totalAmount,
		Status:        status,
		PaymentMethod: paymentMethod,
		PaymentStatus: paymentStatus,
		Notes:         form.Notes,
	}

	if err := model.Create(r, &order); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", fmt.Sprintf("Đã tạo đơn hàng %s thành công.", order.OrderNumber))

	return web.RedirectRoute("orders.index")
}

func Update(r *web.Request) *web.Response {
	order, err := model.FromRoute[models.Order](r, "order")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.UpdateOrder(&order)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[UpdateOrder]()
	if err != nil {
		return web.Fail(err)
	}

	order.CustomerName = form.CustomerName
	order.CustomerPhone = form.CustomerPhone
	order.CustomerEmail = form.CustomerEmail
	order.ProductName = form.ProductName
	order.Quantity = form.Quantity
	order.UnitPrice = form.UnitPrice.Round(2)
	order.TotalAmount = form.UnitPrice.Mul(numeric.FromInt(form.Quantity)).Round(2)
	order.Status = form.Status
	order.PaymentMethod = form.PaymentMethod
	order.PaymentStatus = form.PaymentStatus
	order.Notes = form.Notes

	if err := model.Save(r, &order); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", fmt.Sprintf("Đã cập nhật đơn hàng %s.", order.OrderNumber))

	return web.RedirectRoute("orders.index")
}

func Destroy(r *web.Request) *web.Response {
	order, err := model.FromRoute[models.Order](r, "order")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.DeleteOrder(&order)); err != nil {
		return web.Fail(err)
	}

	orderNumber := order.OrderNumber
	if err := model.Delete(r, &order); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", fmt.Sprintf("Đã xóa đơn hàng %s.", orderNumber))

	return web.RedirectRoute("orders.index")
}

func generateOrderNumber(r *web.Request) (string, error) {
	var raw [3]byte
	if _, err := rand.Read(raw[:]); err != nil {
		return "", fmt.Errorf("generating order number: %w", err)
	}

	stamp := date.Now(r).Format("20060102")
	suffix := strings.ToUpper(hex.EncodeToString(raw[:]))

	return fmt.Sprintf("ORD-%s-%s", stamp, suffix), nil
}
