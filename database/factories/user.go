package factories

import (
	"strings"

	"go.laravel.com/factory"

	"app/models"
)

var User = factory.New(func(fake *factory.Faker) models.User {
	username := strings.ToLower(fake.Unique().UserName())

	return models.User{
		Name:            fake.Name(),
		Username:        &username,
		Email:           fake.Unique().Email(),
		EmailVerifiedAt: new(fake.Now()),
		Password:        fake.Password(),
	}
})

func Unverified(_ *factory.Faker, user *models.User) {
	user.EmailVerifiedAt = nil
}
