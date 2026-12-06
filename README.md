# LaraGopher

Full-stack **Order & Sales Management** web application built with **Laravel for Go**, **Inertia v3**, **React 19**, **TypeScript**, and **Tailwind CSS v4**.

- **Live Demo**: https://laragopher.fly.dev

## Features

- **Sales Dashboard (`/dashboard`)**:
  - Real-time KPI cards: total revenue, paid revenue, total orders, average order value, active orders, and completion rate (formatted in VND).
  - Interactive **7-day revenue & orders trend chart** with hover tooltips.
  - Visual breakdown of orders by **status** (`pending`, `processing`, `shipping`, `completed`, `cancelled`) and **payment method** (`bank_transfer`, `cod`, `card`, `ewallet`).
  - Recent orders table with quick navigation and one-click CSV export.
- **Orders CRUD (`/orders`)**:
  - Create, read, update, and delete orders via animated Inertia slide-over drawers with live auto-calculated order totals and custom delete confirmation dialogs.
  - **Order detail & printable invoice modal** featuring a 4-step progress tracker, one-click status progression / mark-as-paid actions, and clean `@media print` layout.
  - **CSV export (`/orders/export`)** respecting active filters, with UTF-8 BOM for clean Vietnamese display in Excel.
  - Auto-generated unique order codes (`ORD-YYYYMMDD-XXXXXX`) and exact decimal arithmetic via `numeric.Decimal`.
  - Filter by status tabs (with live counts), payment status (`paid`, `unpaid`, `refunded`), and search by order code, customer name, product name, or phone number.
- **UX, Error Handling & Security**:
  - Unified **LaraGopher** obsidian (`#090B12`) & crimson (`#F53003`) design language with smooth entrance/drawer/modal animations and floating auto-dismiss toast notifications.
  - Custom Vietnamese validation messages, inline field error indicators, shake error banners (no default browser popups), and contextual HTTP error pages (`403`, `404`, `419`, `429`, `500`, `503`).
  - Session-based login with username, rate limiting, per-user order isolation, and policy checks (`ViewOrder`, `UpdateOrder`, `DeleteOrder`).

## Routes

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/login` | Sign-in page |
| `POST` | `/login` | Authenticate user session |
| `POST` | `/logout` | Sign out |
| `GET` | `/dashboard` | Sales analytics, 7-day trend & recent orders |
| `GET` | `/orders` | List, filter, and search orders |
| `GET` | `/orders/export` | Export filtered orders as UTF-8 CSV |
| `POST` | `/orders` | Create a new order |
| `PUT` | `/orders/{order}` | Update an existing order |
| `PATCH` | `/orders/{order}/status` | Quick-update order status or payment status |
| `DELETE` | `/orders/{order}` | Delete an order |

## Authentication & Request Flow

![Authentication & Request Flow](docs/auth-flow.svg)

## Quick Start

```sh
cp .env.example .env
# Optional: set SEED_USER_USERNAME, SEED_USER_EMAIL, SEED_USER_PASSWORD_HASH in .env

npm install
go run . migrate
go run . db:seed
go run . db:seed orders   # Optional: seed sample sales orders for the first user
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
