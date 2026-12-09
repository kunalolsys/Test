# JSA CRM Backend

Modular Node.js 20+, Express 4 and MongoDB/Mongoose REST API.

## Setup

1. Install Node.js 20+ and MongoDB. Transactions require MongoDB replica set; single-document operations work without one.
2. `cp .env.example .env` (Windows PowerShell: `Copy-Item .env.example .env`).
3. Set strong, unique JWT secrets and a strong Super Admin password. Configure SMTP/Telegram if needed.
4. `npm install`
5. `npm run seed`
6. `npm run dev`

API base: `http://localhost:5000/api/v1`

## Authentication

- `POST /auth/login` body `{ "email": "...", "password": "..." }`
- `POST /auth/refresh-token` uses HttpOnly refresh cookie (or body `refreshToken`)
- `POST /auth/logout`
- `POST /auth/forgot-password` body `{ "email": "..." }`
- `POST /auth/reset-password` body `{ "token": "...", "password": "..." }`
- `POST /auth/change-password` authenticated body `{ "currentPassword": "...", "password": "..." }`
- `GET /auth/me` authenticated

Use `Authorization: Bearer <accessToken>` for protected APIs. Refresh tokens are stored hashed in Session. Reset tokens are single-use, hashed and expire after 15 minutes. Login throttling is applied globally; per-account lockout activates after five failed attempts.

## Main APIs

- `/sales-agents`
- `/permissions`, `/roles`, `/tags`, `/categories`, `/business-categories`
- `/leads`, `/leads/next-code`, `/leads/import`, `/leads/import/template`
- `/reports/filter`, `/reports/export`, `/reports/due-payments`
- `/audit-logs`

All deletes are soft deletes. Master and user records include deletion metadata. Audit logs are separate from technical logs. Super Admin bypasses permission checks.

## Import template

Upload multipart form-data with key `file` and CSV/XLSX. Required columns: `whatsappNumber`, `designation`. Other supported sample columns: `businessOwnerName`, `email`, `mobileNumber`, `companyName`, `source`.

## SMTP and Telegram

SMTP uses Nodemailer. Telegram uses Bot API. Both are optional and independently enabled. Notification delivery is best-effort and logged. Configure values in `.env`.

## Indexing and operations

Important query indexes are declared on User, Lead, Session and AuditLog schemas. In production, create indexes via controlled deployment (`Model.syncIndexes()` after review) rather than enabling Mongoose autoIndex. Use `explain('executionStats')` on report/list query shapes and monitor `totalKeysExamined`, `totalDocsExamined`, and execution time. Avoid unbounded exports; current export caps at 10,000 rows.

## Security notes / production checklist

- Set `NODE_ENV=production`, HTTPS, secure cookies and explicit CORS origins.
- Use separate secrets per environment; never commit `.env`.
- Put API behind a reverse proxy/WAF and configure trusted proxy settings appropriately.
- Use MongoDB replica set for multi-document transactions.
- Add external durable queue (BullMQ/Redis) before high-volume imports/notifications. This starter intentionally does not pretend in-process notifications are a durable queue.
- Configure SMTP SPF/DKIM/DMARC and Telegram chat access.
- Back up MongoDB, test restore procedures, and monitor logs.
- Review data retention, privacy and access policies before production use.

## Known implementation boundaries

This delivery implements core CRM modules, authentication, reset flow, RBAC, soft-delete metadata, audit history, SMTP/Telegram notifications, import, reporting and health checks. It is a production-oriented foundation, not a security certification. Public registration is intentionally disabled; create users via authenticated Sales Agent API or seed. Email verification, per-device logout-all endpoint, job queue workers, object storage, ownership-scoped access and full Zod schemas for every domain endpoint are follow-on hardening tasks before a regulated/high-scale deployment.
