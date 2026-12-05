package dashboard

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	taskCount, err := model.Query[models.Task]().WhereEq("user_id", user.ID).Count(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Dashboard", inertia.Props{
		"user":      user,
		"taskCount": taskCount,
	})
}
