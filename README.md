# Linkfold

[Create a short link](https://short-1215.vercel.app/)

Turn an HTTP or HTTPS address into a shareable link. Choose an alias, set an expiry, or download a QR code as a PNG. Recent links stay in the current browser.

## Try it

1. Paste a destination URL and select a one-day expiry.
2. Open the result in a private window to check the redirect.
3. Download the QR code or copy the link. Reusing the same alias returns a conflict.

## Implementation

The Angular client calls a Vercel function that validates the destination and saves a record in private Vercel Blob storage. Creation uses a conditional write to protect existing aliases. The redirect handler returns HTTP 302 for active links, 404 for unknown links and 410 for expired links. Older plain-text records remain readable.

The client creates QR images locally. Clearing local history removes only the browser's list. Expired aliases stay reserved.

## Build

Use Node.js 24 and run `npm ci` followed by `npm run build -- --ssr=false --output-mode=static`. The browser assets are in `dist/url-shortener-frontend-Angular/browser`. Deploy with the root API and rewrite configuration. Connect a private Blob store and set the public origin in `api/shorten.mjs` for your own domain.
