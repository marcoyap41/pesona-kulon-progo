# ==============================================================================
# Stage 1: Base dependencies (Debian slim + OpenSSL + pnpm + Prisma Client)
# ==============================================================================
FROM node:22-bookworm-slim AS deps

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/* \
  && npm install -g pnpm@10.17.1

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY prisma ./prisma

RUN pnpm install --frozen-lockfile \
  && pnpm run prisma:generate \
  && node -e "require('argon2'); require('sharp'); require('@prisma/client'); console.log('Native modules OK')"

# ==============================================================================
# Stage 2: Builder (Compile NestJS TypeScript to dist/)
# ==============================================================================
FROM deps AS builder

COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src ./src

RUN pnpm run build

# ==============================================================================
# Stage 3: Runner (Inherits deps cleanly; copies only dist/ + entrypoint)
# ==============================================================================
FROM deps AS runner

ENV NODE_ENV=production
ENV PORT=4000

COPY --from=builder --chown=node:node /app/dist ./dist
COPY --chown=node:node docker-entrypoint.sh ./docker-entrypoint.sh

RUN sed -i 's/\r$//' /app/docker-entrypoint.sh \
  && chmod +x /app/docker-entrypoint.sh \
  && mkdir -p /app/storage/uploads \
  && chown -R node:node /app/storage

USER node

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 4000) + '/api/v1/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

ENTRYPOINT ["/app/docker-entrypoint.sh"]
