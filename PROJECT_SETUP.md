# Business lines revamp

Independent copy of `/Users/ruchi/Documents/dsp-revamp-structure` at commit `f6e0bf9`.

The original project remains unchanged. Application source, assets, fonts and theme are copied without modifications.

## Development

Run `npm ci`, then `npm run dev`. The development URL is `http://localhost:5174`; the server fails rather than switching ports if this port is occupied. This origin also keeps browser local storage separate from the original development server.

Run `npm run build` to verify the production build.

## Deployment and connections

The Cloudflare Worker name is `dsp-revamp-business-lines`. No deployment has been performed. Use a separate deployment project and domain for this revamp.

Environment files, Cloudflare local state, generated builds and the original Git repository were excluded from the copy. No database or service bindings are declared in the copied Wrangler configuration. Existing external URLs and user-entered creative tracking or VAST URLs remain unchanged; review any service connections before connecting production data.

Business-line-specific development has not started.
