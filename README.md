# Silverado Oil Leak Atlas — Cloudflare Workers

Cloudflare Workers-ready source for the 2016 Chevrolet Silverado 4.3L oil-leak repair manual.

## Stack

- Next.js 16 through Vinext
- React 19
- Vite with the Cloudflare Vite plugin
- Wrangler 4
- Cloudflare Workers deployment target

## Requirements

- Node.js 22.13 or newer
- npm
- A Cloudflare account

## Install and run locally

```bash
npm install
npm run dev
```

Open the local URL shown in the terminal.

## Validate before deployment

```bash
npm run lint
npm run check
npm run build
```

## Connect Wrangler to Cloudflare

Run the interactive browser login from this repository:

```bash
npx wrangler login
npx wrangler whoami
```

Do not store Cloudflare API tokens or account credentials in this repository.

## Deploy to Cloudflare Workers

```bash
npm run deploy
```

The Worker name is configured as `silverado-oil-leak-atlas` in `wrangler.jsonc`. Wrangler will create or update that Worker and print its `workers.dev` URL.

## Add a production domain

For a hostname where this Worker is the origin, use a Cloudflare Workers Custom Domain:

1. Open Cloudflare Dashboard.
2. Go to **Workers & Pages**.
3. Select **silverado-oil-leak-atlas**.
4. Open **Settings → Domains & Routes**.
5. Add the desired custom domain or subdomain.

Cloudflare must manage the DNS zone for a Workers Custom Domain. Keep the generated `workers.dev` address available for smoke testing, but use the custom domain for the production URL.

## Post-deployment smoke test

Confirm that:

- the home page returns HTTP 200;
- linked pages and assets load;
- browser refreshes work on nested routes;
- no runtime errors appear under **Workers & Pages → silverado-oil-leak-atlas → Logs**.

## Configuration

`wrangler.jsonc` defines:

- Worker name;
- Workers compatibility date;
- Node.js compatibility;
- Worker observability.

Add future bindings such as KV, D1, R2, or environment variables to `wrangler.jsonc`. Store sensitive values with Wrangler secrets rather than committing them:

```bash
npx wrangler secret put SECRET_NAME
```

## Commands

```bash
npm run dev
npm run build
npm run preview
npm run deploy
npm run check
npm run lint
```

This application targets Cloudflare Workers rather than a legacy static Pages upload.
