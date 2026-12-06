package orderexports

import (
	"bytes"
	"encoding/csv"
	"fmt"
	"strconv"
	"strings"

	"go.laravel.com/date"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type ExportFilters struct {
	Status        models.OrderStatus   `json:"status"`
	PaymentStatus models.PaymentStatus `json:"payment_status"`
	Q             string               `json:"q"`
}

func (f *ExportFilters) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Status, rule.In(
			models.OrderStatusPending,
			models.OrderStatusProcessing,
			models.OrderStatusShipping,
			models.OrderStatusCompleted,
			models.OrderStatusCancelled,
		)),
		rule.Field(&f.PaymentStatus, rule.In(
			models.PaymentStatusUnpaid,
			models.PaymentStatusPaid,
			models.PaymentStatusRefunded,
		)),
		rule.Field(&f.Q, rule.Max(100)),
	)
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	filters, err := r.Query[ExportFilters]()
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

	var buf bytes.Buffer
	// Write UTF-8 BOM so Microsoft Excel renders Vietnamese diacritics cleanly...
	buf.Write([]byte{0xEF, 0xBB, 0xBF})

	writer := csv.NewWriter(&buf)
	_ = writer.Write([]string{
		"Mã đơn",
		"Khách hàng",
		"Số điện thoại",
		"Email",
		"Sản phẩm",
		"Số lượng",
		"Đơn giá",
		"Thành tiền",
		"Trạng thái",
		"Phương thức thanh toán",
		"Trạng thái thanh toán",
		"Ghi chú",
		"Ngày tạo",
	})

	for _, o := range orders {
		phone := ""
		if o.CustomerPhone != nil {
			phone = *o.CustomerPhone
		}
		email := ""
		if o.CustomerEmail != nil {
			email = *o.CustomerEmail
		}
		notes := ""
		if o.Notes != nil {
			notes = *o.Notes
		}

		_ = writer.Write([]string{
			o.OrderNumber,
			o.CustomerName,
			phone,
			email,
			o.ProductName,
			strconv.FormatInt(o.Quantity, 10),
			o.UnitPrice.String(),
			o.TotalAmount.String(),
			string(o.Status),
			string(o.PaymentMethod),
			string(o.PaymentStatus),
			notes,
			o.CreatedAt.Format("2006-01-02 15:04:05"),
		})
	}
	writer.Flush()

	if err := writer.Error(); err != nil {
		return web.Fail(err)
	}

	filename := fmt.Sprintf("laragopher-don-hang-%s.csv", date.Now(r).Format("20060102"))

	return web.Attachment(filename, &buf)
}
