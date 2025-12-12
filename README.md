# TOIAF Checkout Bridge (Cloudflare Pages + React + Crossmint Hosted Checkout)

Deploy this Vite + React app to **Cloudflare Pages**.

## URL format

Send users here from Woo External/Affiliate product buttons:

```
https://checkout.npntoi.com/?template_id=YOUR_TEMPLATE_ID&return=https%3A%2F%2Ftoiaf.com%2Flibrary%2Fhoneypot%2F
```

Supported query params:
- `template_id` (required)
- `return` (optional) – must be https and one of: toiaf.com, topnotch.toiaf.com, npntoi.com

Optional query params:
- `brand` – passed through to Crossmint `callData.brand`
- `duration_days` – passed through to Crossmint `callData.durationDays`
- `total_price` – overrides the displayed total price

## Environment variables (Cloudflare Pages)

Set these in your Cloudflare Pages project settings:

- `VITE_CROSSMINT_CLIENT_API_KEY` (required)
- `VITE_CROSSMINT_COLLECTION_ID` (recommended; the app also has a fallback default)
- `VITE_DEFAULT_CHAIN` (optional: solana | polygon | ethereum)
- `VITE_DEFAULT_TOTAL_PRICE` (optional)

## Local dev

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Output is in `dist/`.
