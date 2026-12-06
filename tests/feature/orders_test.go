package feature_test

import (
	"fmt"
	"net/url"
	"strings"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/numeric"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestGuestsCannotAccessOrders(t *testing.T) {
	client := tests.New(t)

	client.Get("/orders").AssertRedirect("/login")
	client.Post("/orders", url.Values{"customer_name": {"Guest"}}).AssertRedirect("/login")
}

func TestDashboardDisplaysScopedSalesMetrics(t *testing.T) {
	client := tests.New(t)
	alice := client.Create(factories.User)
	bob := client.Create(factories.User)

	client.Create(factories.Order.For("user", alice), func(o *models.Order) {
		o.Quantity = 2
		o.UnitPrice = numeric.MustParse("1000000")
		o.TotalAmount = numeric.MustParse("2000000")
		o.Status = models.OrderStatusCompleted
		o.PaymentStatus = models.PaymentStatusPaid
		o.PaymentMethod = models.PaymentMethodBankTransfer
	})
	client.Create(factories.Order.For("user", alice), func(o *models.Order) {
		o.Quantity = 1
		o.UnitPrice = numeric.MustParse("500000")
		o.TotalAmount = numeric.MustParse("500000")
		o.Status = models.OrderStatusCancelled
		o.PaymentStatus = models.PaymentStatusRefunded
		o.PaymentMethod = models.PaymentMethodCOD
	})
	client.Create(factories.Order.For("user", bob), func(o *models.Order) {
		o.TotalAmount = numeric.MustParse("9999000")
		o.Status = models.OrderStatusCompleted
		o.PaymentStatus = models.PaymentStatusPaid
	})

	client.ActingAs(&alice).
		Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.
				Count("recentOrders", 2).
				Count("dailyTrend", 7).
				Equals("stats.totalOrders", 2).
				Equals("stats.completedOrders", 1).
				Equals("stats.cancelledOrders", 1).
				Equals("stats.completionRate", 50).
				Etc()
		})
}

func TestUsersOnlySeeTheirOwnOrdersAndCanFilterAndSearch(t *testing.T) {
	client := tests.New(t)
	alice := client.Create(factories.User)
	bob := client.Create(factories.User)

	client.Create(factories.Order.For("user", alice), func(o *models.Order) {
		o.CustomerName = "Nguyễn Minh Anh"
		o.ProductName = "MacBook Air M3"
		o.Status = models.OrderStatusCompleted
		o.PaymentStatus = models.PaymentStatusPaid
	})
	client.Create(factories.Order.For("user", alice), func(o *models.Order) {
		o.CustomerName = "Trần Quốc Bảo"
		o.ProductName = "Sony WH-1000XM5"
		o.Status = models.OrderStatusPending
		o.PaymentStatus = models.PaymentStatusUnpaid
	})
	client.Create(factories.Order.For("user", bob), func(o *models.Order) {
		o.CustomerName = "Bob Secret Customer"
		o.ProductName = "MacBook Air M3"
		o.Status = models.OrderStatusCompleted
		o.PaymentStatus = models.PaymentStatusPaid
	})

	client.ActingAs(&alice).
		Get("/orders").
		AssertOK().
		AssertInertia("Orders/Index").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Count("orders", 2).Etc()
		})

	client.ActingAs(&alice).
		Get("/orders?status=completed&payment_status=paid").
		AssertOK().
		AssertInertia("Orders/Index").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Count("orders", 1).
				First("orders", func(order *webtest.JSON) {
					order.Equals("customer_name", "Nguyễn Minh Anh").Etc()
				}).Etc()
		})

	client.ActingAs(&alice).
		Get("/orders?q=Sony").
		AssertOK().
		AssertInertia("Orders/Index").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Count("orders", 1).
				First("orders", func(order *webtest.JSON) {
					order.Equals("customer_name", "Trần Quốc Bảo").Etc()
				}).Etc()
		})
}

func TestUsersCanCreateAnOrderWithComputedTotal(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).
		Post("/orders", url.Values{
			"customer_name":  {"Lê Thảo Nguyên"},
			"customer_phone": {"0903776512"},
			"customer_email": {"nguyen@example.com"},
			"product_name":   {"Bàn phím Keychron Q1 Pro"},
			"quantity":       {"3"},
			"unit_price":     {"4200000"},
			"payment_method": {string(models.PaymentMethodBankTransfer)},
			"payment_status": {string(models.PaymentStatusPaid)},
			"status":         {string(models.OrderStatusProcessing)},
			"notes":          {"Giao trong ngày"},
		}).
		AssertRedirect("/orders")

	client.AssertDatabaseHas("orders", db.Values{
		"user_id":        user.ID,
		"customer_name":  "Lê Thảo Nguyên",
		"product_name":   "Bàn phím Keychron Q1 Pro",
		"quantity":       3,
		"total_amount":   "12600000.00",
		"status":         string(models.OrderStatusProcessing),
		"payment_method": string(models.PaymentMethodBankTransfer),
		"payment_status": string(models.PaymentStatusPaid),
	})
}

func TestCreatingAnOrderRequiresValidInput(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).
		From("/orders").
		Post("/orders", url.Values{
			"customer_name": {""},
			"product_name":  {""},
			"quantity":      {"0"},
			"unit_price":    {"-100"},
			"status":        {"invalid_status"},
		}).
		AssertRedirect("/orders").
		AssertInvalid("customer_name", "product_name", "quantity", "unit_price", "status")
}

