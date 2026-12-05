# LaraGopher

Full-stack **Laravel for Go** application with **Inertia v3**, **React 19**, **TypeScript**, and **Tailwind CSS v4**.

- **Live Demo**: https://laragopher.fly.dev

## Authentication & Request Flow

![Authentication & Request Flow](docs/auth-flow.svg)

## Quick Start

```sh
cp .env.example .env
# Optional: set SEED_USER_USERNAME, SEED_USER_EMAIL, SEED_USER_PASSWORD_HASH in .env

npm install
go run . migrate
go run . db:seed
npm run dev
```

## Verification

```sh
go test -v ./... && go vet ./...
npm run types:check && npm run check && npm run build
```

## Docker

```sh
docker build -t laragopher .
docker run -p 8000:8000 --env-file .env laragopher
```

## Deploy to Fly.io

The repository includes [fly.toml](fly.toml) configured for Singapore (`sin`), port `8000`, `/up` health checks, and a persistent volume mounted at `/app/storage` for SQLite.

```sh
fly secrets set APP_KEY="base64:$(openssl rand -base64 32)"
fly deploy --ha=false
```

> For production, set `APP_ENV=production`, `APP_DEBUG=false`, and serve over HTTPS.

## License

[MIT](https://opensource.org/licenses/MIT)
