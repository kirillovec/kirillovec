# AI Studio deployment — free-first configuration

## Current architecture

- The static site is published from GitHub Pages.
- The backend API runs in the Cloudflare Worker `kirillovec-ai-studio-api`.
- D1 database `kirillovec-ai-studio` stores jobs and rate-limit records.
- The Worker has a Workers AI binding named `AI`.
- Text-to-image uses `@cf/black-forest-labs/flux-1-schnell`.
- Uploaded-photo editing uses `@cf/black-forest-labs/flux-2-klein-4b`.
- Video mode currently prepares and copies a prompt for an external provider. It does not generate video inside this Worker.
- R2 is not required and no R2 bucket should be created for the current inline image workflow.

Cloudflare Workers AI has plan-dependent quotas and model usage. Check current account usage and pricing before relying on it. A free allowance is not an unlimited guarantee; do not add a paid provider or upgrade plan without the owner's approval.

## GitHub deployment secrets

In repository **Settings → Secrets and variables → Actions**, the API deployment workflow expects exactly these three repository secrets:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `D1_DATABASE_ID`

The workflow substitutes `D1_DATABASE_ID` into a temporary copy of `wrangler.toml`, applies the D1 migrations, and deploys the Worker. Never put secret values in repository files or chat.

The workflow is **Actions → Deploy AI Studio API**. Static-site publication uses the separate **Deploy static site to GitHub Pages** workflow.

The API workflow deploys the Worker and runs public smoke tests. It deliberately does not create or modify DNS records or Worker Routes. Keep the existing Cloudflare route `api.kirillovec.ru/*` pointed at `kirillovec-ai-studio-api`; the DNS record and route are managed separately in Cloudflare.

## Google OAuth client configuration

The Google OAuth client is a **Web application** client for the Worker-based callback (not the Supabase callback).

In Google Auth Platform → Clients → My Day Web, configure:

- Authorized JavaScript origins: `https://kirillovec.ru` and, if used, `https://www.kirillovec.ru`.
- Authorized redirect URI: `https://api.kirillovec.ru/api/v1/auth/oauth/google/callback`.

Do not use `https://<project-ref>.supabase.co/auth/v1/callback`: this project exchanges the Google authorization code inside its own Cloudflare Worker and does not use Supabase Auth for this flow.

If the OAuth consent screen is in Testing mode, add the Google account(s) used for testing under Audience → Test users. Public sign-in requires completing the applicable Google OAuth consent-screen publishing/verification steps.

Store `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` as Cloudflare Worker secrets only. If a client secret is exposed in a screenshot, chat, repository, or log, rotate it immediately and update the Worker secret; never put it in GitHub source files or the browser.

## Cloudflare Access and Worker JWT validation

The public API hostname `api.kirillovec.ru` must be reachable by the website's browser clients and by YooKassa webhook delivery. Do **not** put an interactive Cloudflare Access login wall in front of the entire API hostname: it would block registration, login, checkout and payment notifications from users and YooKassa.

The Worker currently sets `ACCESS_REQUIRED = "false"`. This is intentional for the public API. User-specific routes enforce the application's HttpOnly session cookie; administrative routes enforce the `ADMIN_EMAILS` allowlist. Keep the public health, auth, catalog, capabilities and webhook endpoints reachable. Use Cloudflare WAF/rate limiting and application-level authorization for protection. If Access is used, scope it only to a separate private hostname or administrative surface that does not intercept public browser/API/webhook traffic.

The optional Worker JWT validation variables `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD` are not required while `ACCESS_REQUIRED` remains false. Do not enable `ACCESS_REQUIRED=true` unless the complete browser session and webhook architecture has been deliberately redesigned and tested.

`ALLOWED_ORIGINS` should include the website origins, currently `https://kirillovec.ru,https://www.kirillovec.ru`. Per-plan image and music limits are enforced in `src/auth.js`; do not set misleading global override variables in `wrangler.toml`.

## Uploads and storage

The current photo-editing flow sends a resized image inline to the Worker and then to Workers AI. It does not need persistent object storage. The separate `/api/v1/assets` endpoint remains unavailable unless a storage binding and public base URL are deliberately configured. Do not create an R2 bucket for the current workflow.

## Verification checklist

1. Confirm the latest **Deploy AI Studio API** run is green in GitHub Actions.
2. Open `https://api.kirillovec.ru/health` without a Cloudflare Access login wall; expect JSON with `ok: true`.
3. Open `https://api.kirillovec.ru/api/v1/capabilities`; image should report enabled when the Workers AI binding is present. Video may remain disabled.
4. Open `https://kirillovec.ru/studio/` and test text-to-image first, then upload a JPG, PNG, or WEBP to test photo editing.
5. Video mode is a prompt handoff to the selected external service; the user uploads the source image there manually.

If a test fails, record the exact error message and check Worker logs before changing secrets or enabling paid services.

## API token security

Two different tokens exist. Do not reuse one for the other.

**Deploy token** (`CLOUDFLARE_API_TOKEN` in GitHub Actions) is used only by Wrangler to apply D1 migrations and deploy the Worker. Create it in Cloudflare under **My Profile → API Tokens** (or **Manage account → Account API tokens**) with only:

- Account / Workers Scripts / Edit
- Account / D1 / Edit

Do not add Zone DNS, Workers Routes, Email Sending, API token edit, or account member permissions. The workflow does not call Zone or Workers Routes APIs with this token. GitHub Actions permissions for this workflow are `contents: read`.

**Runtime secrets** belong to the Worker, not the repository and not the browser. Set them in the Worker production environment or with `npx wrangler secret put <NAME>`:

- `REPLICATE_API_TOKEN`
- `RESEND_API_KEY`
- `SELF_HOSTED_API_TOKEN`

Never put these in `wrangler.toml` `[vars]`, `studio/config.js`, HTML, or a commit. `[vars]` is only for non-secret settings (`ACCESS_REQUIRED`, `MAX_JOBS_PER_HOUR`, `ALLOWED_ORIGINS`). API responses do not include upstream error bodies. Before the response is sent, the Worker removes those secret values if they ever appear in JSON. Session cookies store a random token; only its hash is kept in D1.

If a token was pasted into chat, a log, or a commit, revoke it in Cloudflare or at the provider and create a new one. Do not rotate it by committing the new value.

## Environment values

Do not encode secrets into the repository. Base64 and similar encodings are reversible, so they are not used. Provider tokens stay in Worker secrets. Code reads them through a wrapper: converting the value to a string or JSON produces an empty result, and the raw value is used only in the outgoing `Authorization` header. The deploy workflow masks the Cloudflare token, account id, and D1 id in Actions logs before Wrangler runs.
