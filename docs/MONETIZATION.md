# Monetization and account platform

Updated: 2026-12-17  
Site: https://kirillovec.ru  
API: https://api.kirillovec.ru  
Repository: https://github.com/kirillovec/kirillovec

## Implemented

- Email/password registration and login with HttpOnly session cookie.
- Free account, account profile, password recovery and email verification.
- Server-side credit wallet and immutable transaction history.
- Initial grant: 5 credits; free plan: +3 credits per UTC day.
- Image generation costs 3 credits; enabled Suno API generation costs 10 credits.
- Failed provider calls refund the credits.
- Free / Pro / Pro+ tiers with server-side limits.
- YooKassa authenticated checkout, payment verification against YooKassa API and idempotent order fulfilment.
- Referral codes and one-time rewards after the invited user's first paid order.
- Paid ZIP packs generated inside the Worker and available only to the authenticated buyer.
- Account page with wallet, payment history, transactions, referrals and downloads.
- Admin API and dashboard at /admin/, protected by ADMIN_EMAILS.
- Analytics events for registration, checkout, paid orders and generation.
- Abuse controls: IP rate limits, per-tier hourly caps, guest daily cap, server-side credit deduction and duplicate reward protection.
- Recent image history is stored in D1 when the result is <= 1.2 MB; the last 10 image records per account are retained. R2 can be enabled later if the Cloudflare token receives R2 permissions.

## Pricing and entitlements

| Product | Price | Entitlement |
|---|---:|---|
| Pro month | 299 ₽ | 30 days, 300 credits |
| Pro year | 2,490 ₽ | 365 days, 3,600 credits |
| Pro+ month | 599 ₽ | 30 days, 1,000 credits |
| 100 credits | 99 ₽ | 100 credits |
| 500 credits | 399 ₽ | 500 credits |
| Release pack | 349 ₽ | Private ZIP download |
| NIZKO Style pack | 399 ₽ | Private ZIP download |
| Covers 30 | 249 ₽ | Private ZIP download |
| Covers 50 | 399 ₽ | Private ZIP download |
| Release Plus | 549 ₽ | Private ZIP download |

The wallet is the authoritative balance. The client never supplies the amount or entitlement to grant. Prices and products are defined server-side in `src/payments.js`.

## Free limits and abuse protection

- Guest: one image request per 24 hours, no persistent account history.
- Free account: 5 image requests/hour rate ceiling; 3 daily credits; image generation costs 3 credits.
- Pro: up to 30 image requests/hour.
- Pro+: up to 60 image requests/hour.
- Music API: 3 / 15 / 30 requests per hour for Free / Pro / Pro+ respectively; 10 credits per successful request.
- Registration and login are IP rate-limited.
- Credits are deducted on the server before paid generation and refunded on provider errors.
- Referral reward is unique per referred account and is issued only after the first paid order.

## Required production configuration

Set Worker secrets (never commit these to Git):

- `YOOKASSA_SHOP_ID`
- `YOOKASSA_SECRET_KEY`
- `YOOKASSA_VAT_CODE` — VAT code 1–12 selected for the seller's actual tax regime; codes 11 and 12 are the 2026 rates 22% and 22/122.
- `YOOKASSA_TAX_SYSTEM_CODE` — tax system code 1–6 selected for the seller's actual tax regime.
- `YOOKASSA_MEASURE` — receipt unit code; defaults to `piece`, change it only if the seller's receipt model requires another unit.
- `RESEND_API_KEY` (verification, password reset and purchase emails)
- OAuth secrets only for providers actually enabled.

Worker variables:

- `ADMIN_EMAILS` — comma-separated admin email allowlist. Currently configured as `kirillovec77@gmail.com`.
- `PAYMENT_RETURN_URL=https://kirillovec.ru/account/?paid=1`
- `ALLOWED_ORIGINS=https://kirillovec.ru,https://www.kirillovec.ru`

The API host must be publicly reachable for registration, login, payment creation and the YooKassa webhook. Cloudflare Access must not intercept these public API routes; application authentication and admin authorization are enforced in the Worker. Keep the webhook public and rely on server-side payment verification.

## Cloudflare API token permissions

The GitHub secret `CLOUDFLARE_API_TOKEN` must include:
- Account: Workers Scripts — Edit.
- Account: D1 — Edit.
- Zone: Read.
- Zone DNS: Read and Edit (Cloudflare API permission group `DNS Read` and `DNS Write/Edit`).
- Zone Workers Routes: Read and Edit/Write (`Workers Routes Read` and `Workers Routes Write`).

The deployment workflow can then create/repair the proxied `api.kirillovec.ru` DNS record and bind `api.kirillovec.ru/*` to the Worker. Without DNS and Worker Routes permissions, the Worker code can deploy but the API hostname remains unreachable.

## Database migrations

The API deployment workflow runs `wrangler d1 migrations apply ... --remote` before deploying the Worker. New schema:

- `0008_monetization.sql`: wallet, referrals, analytics, download and admin audit tables.
- `0009_order_fulfillments.sql`: unique fulfilment marker to prevent duplicate order grants.

Verify in Cloudflare D1 that both migrations are applied before testing paid checkout.

## Operational URLs

- Account: https://kirillovec.ru/account/
- Store: https://kirillovec.ru/products/
- Studio: https://kirillovec.ru/studio/
- Admin: https://kirillovec.ru/admin/
- Health: https://api.kirillovec.ru/health
- Payment webhook: https://api.kirillovec.ru/api/v1/payments/webhook

## Important deployment gates

Code and CI do not prove a real charge can be collected. Before accepting production payments:

1. Configure valid YooKassa shop credentials, the correct `YOOKASSA_VAT_CODE` and `YOOKASSA_TAX_SYSTEM_CODE` for the legal seller. `YOOKASSA_MEASURE` defaults to `piece`; verify it against the receipt format.
2. Configure Resend and verify the sender domain.
3. Confirm API routes are not behind Cloudflare Access.
4. Make a real low-value test payment and verify webhook, plan/credit grant, email and download.
5. Verify the admin email matches the owner account.

The third-party Suno API remains disabled unless `ENABLE_PAID_SUNO_API=true` and `SUNO_API_KEY` are explicitly configured.
