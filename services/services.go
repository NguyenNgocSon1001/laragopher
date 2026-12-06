package services

import (
	"context"
	"strings"

	laravel "go.laravel.com"
	"go.laravel.com/config"
)

type Services struct {
	EdgeOriginSecret string
}

func New(env *config.Env, app *laravel.App) Services {
	return Services{
		EdgeOriginSecret: strings.TrimSpace(env.String("EDGE_ORIGIN_SECRET", "")),
	}
}

func From(ctx context.Context) *Services {
	return laravel.ServicesOf[*Services](ctx)
}
