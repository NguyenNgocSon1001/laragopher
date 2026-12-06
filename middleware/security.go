package middleware

import (
	"crypto/subtle"
	"net/http"

	"go.laravel.com/web"

	"app/services"
)

type EdgeSecret struct {
	Header string
}

func (m EdgeSecret) Handle(r *web.Request, next web.Next) *web.Response {
	secret := services.From(r).EdgeOriginSecret
	if secret == "" || r.URL.Path == "/up" {
		return next(r)
	}

	headerName := m.Header
	if headerName == "" {
		headerName = "X-Edge-Secret"
	}

	got := r.Header.Get(headerName)
	if subtle.ConstantTimeCompare([]byte(got), []byte(secret)) != 1 {
		return web.Abort(http.StatusForbidden)
	}

	return next(r)
}

type SecurityHeaders struct {
	HSTS bool
}

func (m SecurityHeaders) Handle(r *web.Request, next web.Next) *web.Response {
	res := next(r)

	res.Header.Set("X-Frame-Options", "DENY")
	res.Header.Set("X-Content-Type-Options", "nosniff")
	res.Header.Set("Referrer-Policy", "strict-origin-when-cross-origin")
	res.Header.Set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()")
	res.Header.Set("Cross-Origin-Opener-Policy", "same-origin")

	if m.HSTS {
		res.Header.Set("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
	}

	return res
}
