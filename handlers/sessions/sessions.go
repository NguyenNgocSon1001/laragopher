package sessions

import (
	"errors"

	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/rate"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
)

type Login struct {
	Username string `json:"username" transform:"lowercase"`
	Password string `json:"password"`
	Remember bool   `json:"remember"`
}

func (f *Login) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Username, rule.Required.Message("Vui lòng nhập tên đăng nhập.")),
		rule.Field(&f.Password, rule.Required.Message("Vui lòng nhập mật khẩu.")),
	)
}

func Create(r *web.Request) *web.Response {
	return inertia.Render("Auth/Login", nil)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[Login]()
	if err != nil {
		return web.Fail(err)
	}

	limit := rate.PerMinute(5)
	key := "login:" + form.Username + "|" + r.IP()

	if _, err := rate.Check(r, key, limit); err != nil {
		if tooMany, ok := errors.AsType[*rate.TooManyAttemptsError](err); ok {
			return web.Fail(tooMany.On("username", "Bạn đã thử đăng nhập quá nhiều lần. Vui lòng thử lại sau ít phút."))
		}

		return web.Fail(err)
	}

	if err := auth.Attempt(r, form.Username, form.Password, form.Remember); err != nil {
		_ = rate.Hit(r, key, limit)

		return web.Invalid("username", "Tên đăng nhập hoặc mật khẩu không chính xác.")
	}

	_ = rate.Clear(r, key)

	return auth.RedirectIntendedRoute("dashboard")
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Logout(r); err != nil {
		return web.Fail(err)
	}

	inertia.ClearHistory(r)

	return web.RedirectRoute("login")
}
