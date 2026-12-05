package feature_test

import (
	"net/url"
	"testing"

	"go.laravel.com/hash"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestRootRedirectsGuestsToLoginAndUsersToDashboard(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.Get("/").AssertRedirect("/login")
	client.ActingAs(&user).Get("/").AssertRedirect("/dashboard")
}

func TestGuestsCanViewLoginPage(t *testing.T) {
	client := tests.New(t)

	client.Get("/login").AssertOK().AssertInertia("Auth/Login")
}

func TestGuestsAreRedirectedFromDashboardToLogin(t *testing.T) {
	client := tests.New(t)

	client.Get("/dashboard").AssertRedirect("/login")
}

func TestUsersCanLogInWithUsernameAndViewDashboard(t *testing.T) {
	client := tests.New(t)

	hashed, err := hash.Make(client.Context(), "secret-password")
	if err != nil {
		t.Fatal(err)
	}

	username := "alice"
	client.Create(factories.User, func(u *models.User) {
		u.Name = "Alice"
		u.Username = &username
		u.Password = hashed
	})

	client.Post("/login", url.Values{
		"username": {"ALICE"},
		"password": {"secret-password"},
	}).AssertRedirect("/dashboard")

	client.Get("/dashboard").AssertOK().AssertInertia("Dashboard")
}

func TestUsersCannotLogInWithInvalidPassword(t *testing.T) {
	client := tests.New(t)

	hashed, err := hash.Make(client.Context(), "secret-password")
	if err != nil {
		t.Fatal(err)
	}

	username := "alice"
	client.Create(factories.User, func(u *models.User) {
		u.Name = "Alice"
		u.Username = &username
		u.Password = hashed
	})

	client.From("/login").Post("/login", url.Values{
		"username": {username},
		"password": {"wrong-password"},
	}).AssertRedirect("/login").AssertInvalid("username")
}

func TestLoginRequiresUsernameAndPassword(t *testing.T) {
	client := tests.New(t)

	client.From("/login").Post("/login", url.Values{}).
		AssertRedirect("/login").
		AssertInvalid("username", "password")
}

func TestLoginIsRateLimitedAfterFiveFailedAttempts(t *testing.T) {
	client := tests.New(t)

	hashed, err := hash.Make(client.Context(), "secret-password")
	if err != nil {
		t.Fatal(err)
	}

	username := "alice"
	client.Create(factories.User, func(u *models.User) {
		u.Name = "Alice"
		u.Username = &username
		u.Password = hashed
	})

	for range 5 {
		client.From("/login").Post("/login", url.Values{
			"username": {username},
			"password": {"wrong-password"},
		}).AssertRedirect("/login").AssertInvalid("username")
	}

	client.From("/login").Post("/login", url.Values{
		"username": {username},
		"password": {"secret-password"},
	}).AssertRedirect("/login").AssertInvalid("username")
}

func TestAuthenticatedUsersAreRedirectedAwayFromLogin(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).Get("/login").AssertRedirect("/dashboard")
}

func TestAuthenticatedUsersCanLogOut(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).Post("/logout", nil).AssertRedirect("/login")

	client.Get("/dashboard").AssertRedirect("/login")
}
