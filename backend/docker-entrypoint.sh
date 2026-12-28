#!/bin/sh
set -e

if [ "${SKIP_MIGRATIONS:-false}" != "true" ]; then
  echo "[entrypoint] Running Prisma migrations..."
  ./node_modules/.bin/prisma migrate deploy
fi

echo "[entrypoint] Starting Pesona Kulon Progo Backend..."
exec node dist/main.js
