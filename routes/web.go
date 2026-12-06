package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/middleware"
	"go.laravel.com/rate"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/dashboard"
	"app/handlers/orderexports"
	"app/handlers/orders"
	"app/handlers/orderstatuses"
	"app/handlers/sessions"
	"app/models"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", func(r *web.Request) *web.Response {
		if models.CurrentUser(r) != nil {
			return web.RedirectRoute("dashboard")
		}

		return web.RedirectRoute("login")
	})

	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/login", sessions.Create).Name("login")
		route.Post("/login", sessions.Store).
			Middleware(middleware.ThrottlePerMinute(20).WithBucket("login-ip"))
	})

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Get("/dashboard", dashboard.Show).Name("dashboard")
		route.Get("/orders", orders.Index).Name("orders.index")
		route.Get("/orders/export", orderexports.Index).
			Name("orders.export").
			Middleware(middleware.ThrottlePerMinute(10).WithLimits(rate.PerDay(100)).WithBucket("orders-export"))

		ordersWrite := middleware.ThrottlePerMinute(30).WithBucket("orders-write")
		route.Post("/orders", orders.Store).Name("orders.store").Middleware(ordersWrite)
		route.Put("/orders/{order}", orders.Update).Name("orders.update").Middleware(ordersWrite)
		route.Patch("/orders/{order}/status", orderstatuses.Update).Name("orders.status.update").Middleware(ordersWrite)
		route.Delete("/orders/{order}", orders.Destroy).Name("orders.destroy").Middleware(ordersWrite)

		route.Post("/logout", sessions.Destroy).Name("logout")
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
