# Production Google Cloud Run multi-stage container for BJP Vasai Virar Palghar
# Builds the Vite React SPA + PWA bundle and serves it alongside Express API routes on Node 22.

FROM node:22-bookworm-slim AS builder

WORKDIR /app

COPY package.json ./
RUN npm install --no-audit --no-fund

COPY index.html vite.config.ts tsconfig.json ./
COPY public ./public
COPY src ./src

RUN npm run build

FROM node:22-bookworm-slim AS runtime

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund \
  && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY server.ts ./
COPY firebase-applet-config.json ./
COPY src ./src
COPY db ./db

ENV NODE_ENV=production
ENV PORT=8080

USER node

EXPOSE 8080

CMD ["node", "server.ts"]
