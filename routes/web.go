package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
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
		route.Post("/login", sessions.Store)
	})

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Get("/dashboard", dashboard.Show).Name("dashboard")
		route.Get("/orders", orders.Index).Name("orders.index")
		route.Get("/orders/export", orderexports.Index).Name("orders.export")
		route.Post("/orders", orders.Store).Name("orders.store")
		route.Put("/orders/{order}", orders.Update).Name("orders.update")
		route.Patch("/orders/{order}/status", orderstatuses.Update).Name("orders.status.update")
		route.Delete("/orders/{order}", orders.Destroy).Name("orders.destroy")
		route.Post("/logout", sessions.Destroy).Name("logout")
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
