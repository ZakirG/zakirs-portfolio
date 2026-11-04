# Zakir Gowani — Portfolio

Next.js App Router site. Production target: **https://zakirgowani.dev** on Ubuntu 24.04 (DigitalOcean).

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

## Deploy on Ubuntu 24.04 (DigitalOcean)

**Stack:** Node.js 22 LTS, Nginx reverse proxy, Let's Encrypt, systemd.

1. **Droplet setup:** Ubuntu 24.04, UFW allow OpenSSH + `Nginx Full`, install Node 22 (NodeSource or nvm), Nginx, Certbot.

2. **App directory:** clone this repo to `/var/www/zakirs-portfolio`, owned by your deploy user; ensure `www-data` can read the built artifacts.

3. **Build and standalone assets** (from repo root):

   ```bash
   npm ci
   npm run build
   cp -r .next/static .next/standalone/.next/static
   cp -r public .next/standalone/public
   ```

   Or run `./deploy/deploy.sh` after setting `APP_DIR` if the repo lives elsewhere.

4. **systemd:** edit `deploy/zakir-portfolio.service` if paths differ, copy to `/etc/systemd/system/`, then `daemon-reload`, `enable`, `start`.

5. **Nginx:** copy `deploy/nginx-zakirgowani.dev.conf` to `/etc/nginx/sites-available/`, enable the site, `nginx -t`, reload.

6. **TLS:** `sudo certbot --nginx -d zakirgowani.dev -d www.zakirgowani.dev`

7. **DNS:** A records for `@` and `www` pointing at the droplet IP.

**Redeploy:** `git pull`, `./deploy/deploy.sh`, or repeat build + static/public copy + `sudo systemctl restart zakir-portfolio`.

## Versions

Pinned for security patches (Maintenance LTS): **Next.js 15.5.29**, **React 19**.
