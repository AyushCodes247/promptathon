
# ---------- Base ----------
FROM node:22-bookworm-slim AS base

RUN corepack enable

WORKDIR /app

# ---------- Frontend dependencies ----------
FROM base AS frontend-deps

WORKDIR /app/frontend

COPY frontend/package.json ./

RUN pnpm install --no-frozen-lockfile

# ---------- Frontend build ----------
FROM frontend-deps AS frontend-build

COPY frontend/ ./

RUN pnpm build

# ---------- Backend dependencies ----------
FROM base AS backend-deps

WORKDIR /app/backend

RUN corepack prepare pnpm@12.28.0 --activate

COPY backend/package.json backend/pnpm-lock.yaml backend/pnpm-workspace.yaml ./

RUN pnpm install --frozen-lockfile

# ---------- Backend build ----------
FROM backend-deps AS backend-build

COPY backend/ ./

RUN pnpm build

# Copy frontend production build into Express public directory
RUN mkdir -p dist/public

COPY --from=frontend-build /app/frontend/dist ./dist/public

# ---------- Production dependencies ----------
FROM backend-deps AS production-deps

RUN pnpm prune --prod

# ---------- Production ----------
FROM node:22-bookworm-slim AS production

ENV NODE_ENV=production

WORKDIR /app

COPY --from=production-deps /app/backend/node_modules ./node_modules
COPY --from=backend-build /app/backend/dist ./dist
COPY --from=backend-build /app/backend/package.json ./package.json

EXPOSE 3000

CMD ["node", "dist/server.js"]
