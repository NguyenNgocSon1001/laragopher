package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createOrdersTable(ctx context.Context) error {
	if err := schema.DropIfExists(ctx, "tasks"); err != nil {
		return err
	}

	return schema.Create(ctx, "orders", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.String("order_number").Unique()
		table.String("customer_name")
		table.String("customer_phone").Nullable()
		table.String("customer_email").Nullable()
		table.String("product_name")
		table.Integer("quantity").Default(1)
		table.Decimal("unit_price", 14, 2)
		table.Decimal("total_amount", 14, 2)
		table.String("status").Default("pending")
		table.String("payment_method").Default("cod")
		table.String("payment_status").Default("unpaid")
		table.Text("notes").Nullable()
		table.Timestamps()

		table.Index("user_id", "status")
		table.Index("user_id", "payment_status")
		table.Index("user_id", "created_at")
	})
}
