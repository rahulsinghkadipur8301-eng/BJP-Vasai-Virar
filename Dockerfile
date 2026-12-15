# Production Google Cloud Run multi-stage container for BJP Vasai Virar Palghar
# - Deterministic npm ci installation using package-lock.json
# - Compiles backend TypeScript and admin/migration jobs into production ESM JavaScript
# - Zero native SQLite (better-sqlite3) or embedded PGlite dependencies in runtime image
# - Runs as non-root `node` user listening on 0.0.0.0:${PORT}

FROM node:22-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY index.html vite.config.ts tsconfig.json server.ts ./
COPY public ./public
COPY src ./src
COPY scripts ./scripts
COPY db ./db

RUN npm run build && npm run build:server

FROM node:22-bookworm-slim AS runtime

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund \
  && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist-server ./dist-server
COPY --from=builder /app/db/migrations ./db/migrations
COPY firebase-applet-config.json ./

ENV NODE_ENV=production
ENV PORT=8080
ENV API_ONLY=true
ENV REQUIRE_DB_FOR_HEALTH=true

USER node

EXPOSE 8080

CMD ["node", "dist-server/server.mjs"]
