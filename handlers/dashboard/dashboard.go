package dashboard

import (
	"time"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/numeric"
	"go.laravel.com/web"

	"app/models"
)

type StatusBreakdown struct {
	Status  models.OrderStatus `json:"status"`
	Count   int                `json:"count"`
	Revenue numeric.Decimal    `json:"revenue"`
}

type PaymentBreakdown struct {
	Method  models.PaymentMethod `json:"method"`
	Count   int                  `json:"count"`
	Revenue numeric.Decimal      `json:"revenue"`
}

type DailyTrendPoint struct {
	Date    string          `json:"date"`
	Label   string          `json:"label"`
	Orders  int             `json:"orders"`
	Revenue numeric.Decimal `json:"revenue"`
}

type statusAggregate struct {
	Status  models.OrderStatus
	Count   int
	Revenue numeric.Decimal
}

type paymentAggregate struct {
	PaymentMethod models.PaymentMethod
	Count         int
	Revenue       numeric.Decimal
}

func Show(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	base := db.Table("orders").WhereEq("user_id", user.ID)

	totalOrders, err := base.Count(r)
	if err != nil {
		return web.Fail(err)
	}

	totalRevenue, err := base.Where("status", "!=", models.OrderStatusCancelled).Sum[numeric.Decimal](r, "total_amount")
	if err != nil {
		return web.Fail(err)
	}

	paidRevenue, err := base.WhereEq("payment_status", models.PaymentStatusPaid).Sum[numeric.Decimal](r, "total_amount")
	if err != nil {
		return web.Fail(err)
	}

	nonCancelledCount, err := base.Where("status", "!=", models.OrderStatusCancelled).Count(r)
	if err != nil {
		return web.Fail(err)
	}

	avgOrderValue := numeric.FromInt(0)
	if nonCancelledCount > 0 {
		avgOrderValue = totalRevenue.Div(numeric.FromInt(int64(nonCancelledCount)), 2)
	}

	statusRows, err := base.
		Select("status").
		SelectRaw("count(*) as count").
		SelectRaw("coalesce(sum(total_amount), 0) as revenue").
		GroupBy("status").
		Get[statusAggregate](r)
	if err != nil {
		return web.Fail(err)
	}

	statusMap := make(map[models.OrderStatus]statusAggregate, len(statusRows))
	for _, row := range statusRows {
		statusMap[row.Status] = row
	}

	orderedStatuses := []models.OrderStatus{
		models.OrderStatusPending,
		models.OrderStatusProcessing,
		models.OrderStatusShipping,
		models.OrderStatusCompleted,
		models.OrderStatusCancelled,
	}

	statusBreakdown := make([]StatusBreakdown, 0, len(orderedStatuses))
	for _, st := range orderedStatuses {
		agg := statusMap[st]
		statusBreakdown = append(statusBreakdown, StatusBreakdown{
			Status:  st,
			Count:   agg.Count,
			Revenue: agg.Revenue,
		})
	}

	activeOrders := statusMap[models.OrderStatusPending].Count +
		statusMap[models.OrderStatusProcessing].Count +
		statusMap[models.OrderStatusShipping].Count
	completedOrders := statusMap[models.OrderStatusCompleted].Count
	cancelledOrders := statusMap[models.OrderStatusCancelled].Count

	completionRate := 0
	if totalOrders > 0 {
		completionRate = (completedOrders * 100) / totalOrders
	}

	paymentRows, err := base.
		Where("status", "!=", models.OrderStatusCancelled).
		Select("payment_method").
		SelectRaw("count(*) as count").
		SelectRaw("coalesce(sum(total_amount), 0) as revenue").
		GroupBy("payment_method").
		Get[paymentAggregate](r)
	if err != nil {
		return web.Fail(err)
	}

	paymentMap := make(map[models.PaymentMethod]paymentAggregate, len(paymentRows))
	for _, row := range paymentRows {
		paymentMap[row.PaymentMethod] = row
	}

	orderedMethods := []models.PaymentMethod{
		models.PaymentMethodBankTransfer,
		models.PaymentMethodCOD,
		models.PaymentMethodCard,
		models.PaymentMethodEWallet,
	}

	paymentBreakdown := make([]PaymentBreakdown, 0, len(orderedMethods))
	for _, method := range orderedMethods {
		agg := paymentMap[method]
		paymentBreakdown = append(paymentBreakdown, PaymentBreakdown{
			Method:  method,
			Count:   agg.Count,
			Revenue: agg.Revenue,
		})
	}

	now := date.Now(r).UTC()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)
	windowStart := today.AddDate(0, 0, -6)

	windowOrders, err := model.Query[models.Order]().
		WhereEq("user_id", user.ID).
		WhereGe("created_at", windowStart).
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	dailyMap := make(map[string]*DailyTrendPoint, 7)
	dailyTrend := make([]DailyTrendPoint, 7)
	for i := range 7 {
		day := windowStart.AddDate(0, 0, i)
		key := day.Format("2006-01-02")
		dailyTrend[i] = DailyTrendPoint{
			Date:    key,
			Label:   day.Format("02/01"),
			Orders:  0,
			Revenue: numeric.FromInt(0),
		}
		dailyMap[key] = &dailyTrend[i]
	}

	for _, o := range windowOrders {
		key := o.CreatedAt.UTC().Format("2006-01-02")
		if bucket, ok := dailyMap[key]; ok {
			bucket.Orders++
			if o.Status != models.OrderStatusCancelled {
				bucket.Revenue = bucket.Revenue.Add(o.TotalAmount)
			}
		}
	}

	recentOrders, err := model.Query[models.Order]().
		WhereEq("user_id", user.ID).
		Latest("created_at").
		OrderByDesc("id").
		Limit(6).
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Dashboard", inertia.Props{
		"user": user,
		"stats": map[string]any{
			"totalRevenue":    totalRevenue,
			"paidRevenue":     paidRevenue,
			"avgOrderValue":   avgOrderValue,
			"totalOrders":     totalOrders,
			"activeOrders":    activeOrders,
			"completedOrders": completedOrders,
			"cancelledOrders": cancelledOrders,
			"completionRate":  completionRate,
		},
		"statusBreakdown":  statusBreakdown,
		"paymentBreakdown": paymentBreakdown,
		"dailyTrend":       dailyTrend,
		"recentOrders":     recentOrders,
	})
}
