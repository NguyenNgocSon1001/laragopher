package seeders

import (
	"context"
	"os"
	"strings"

	laravel "go.laravel.com"
	"go.laravel.com/model"
	"go.laravel.com/numeric"

	"app/database/factories"
	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database},
	{Name: "orders", Run: seedOrders},
}

func database(ctx context.Context) error {
	username := strings.ToLower(strings.TrimSpace(os.Getenv("SEED_USER_USERNAME")))
	email := strings.ToLower(strings.TrimSpace(os.Getenv("SEED_USER_EMAIL")))
	passwordHash := strings.TrimSpace(os.Getenv("SEED_USER_PASSWORD_HASH"))
	if username == "" || email == "" || passwordHash == "" {
		return nil
	}

	exists, err := model.Query[models.User]().
		WhereEq("username", username).
		OrWhereEq("email", email).
		Exists(ctx)
	if err != nil {
		return err
	}
	if exists {
		return nil
	}

	_, err = factories.User.Create(ctx, func(user *models.User) {
		user.Name = username
		user.Username = &username
		user.Email = email
		user.Password = passwordHash
	})

	return err
}

func seedOrders(ctx context.Context) error {
	users, err := model.Query[models.User]().OrderBy("id").Limit(1).Get(ctx)
	if err != nil || len(users) == 0 {
		return err
	}

	user := users[0]

	existing, err := model.Query[models.Order]().WhereEq("user_id", user.ID).Count(ctx)
	if err != nil || existing > 0 {
		return err
	}

	strPtr := func(s string) *string { return &s }

	samples := []models.Order{
		{
			UserID:        user.ID,
			OrderNumber:   "ORD-20261206-1001",
			CustomerName:  "Nguyễn Minh Anh",
			CustomerPhone: strPtr("0912 345 678"),
			CustomerEmail: strPtr("minhanh@example.com"),
			ProductName:   "MacBook Air M3 13-inch 16GB",
			Quantity:      1,
			UnitPrice:     numeric.MustParse("27990000"),
			TotalAmount:   numeric.MustParse("27990000"),
			Status:        models.OrderStatusCompleted,
			PaymentMethod: models.PaymentMethodBankTransfer,
			PaymentStatus: models.PaymentStatusPaid,
			Notes:         strPtr("Giao giờ hành chính, xuất hóa đơn VAT"),
		},
		{
			UserID:        user.ID,
			OrderNumber:   "ORD-20261206-1002",
			CustomerName:  "Trần Quốc Bảo",
			CustomerPhone: strPtr("0988 221 904"),
			CustomerEmail: strPtr("quocbao@example.com"),
			ProductName:   "Tai nghe Sony WH-1000XM5",
			Quantity:      2,
			UnitPrice:     numeric.MustParse("7490000"),
			TotalAmount:   numeric.MustParse("14980000"),
			Status:        models.OrderStatusShipping,
			PaymentMethod: models.PaymentMethodCard,
			PaymentStatus: models.PaymentStatusPaid,
			Notes:         strPtr("Gọi trước 15 phút khi giao hàng"),
		},
		{
			UserID:        user.ID,
			OrderNumber:   "ORD-20261206-1003",
			CustomerName:  "Lê Thảo Nguyên",
			CustomerPhone: strPtr("0903 776 512"),
			CustomerEmail: strPtr("thaonguyen@example.com"),
			ProductName:   "Bàn phím cơ Keychron Q1 Pro",
			Quantity:      1,
			UnitPrice:     numeric.MustParse("4290000"),
			TotalAmount:   numeric.MustParse("4290000"),
			Status:        models.OrderStatusProcessing,
			PaymentMethod: models.PaymentMethodEWallet,
			PaymentStatus: models.PaymentStatusPaid,
			Notes:         strPtr("Switch Brown, màu Carbon Black"),
		},
		{
			UserID:        user.ID,
			OrderNumber:   "ORD-20261206-1004",
			CustomerName:  "Phạm Đức Huy",
			CustomerPhone: strPtr("0934 118 229"),
			CustomerEmail: strPtr("duchuy@example.com"),
			ProductName:   "Chuột Logitech MX Master 3S",
			Quantity:      3,
			UnitPrice:     numeric.MustParse("2350000"),
			TotalAmount:   numeric.MustParse("7050000"),
			Status:        models.OrderStatusPending,
			PaymentMethod: models.PaymentMethodCOD,
			PaymentStatus: models.PaymentStatusUnpaid,
			Notes:         strPtr("Khách đặt cho team thiết kế"),
		},
		{
			UserID:        user.ID,
			OrderNumber:   "ORD-20261206-1005",
			CustomerName:  "Võ Ngọc Hân",
			CustomerPhone: strPtr("0971 554 301"),
			CustomerEmail: strPtr("ngochan@example.com"),
			ProductName:   "Màn hình Dell UltraSharp U2723QE 4K",
			Quantity:      1,
			UnitPrice:     numeric.MustParse("13890000"),
			TotalAmount:   numeric.MustParse("13890000"),
			Status:        models.OrderStatusCompleted,
			PaymentMethod: models.PaymentMethodBankTransfer,
			PaymentStatus: models.PaymentStatusPaid,
			Notes:         nil,
		},
		{
			UserID:        user.ID,
			OrderNumber:   "ORD-20261206-1006",
			CustomerName:  "Hoàng Gia Khiêm",
			CustomerPhone: strPtr("0909 643 881"),
			CustomerEmail: strPtr("giakhiem@example.com"),
			ProductName:   "iPad Air M2 11-inch Wi-Fi 256GB",
			Quantity:      1,
			UnitPrice:     numeric.MustParse("18990000"),
			TotalAmount:   numeric.MustParse("18990000"),
			Status:        models.OrderStatusCancelled,
			PaymentMethod: models.PaymentMethodCOD,
			PaymentStatus: models.PaymentStatusRefunded,
			Notes:         strPtr("Khách đổi sang bản 13-inch"),
		},
	}

	for i := range samples {
		if err := model.Create(ctx, &samples[i]); err != nil {
			return err
		}
	}

	return nil
}
