package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var Task = factory.New(func(fake *factory.Faker) models.Task {
	description := fake.Sentence()

	return models.Task{
		Title:       fake.Sentence(),
		Description: &description,
		Status:      models.TaskStatusTodo,
	}
}).For("user", User)