func TestUsersCanUpdateTheirOwnOrder(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	order := client.Create(factories.Order.For("user", user))

	client.ActingAs(&user).
		Put(fmt.Sprintf("/orders/%d", order.ID), url.Values{
			"customer_name":  {"Phạm Đức Huy"},
			"customer_phone": {"0934118229"},
			"product_name":   {"Chuột Logitech MX Master 3S"},
			"quantity":       {"4"},
			"unit_price":     {"2350000"},
			"status":         {string(models.OrderStatusCompleted)},
			"payment_method": {string(models.PaymentMethodCard)},
			"payment_status": {string(models.PaymentStatusPaid)},
		}).
		AssertRedirect("/orders")

	client.AssertDatabaseHas("orders", db.Values{
		"id":             order.ID,
		"customer_name":  "Phạm Đức Huy",
		"product_name":   "Chuột Logitech MX Master 3S",
		"quantity":       4,
		"total_amount":   "9400000.00",
		"status":         string(models.OrderStatusCompleted),
		"payment_method": string(models.PaymentMethodCard),
		"payment_status": string(models.PaymentStatusPaid),
	})
}

func TestUsersCannotUpdateAnotherUsersOrder(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	other := client.Create(factories.User)
	order := client.Create(factories.Order.For("user", owner), func(o *models.Order) {
		o.CustomerName = "Original Customer"
	})

	client.ActingAs(&other).
		Put(fmt.Sprintf("/orders/%d", order.ID), url.Values{
			"customer_name":  {"Hacked Customer"},
			"product_name":   {"Hacked Product"},
			"quantity":       {"1"},
			"unit_price":     {"1000"},
			"status":         {string(models.OrderStatusCancelled)},
			"payment_method": {string(models.PaymentMethodCOD)},
			"payment_status": {string(models.PaymentStatusUnpaid)},
		}).
		AssertForbidden()

	client.AssertDatabaseHas("orders", db.Values{
		"id":            order.ID,
		"customer_name": "Original Customer",
	})
}

func TestUsersCanDeleteTheirOwnOrder(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	order := client.Create(factories.Order.For("user", user))

	client.ActingAs(&user).
		Delete(fmt.Sprintf("/orders/%d", order.ID)).
		AssertRedirect("/orders")

	client.AssertDatabaseMissing("orders", db.Values{
		"id": order.ID,
	})
}

func TestUsersCannotDeleteAnotherUsersOrder(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	other := client.Create(factories.User)
	order := client.Create(factories.Order.For("user", owner))

	client.ActingAs(&other).
		Delete(fmt.Sprintf("/orders/%d", order.ID)).
		AssertForbidden()

	client.AssertDatabaseHas("orders", db.Values{
		"id": order.ID,
	})
}

func TestUsersCanQuickUpdateOrderStatusAndPaymentStatus(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	other := client.Create(factories.User)
	order := client.Create(factories.Order.For("user", owner), func(o *models.Order) {
		o.Status = models.OrderStatusPending
		o.PaymentStatus = models.PaymentStatusUnpaid
	})

	client.ActingAs(&owner).
		From("/orders").
		Patch(fmt.Sprintf("/orders/%d/status", order.ID), url.Values{
			"status": {string(models.OrderStatusShipping)},
		}).
		AssertRedirect("/orders")

	client.AssertDatabaseHas("orders", db.Values{
		"id":             order.ID,
		"status":         string(models.OrderStatusShipping),
		"payment_status": string(models.PaymentStatusUnpaid),
	})

	client.ActingAs(&owner).
		From("/orders").
		Patch(fmt.Sprintf("/orders/%d/status", order.ID), url.Values{
			"payment_status": {string(models.PaymentStatusPaid)},
		}).
		AssertRedirect("/orders")

	client.AssertDatabaseHas("orders", db.Values{
		"id":             order.ID,
		"status":         string(models.OrderStatusShipping),
		"payment_status": string(models.PaymentStatusPaid),
	})

	client.ActingAs(&other).
		Patch(fmt.Sprintf("/orders/%d/status", order.ID), url.Values{
			"status": {string(models.OrderStatusCancelled)},
		}).
		AssertForbidden()
}

func TestUsersCanExportTheirOrdersAsCSV(t *testing.T) {
	client := tests.New(t)
	alice := client.Create(factories.User)
	bob := client.Create(factories.User)

	client.Create(factories.Order.For("user", alice), func(o *models.Order) {
		o.OrderNumber = "ORD-EXPORT-001"
		o.CustomerName = "Nguyễn Minh Anh"
		o.Status = models.OrderStatusCompleted
	})
	client.Create(factories.Order.For("user", bob), func(o *models.Order) {
		o.OrderNumber = "ORD-BOB-SECRET"
		o.CustomerName = "Bob Secret"
		o.Status = models.OrderStatusCompleted
	})

	res := client.ActingAs(&alice).
		Get("/orders/export?status=completed").
		AssertOK()

	body := res.Body
	if !strings.Contains(body, "ORD-EXPORT-001") || !strings.Contains(body, "Nguyễn Minh Anh") {
		t.Fatalf("expected exported CSV to contain Alice's order, got: %s", body)
	}
	if strings.Contains(body, "ORD-BOB-SECRET") {
		t.Fatalf("expected exported CSV not to contain Bob's order")
	}
}
