#!/usr/bin/env bash
set -euo pipefail

HOST="${DEPLOY_HOST:-root@167.71.152.105}"
APP_DIR=/home/portfolio
UNIT=portfolio
NPM_CACHE=/var/cache/portfolio-npm
STOPPED=0

is_droplet() {
  [[ -d "${APP_DIR}/.git" && -f "/etc/systemd/system/${UNIT}.service" ]]
}

as_portfolio() {
  if [[ "$(id -un)" == "portfolio" ]]; then
    "$@"
  else
    sudo -u portfolio -- "$@"
  fi
}

systemctl_cmd() {
  if [[ "$(id -u)" -eq 0 ]]; then
    systemctl "$@"
  else
    sudo systemctl "$@"
  fi
}

on_exit() {
  local code=$?
  if [[ "$code" -ne 0 && "$STOPPED" -eq 1 ]]; then
    echo "deploy failed; starting ${UNIT} again" >&2
    systemctl_cmd start "$UNIT" || true
  fi
}

redeploy() {
  trap on_exit EXIT

  echo "pulling main in ${APP_DIR}"
  as_portfolio /usr/bin/env GIT_TERMINAL_PROMPT=0 /usr/bin/git -C "$APP_DIR" pull --ff-only origin main
  as_portfolio /usr/bin/git -C "$APP_DIR" log -1 --oneline

  echo "stopping ${UNIT}"
  systemctl_cmd stop "$UNIT"
  STOPPED=1

  echo "installing dependencies"
  as_portfolio /usr/bin/env npm_config_cache="$NPM_CACHE" /usr/bin/npm --prefix "$APP_DIR" ci

  echo "building"
  as_portfolio /usr/bin/env npm_config_cache="$NPM_CACHE" NODE_OPTIONS=--max-old-space-size=640 /usr/bin/npm --prefix "$APP_DIR" run build

  echo "clearing optimized image cache"
  as_portfolio /bin/rm -rf "${APP_DIR}/.next/cache/images"

  echo "starting ${UNIT}"
  systemctl_cmd start "$UNIT"
  STOPPED=0
  systemctl_cmd is-active "$UNIT"
  curl -fsS -o /dev/null -w "https://zakirgowani.dev %{http_code}\n" https://zakirgowani.dev
}

if is_droplet; then
  redeploy
elif [[ "${DEPLOY_INNER:-}" == "1" ]]; then
  echo "this host is not the portfolio droplet" >&2
  exit 1
else
  if [[ ! -f "$0" ]]; then
    echo "run this as a file, for example ./deploy/redeploy.sh" >&2
    exit 1
  fi
  echo "not on the droplet; ssh ${HOST}"
  ssh -o BatchMode=yes -o ConnectTimeout=15 "$HOST" \
    'cat > /tmp/portfolio-redeploy.sh && DEPLOY_INNER=1 bash /tmp/portfolio-redeploy.sh; ec=$?; rm -f /tmp/portfolio-redeploy.sh; exit "$ec"' \
    < "$0"
fi
