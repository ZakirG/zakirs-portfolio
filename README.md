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

`deploy/deploy.sh`, `deploy/zakir-portfolio.service`, and `deploy/nginx-zakirgowani.dev.conf` describe a layout that is not installed: `/var/www/zakirs-portfolio`, user `www-data`, a unit named `zakir-portfolio`, and `node server.js` from the standalone build. `/var/www` only contains the stock `html` docroot. The script that matches this droplet is `deploy/redeploy.sh`.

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

From your machine, or from a shell that is already on the droplet:

```bash
./deploy/redeploy.sh
```

The script looks for `/home/portfolio/.git` and `/etc/systemd/system/portfolio.service`. If both are present, it deploys on this machine. If they are not, it copies itself over `ssh root@167.71.152.105` and runs that copy there, so the droplet does not SSH again. Override the SSH target with `DEPLOY_HOST` if the login changes.

On the droplet it fast-forwards `main` as the `portfolio` user, stops `portfolio`, runs `npm ci` and `npm run build` (Node heap capped at 640 MB), deletes `.next/cache/images` so replaced screenshots are not served from the optimizer cache, then starts `portfolio` and checks that https://zakirgowani.dev returns 200. The site stays up if `git pull` fails. If install or build fails after the stop, it starts `portfolio` again.

Do not run `./deploy/deploy.sh`. It restarts `zakir-portfolio`, which does not exist.

## Versions

Pinned for security patches (Maintenance LTS): **Next.js 15.5.29**, **React 19**.
