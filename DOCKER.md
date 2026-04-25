# Docker Guide — Micro-LIMS

Everything you need to know about Docker for this project: what it does,
where every file lives, and how to run the full stack.

---

## 1. What Docker does here

Without Docker you would need to manually install Rust, Node.js, and configure
ports on every machine. Docker packages each service into a self-contained
image so the whole stack starts with one command on any machine.

```
docker compose up --build
```

That single command:
1. Compiles the Rust backend into a tiny binary
2. Builds the React frontend with Vite
3. Starts both behind nginx
4. Connects them over Docker's internal network

---

## 2. File locations

Place every Docker-related file exactly here:

```
LISM/                           ← project root
│
├── docker-compose.yml          ← ✅ HERE — orchestrates all services
│
├── lism_backend/
│   ├── Dockerfile              ← ✅ HERE — builds the Rust binary
│   ├── Cargo.toml
│   ├── .env                    ← backend env vars (not committed to git)
│   └── src/
│       └── ...
│
└── lism_frontend/
    ├── Dockerfile              ← ✅ HERE — builds Vite then serves with nginx
    ├── nginx.conf              ← ✅ HERE — nginx routing config
    ├── vite.config.js
    ├── package.json
    └── src/
        └── ...
```

---

## 3. Running the stack

### First run (builds images)
```bash
# From the LISM/ root directory (where docker-compose.yml lives)
docker compose up --build
```

### Subsequent runs (images already built)
```bash
docker compose up
```

### Stop everything
```bash
docker compose down
```

### Rebuild just one service
```bash
docker compose up --build backend
docker compose up --build frontend
```

### See live logs
```bash
docker compose logs -f            # all services
docker compose logs -f backend    # backend only
docker compose logs -f frontend   # frontend only
```

---

## 4. Ports

| Service  | Inside container | Your browser     |
|----------|-----------------|------------------|
| frontend | 80              | http://localhost:3000 |
| backend  | 8080            | http://localhost:8080 |

The frontend nginx container proxies `/api/*` requests to `http://backend:8080`
using Docker's internal DNS — so you never need to expose the backend port
directly to the browser.

---

## 5. How the API proxy works

```
Browser  →  http://localhost:3000/api/samples
                    ↓
           nginx (frontend container)
                    ↓  proxy_pass http://backend:8080
           Axum (backend container)  :8080/api/samples
                    ↓
           JSON response
```

**Local dev (no Docker):** Vite's dev server does the same proxying:

```js
// vite.config.js
proxy: {
  '/api': { target: 'http://localhost:8080', changeOrigin: true }
}
```

---

## 6. Environment variables

### Backend (`lism_backend/.env`)
```env
RUST_LOG=info
JWT_SECRET=change_me_in_production_use_32_plus_chars
JWT_EXPIRY_HOURS=24
```

> ⚠️  **Never commit `.env` to git.** Add it to `.gitignore`.

In Docker the same variables are set under `environment:` in `docker-compose.yml`.
The `.env` file is only used when running the backend locally with `cargo run`.

### Frontend
No `.env` needed — the Vite proxy config in `vite.config.js` handles the API URL.

---

## 7. Local development (without Docker)

You can run each service separately during development:

### Terminal 1 — backend
```bash
cd lism_backend
cargo run
# ✅ Listening on http://0.0.0.0:8080
```

### Terminal 2 — frontend
```bash
cd lism_frontend
npm install     # first time only
npm run dev
# ✅ http://localhost:5173  (Vite dev server with hot reload)
```

The Vite proxy in `vite.config.js` forwards all `/api/*` requests from port
5173 to the Rust backend on port 8080 automatically.

---

## 8. How the Dockerfiles work

### `lism_backend/Dockerfile` — multi-stage Rust build

```
Stage 1 (builder)          Stage 2 (runtime)
─────────────────          ─────────────────
rust:1.77-slim             debian:bookworm-slim
  ↓                          ↓
cargo build --release  →   copy binary only
                           (~10 MB image)
```

Rust compiles to a single static binary. The final image contains only
that binary + SSL libraries — no Rust toolchain needed at runtime.

### `lism_frontend/Dockerfile` — Vite build + nginx

```
Stage 1 (builder)          Stage 2 (runtime)
─────────────────          ─────────────────
node:20-alpine             nginx:alpine
  ↓                          ↓
npm run build          →   /usr/share/nginx/html
(outputs /app/dist)        + nginx.conf
```

---

## 9. Common problems

| Problem | Fix |
|---------|-----|
| `Cannot connect to backend` | Make sure backend is running: `docker compose ps` |
| `Port already in use` | Change port in `docker-compose.yml` e.g. `"3001:80"` |
| `Rust compile error in Docker` | Run `cargo build --release` locally first to verify |
| `CORS error in browser` | Backend already has `CorsLayer::permissive()` — check the URL is `/api/...` |
| `401 Unauthorized` | Token expired — log in again. Check `JWT_SECRET` matches in `.env` |
| `Changes not reflected` | Rebuild: `docker compose up --build` |

---

## 10. Production checklist

Before deploying to a real server:

- [ ] Change `JWT_SECRET` to a random 32+ character string
- [ ] Set `CorsLayer::permissive()` to only allow your domain
- [ ] Add a Postgres service to `docker-compose.yml` and wire SQLx
- [ ] Add `HTTPS` via a reverse proxy (Caddy or nginx with certbot)
- [ ] Remove the demo seed user from `main.rs`