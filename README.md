# Zakir Gowani — Portfolio

Next.js App Router site. Production: **https://zakirgowani.dev**

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production build

```bash
npm ci
npm run build
npm run start
```

## Server

| | |
|---|---|
| Droplet | `beechview-droplet` (DigitalOcean) |
| Public IP | `167.71.152.105` |
| OS | Ubuntu 24.04.5 LTS |
| SSH | `ssh root@167.71.152.105` |

Login is public-key only. Password authentication is off (`/etc/ssh/sshd_config.d/50-cloud-init.conf` and `60-cloudimg-settings.conf`). `PermitRootLogin` is `yes`. The accepted key is the ed25519 key in `/root/.ssh/authorized_keys`.

UFW is active, default deny incoming. Allowed inbound: `22/tcp`, `80/tcp`, `443/tcp` (IPv4 and IPv6).

This droplet runs other workloads besides the portfolio. A redeploy must only stop and start `portfolio.service`. Do not kill every `node` process, and do not reboot the box as part of a site deploy.

## How the site is configured

The live app is **not** the layout described by the files in `deploy/`. Those files (`deploy.sh`, `zakir-portfolio.service`, `nginx-zakirgowani.dev.conf`) assume `/var/www/zakirs-portfolio`, user `www-data`, a unit named `zakir-portfolio`, and `node server.js` from the standalone build. None of that is installed. `/var/www` only contains the stock `html` docroot.

What is actually running:

- **App directory:** `/home/portfolio` (mode `750`, owner `portfolio:portfolio`)
- **Git:** `https://github.com/ZakirG/zakirs-portfolio.git`, branch `main`
- **Node:** NodeSource Node.js 22 at `/usr/bin/node` (v22.23.4, npm 10.9.9 when last checked)
- **Process:** systemd unit `/etc/systemd/system/portfolio.service`
  - `User` / `Group`: `portfolio`
  - `WorkingDirectory`: `/home/portfolio`
  - `ExecStart`: `/usr/bin/npm start -- --hostname 127.0.0.1 --port 3000` (`next start`, loopback only)
  - Env: `NODE_ENV=production`, `PORT=3000`, `NEXT_TELEMETRY_DISABLED=1`, npm cache `/var/cache/portfolio-npm`
  - Optional env file `/etc/portfolio/portfolio.env` is referenced and is not present
  - `Restart=on-failure`, `RestartSec=5`
  - Hardening: `NoNewPrivileges`, `PrivateTmp`, `ProtectSystem=strict`, `ProtectHome=read-only`, `ReadWritePaths=/home/portfolio/.next`, `UMask=0027`
  - Logs: `journalctl -u portfolio`
- **`next.config.mjs`** sets `output: 'standalone'`. The unit still serves the normal `.next` build with `next start`. It does not run `.next/standalone/server.js`. On boot, Next.js 15.5.29 logs that `next start` does not work with `output: 'standalone'` and that you should run `node .next/standalone/server.js` instead. As of the 2026-12-06 deploy, `next start` still served the site (HTML, CSS, JS, and project pages all returned 200). Switching to the standalone server would mean changing `ExecStart` and copying `.next/static` and `public` into `.next/standalone` before start. Do not do that in a hurry on top of the current unit.

**Nginx** 1.24.0. Site file `/etc/nginx/sites-available/portfolio`, symlinked from `sites-enabled`. The stock `default` site is also enabled and serves `/var/www/html` for hostnames that do not match.

- `https://zakirgowani.dev` proxies to upstream `portfolio_backend` (`127.0.0.1:3000`), HTTP/1.1, `server_tokens off`
- `https://www.zakirgowani.dev` returns 301 to `https://zakirgowani.dev`
- Port 80 for both names redirects to HTTPS (Certbot)
- TLS: Let's Encrypt ECDSA certificate for `zakirgowani.dev` and `www.zakirgowani.dev`
  - `/etc/letsencrypt/live/zakirgowani.dev/fullchain.pem`
  - Expiry when last checked: 2027-02-02
  - Renewal: `certbot.timer` (nginx authenticator and installer)

## Redeploy

SSH in, then on the droplet stop the site, fast-forward `main`, install, build, and start it again. Build while the service is stopped so the running server is not reading `.next` while it is replaced. The box has about 2 GB of RAM plus other workloads, so the build may use swap. Cap the Node heap so a build spike does not get the whole machine killed.

```bash
ssh root@167.71.152.105
systemctl stop portfolio
sudo -u portfolio git -C /home/portfolio pull --ff-only origin main
sudo -u portfolio env npm_config_cache=/var/cache/portfolio-npm npm --prefix /home/portfolio ci
sudo -u portfolio env npm_config_cache=/var/cache/portfolio-npm NODE_OPTIONS=--max-old-space-size=640 npm --prefix /home/portfolio run build
systemctl start portfolio
systemctl is-active portfolio
curl -sI https://zakirgowani.dev
```

Do not run `./deploy/deploy.sh` on this droplet. It restarts `zakir-portfolio`, which does not exist, and it assumes the app lives in `/var/www/zakirs-portfolio`.

## Versions

Pinned for security patches (Maintenance LTS): **Next.js 15.5.29**, **React 19**.
