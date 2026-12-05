package seeders

import (
	"context"
	"os"
	"strings"

	laravel "go.laravel.com"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database},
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
