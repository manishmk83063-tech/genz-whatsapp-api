# GENZ WhatsApp API — implementation status

Updated: 2026-11-30

## Implemented in this source revision
- Premium responsive marketing page with signup/sign-in calls to action.
- Supabase email/password signup and login screens.
- Auth callback, sign-out endpoint and middleware session refresh.
- Dashboard route redirects unauthenticated users to sign in when Supabase is configured.
- Supabase schema for profiles, workspaces, memberships, WhatsApp account metadata, contacts, campaign drafts, messages and webhook events.
- Signup trigger creates a workspace and owner membership.
- Tenant-scoped contact list/create/delete APIs and UI; requires E.164 phone and opt-in confirmation.
- Tenant-scoped campaign draft list/create APIs and UI.
- Workspace dashboard counts.
- Server-only email allowlist gate for the admin page.
- Meta webhook GET challenge verification and POST HMAC SHA-256 signature validation.
- Health endpoint reports configuration booleans only, not secrets.

## Not yet implemented / not production-ready
- Meta Embedded Signup and OAuth token exchange.
- Encrypted per-client access-token vault and token rotation.
- Full inbound webhook normalization into contacts/conversations/messages.
- Live Team Inbox UI and outbound session replies.
- Campaign audience selection, worker queue, retries, idempotency, throttling and actual campaign sending.
- Template sync/management from Meta.
- AI chatbot/workflow builder.
- Billing, subscription enforcement, tenant administration and audit trail.
- End-to-end testing, deployment and security review.

Do not onboard paying clients or enable production messaging until the missing controls and Meta approvals are completed.
