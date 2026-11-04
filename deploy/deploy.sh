#!/usr/bin/env bash
set -euo pipefail

# Run on Ubuntu 24.04 droplet from repo root after git pull.
# Requires: Node.js 22.x, npm, systemd, nginx.

APP_DIR="${APP_DIR:-/var/www/zakirs-portfolio}"
STANDALONE="${APP_DIR}/.next/standalone"

npm ci
npm run build

mkdir -p "${STANDALONE}/.next"
rsync -a --delete "${APP_DIR}/.next/static/" "${STANDALONE}/.next/static/"
rsync -a --delete "${APP_DIR}/public/" "${STANDALONE}/public/"

sudo systemctl restart zakir-portfolio
