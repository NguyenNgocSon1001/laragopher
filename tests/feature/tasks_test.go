package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestGuestsCannotAccessTasks(t *testing.T) {
	client := tests.New(t)

	client.Get("/tasks").AssertRedirect("/login")
	client.Post("/tasks", url.Values{"title": {"Unauthorized"}}).AssertRedirect("/login")
}

func TestUsersOnlySeeTheirOwnTasksAndCanFilterByStatus(t *testing.T) {
	client := tests.New(t)
	alice := client.Create(factories.User)
	bob := client.Create(factories.User)

	client.Create(factories.Task.For("user", alice), func(task *models.Task) {
		task.Title = "Alice todo"
		task.Status = models.TaskStatusTodo
	})
	client.Create(factories.Task.For("user", alice), func(task *models.Task) {
		task.Title = "Alice done"
		task.Status = models.TaskStatusDone
	})
	client.Create(factories.Task.For("user", bob), func(task *models.Task) {
		task.Title = "Bob secret"
		task.Status = models.TaskStatusDone
	})

	client.ActingAs(&alice).
		Get("/tasks").
		AssertOK().
		AssertInertia("Tasks/Index").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Count("tasks", 2).Etc()
		})

	client.ActingAs(&alice).
		Get("/tasks?status=done").
		AssertOK().
		AssertInertia("Tasks/Index").
		AssertProp("status", "done").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Count("tasks", 1).
				First("tasks", func(task *webtest.JSON) {
					task.Equals("title", "Alice done").Etc()
				}).Etc()
		})
}

func TestUsersCanCreateATask(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).
		Post("/tasks", url.Values{
			"title":       {"Ship CRUD feature"},
			"description": {"Add migration, handlers, UI, and tests."},
		}).
		AssertRedirect("/tasks")

	client.AssertDatabaseHas("tasks", db.Values{
		"user_id":     user.ID,
		"title":       "Ship CRUD feature",
		"description": "Add migration, handlers, UI, and tests.",
		"status":      string(models.TaskStatusTodo),
	})
}

func TestCreatingATaskRequiresValidInput(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).
		From("/tasks").
		Post("/tasks", url.Values{
			"title":  {""},
			"status": {"archived"},
		}).
		AssertRedirect("/tasks").
		AssertInvalid("title", "status")
}

func TestUsersCanUpdateTheirOwnTask(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	task := client.Create(factories.Task.For("user", user))

	client.ActingAs(&user).
		Put(fmt.Sprintf("/tasks/%d", task.ID), url.Values{
			"title":       {"Updated title"},
			"description": {"Updated description"},
			"status":      {string(models.TaskStatusDone)},
		}).
		AssertRedirect("/tasks")

	client.AssertDatabaseHas("tasks", db.Values{
		"id":          task.ID,
		"title":       "Updated title",
		"description": "Updated description",
		"status":      string(models.TaskStatusDone),
	})
}

func TestUsersCannotUpdateAnotherUsersTask(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	other := client.Create(factories.User)
	task := client.Create(factories.Task.For("user", owner), func(task *models.Task) {
		task.Title = "Original title"
	})

	client.ActingAs(&other).
		Put(fmt.Sprintf("/tasks/%d", task.ID), url.Values{
			"title":  {"Hacked"},
			"status": {string(models.TaskStatusDone)},
		}).
		AssertForbidden()

	client.AssertDatabaseHas("tasks", db.Values{
		"id":    task.ID,
		"title": "Original title",
	})
}

func TestUsersCanDeleteTheirOwnTask(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	task := client.Create(factories.Task.For("user", user))

	client.ActingAs(&user).
		Delete(fmt.Sprintf("/tasks/%d", task.ID)).
		AssertRedirect("/tasks")

	client.AssertDatabaseMissing("tasks", db.Values{
		"id": task.ID,
	})
}

func TestUsersCannotDeleteAnotherUsersTask(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	other := client.Create(factories.User)
	task := client.Create(factories.Task.For("user", owner))

	client.ActingAs(&other).
		Delete(fmt.Sprintf("/tasks/%d", task.ID)).
		AssertForbidden()

	client.AssertDatabaseHas("tasks", db.Values{
		"id": task.ID,
	})
}
