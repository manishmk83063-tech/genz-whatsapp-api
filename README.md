# GENZ WhatsApp API

Separate Next.js SaaS project for GEN Z STUDIO & ACADEMY. This repository now includes a working application foundation: public marketing page, Supabase email authentication, automatic tenant workspace creation, authenticated dashboard, tenant-scoped contact CRUD, campaign draft CRUD, health endpoint, and Meta webhook signature verification.

## Current scope (honest status)

**Implemented in this build**
- Public website with signup/sign-in routes.
- Supabase Auth email signup, login, callback and sign-out.
- Middleware session refresh and protected dashboard routes when Supabase is configured.
- Database trigger creates a profile, private workspace and owner membership for each new signup.
- Tenant-scoped contacts API and UI with E.164 phone validation and mandatory opt-in confirmation.
- Tenant-scoped campaign draft API and UI. Drafts do not send messages.
- Workspace overview counts.
- Server-side admin page gate using `GENZ_ADMIN_EMAILS`.
- Meta webhook verification GET and HMAC SHA-256 signature validation POST.

**Still required before a production SaaS launch**
- Meta Tech Provider onboarding, App Review, Access Verification and Embedded Signup.
- OAuth code exchange and encrypted per-tenant WhatsApp token vault.
- Inbound webhook event processing, conversation persistence and live team inbox.
- Campaign recipient selection, queue, rate limits, retry/idempotency, approved template checks and real send controls.
- Subscription billing, plan limits, admin tenant controls and audit logs.
- End-to-end security tests, deployment configuration and independent review.

## Requirements
- Node.js 20.9+ (Node 22 LTS recommended).
- npm.
- Supabase project.

## Windows PowerShell setup

```powershell
cd D:\genz-whatsapp-api
Copy-Item .env.example .env.local
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:3000`.

If PowerShell blocks `npm`, use `npm.cmd` exactly as shown; do not weaken Windows execution policy.

## Supabase setup

1. Create a project at https://supabase.com.
2. Open SQL Editor and run the complete `supabase/schema.sql` file.
3. In Supabase Authentication > URL Configuration, set Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to Redirect URLs.
4. Copy Project URL and anon/public key to `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Set `SUPABASE_SERVICE_ROLE_KEY` only for trusted server-side webhook persistence. Never expose it in client code.
6. Set `GENZ_ADMIN_EMAILS` to the exact email address allowed to open the platform admin page.
7. Restart the dev server after changing `.env.local`.
8. Sign up using `/signup`. The database trigger creates a profile, workspace and owner membership automatically.

If an account existed before the trigger was installed, create its workspace/membership with a trusted SQL operation or sign up a fresh test account after the schema is installed.

## Meta setup

1. Register at https://developers.facebook.com/.
2. Create a Meta app and add the WhatsApp product.
3. Configure `META_WEBHOOK_VERIFY_TOKEN` and `META_APP_SECRET` in `.env.local`.
4. Set the webhook callback URL to `https://YOUR_PUBLIC_DOMAIN/api/webhook`; subscribe to the required WhatsApp webhook fields.
5. Complete Meta Business verification, App Review, Access Verification and Tech Provider onboarding before enabling client self-service Embedded Signup.
6. Do not paste Meta access tokens into browser code, public environment variables, chat messages or source control.

Official docs: https://developers.facebook.com/docs/whatsapp/cloud-api/

## Notes
- Contact creation requires an explicit opt-in confirmation and international phone format (example: `+919876543210`).
- Campaigns currently save drafts only. There is no bulk send action in this build.
- Webhook POST validates `X-Hub-Signature-256`; when service-role credentials are configured, verified change events are stored in `webhook_events`. Message normalization and conversation creation are not yet implemented.
- Free hosting and database tiers have usage limits. Meta messaging fees may apply.
- Deploy to Vercel or another Node-compatible host. Do not use static GitHub Pages hosting because API routes need a server runtime.
