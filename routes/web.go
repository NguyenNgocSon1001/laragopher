package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/dashboard"
	"app/handlers/sessions"
	"app/handlers/tasks"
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
		route.Get("/tasks", tasks.Index).Name("tasks.index")
		route.Post("/tasks", tasks.Store).Name("tasks.store")
		route.Put("/tasks/{task}", tasks.Update).Name("tasks.update")
		route.Delete("/tasks/{task}", tasks.Destroy).Name("tasks.destroy")
		route.Post("/logout", sessions.Destroy).Name("logout")
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
