package tasks

import (
	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type TaskFilters struct {
	Status models.TaskStatus `json:"status"`
}

func (f *TaskFilters) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Status, rule.In(
			models.TaskStatusTodo,
			models.TaskStatusInProgress,
			models.TaskStatusDone,
		)),
	)
}

type StoreTask struct {
	Title       string            `json:"title"`
	Description *string           `json:"description"`
	Status      models.TaskStatus `json:"status"`
}

func (f *StoreTask) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(255)),
		rule.Field(&f.Description, rule.Max(2000)),
		rule.Field(&f.Status, rule.In(
			models.TaskStatusTodo,
			models.TaskStatusInProgress,
			models.TaskStatusDone,
		)),
	)
}

type UpdateTask struct {
	Title       string            `json:"title"`
	Description *string           `json:"description"`
	Status      models.TaskStatus `json:"status"`
}

func (f *UpdateTask) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(255)),
		rule.Field(&f.Description, rule.Max(2000)),
		rule.Field(&f.Status, rule.Required, rule.In(
			models.TaskStatusTodo,
			models.TaskStatusInProgress,
			models.TaskStatusDone,
		)),
	)
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	filters, err := r.Query[TaskFilters]()
	if err != nil {
		return web.Fail(err)
	}

	query := model.Query[models.Task]().WhereEq("user_id", user.ID)
	if filters.Status != "" {
		query = query.WhereEq("status", filters.Status)
	}

	tasks, err := query.Latest("created_at").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Tasks/Index", inertia.Props{
		"tasks":  tasks,
		"status": filters.Status,
	})
}

func Store(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	form, err := r.Validate[StoreTask]()
	if err != nil {
		return web.Fail(err)
	}

	status := form.Status
	if status == "" {
		status = models.TaskStatusTodo
	}

	task := models.Task{
		UserID:      user.ID,
		Title:       form.Title,
		Description: form.Description,
		Status:      status,
	}

	if err := model.Create(r, &task); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Task created.")

	return web.RedirectRoute("tasks.index")
}

func Update(r *web.Request) *web.Response {
	task, err := model.FromRoute[models.Task](r, "task")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.UpdateTask(&task)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[UpdateTask]()
	if err != nil {
		return web.Fail(err)
	}

	task.Title = form.Title
	task.Description = form.Description
	task.Status = form.Status

	if err := model.Save(r, &task); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Task updated.")

	return web.RedirectRoute("tasks.index")
}

func Destroy(r *web.Request) *web.Response {
	task, err := model.FromRoute[models.Task](r, "task")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.DeleteTask(&task)); err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &task); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Task deleted.")

	return web.RedirectRoute("tasks.index")
}
