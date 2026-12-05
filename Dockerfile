# Stage 1: build frontend
FROM node:lts-bookworm AS assets
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY vite.config.ts tsconfig.json ./
COPY resources ./resources
COPY public ./public
RUN npm run build

# Stage 2: build Go binary
FROM golang:1.27-bookworm AS build
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
COPY --from=assets /app/public/build ./public/build
RUN CGO_ENABLED=0 go build -ldflags="-s -w" -o app .

# Stage 3: runtime
FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates tzdata \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --system --uid 10001 --no-create-home --shell /sbin/nologin appuser
WORKDIR /app
COPY --from=build /app/app /app/app
COPY --from=build /app/public /app/public
RUN mkdir -p /app/storage/app /app/storage/framework /app/storage/logs \
    && chown -R appuser:appuser /app
USER appuser
ENV SERVER_HOST=0.0.0.0 \
    SERVER_PORT=8000
EXPOSE 8000
CMD ["sh", "-c", "mkdir -p /app/storage/app /app/storage/framework /app/storage/logs && ./app migrate --force && ./app db:seed --force && exec ./app"]
