package feature_test

import (
	"testing"

	"go.laravel.com/laraveltest"

	"app/database/factories"
	"app/tests"
)

func TestResponsesIncludeHardenedSecurityHeaders(t *testing.T) {
	client := tests.New(t)

	client.Get("/login").
		AssertOK().
		AssertHeader("X-Frame-Options", "DENY").
		AssertHeader("X-Content-Type-Options", "nosniff").
		AssertHeader("Referrer-Policy", "strict-origin-when-cross-origin").
		AssertHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()").
		AssertHeader("Cross-Origin-Opener-Policy", "same-origin")
}

func TestEdgeSecretBlocksDirectOriginBypassWhenConfigured(t *testing.T) {
	client := tests.New(t, laraveltest.Env(map[string]string{
		"EDGE_ORIGIN_SECRET": "super-secret-edge-token",
	}))

	client.Get("/login").AssertForbidden()

	client.WithHeader("X-Edge-Secret", "wrong-token").
		Get("/login").
		AssertForbidden()

	client.WithHeader("X-Edge-Secret", "super-secret-edge-token").
		Get("/login").
		AssertOK()

	client.Get("/up").AssertOK()
}

func TestOrderExportRouteIsRateLimited(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	for range 10 {
		client.ActingAs(&user).Get("/orders/export").AssertOK()
	}

	client.ActingAs(&user).Get("/orders/export").AssertTooManyRequests()
}
