# FlowQR — Dynamic & Static QR Code Platform

An enterprise-ready Dynamic QR Code management platform inspired by Hovercode, built with React, Vite, Tailwind CSS, Node.js, Express, and Supabase.

> **One QR. Endless updates.**
> Generate once. Update anytime. Keep the printed QR image permanent.

---

## Architecture Overview

- **Dynamic QR Codes:** The visual QR encodes a permanent short redirect link:  
  `https://yourdomain.com/r/:code`  
  When scanned, the server resolves `:code`, records device/browser/OS analytics asynchronously, and responds with an instant `302 Found` to the current destination. Updating the destination from the dashboard requires zero reprinting.
- **Static QR Codes:** The destination URL is stored directly in the QR image itself. Works without servers and offline.
- **Security:**
  - JWT authentication stored in secure `HttpOnly`, `SameSite` cookies.
  - Ownership validation on all mutation/fetch endpoints.
  - Strict URL protocol validation (only `http:` and `https:`) preventing open redirect loops.
  - Independent rate-limiting layers for Authentication, Creation, APIs, and Redirects.
  - Privacy-preserving analytics (no raw IPs exposed).
  - Clean error states: scanners for disabled/missing QRs receive a branded status page instead of raw JSON or server errors.

---

## Directory Structure

```text
Review/
├── Skills/          # Specifications (PRD, backend, frontend, product text)
├── server/          # Express + TypeScript + Mongoose + Zod + Vitest
│   ├── src/
│   │   ├── config/      # Environment and Supabase client (w/ in-memory fallback)
│   │   ├── controllers/ # Auth, QR, Redirect, Analytics
│   │   ├── middleware/  # JWT auth, rate limiting, error handler
│   │   ├── models/      # User, QRCode, Scan types & Supabase helpers
│   │   ├── routes/      # REST API & redirect routes
│   │   ├── services/    # Business logic & aggregation
│   │   └── utils/       # URL validation, response formatting, status page
│   ├── supabase/        # SQL schema to run in Supabase SQL Editor
│   └── src/__tests__/   # Integration tests covering 12 acceptance criteria
└── client/          # React + Vite + TypeScript + Tailwind CSS
    ├── src/
    │   ├── components/  # Layout, QRPreview, QRTypeSelector, QRCard, Dialogs
    │   ├── hooks/       # TanStack Query & util hooks
    │   ├── lib/         # API client, QR generator (SVG/PNG), auth context
    │   ├── pages/       # Landing, Login, Register, Dashboard, QRList, CreateQR, QRDetails, QRAnalytics
    │   └── types/       # Shared types
```

---

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm (v9+)

### 1. Backend Setup

```bash
cd server
npm install

# Copy environment template
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
NODE_ENV=development
SUPABASE_URL= # Leave blank in development for automatic in-memory store, or paste your Supabase Project URL
SUPABASE_SERVICE_ROLE_KEY= # Paste your Supabase service_role key
JWT_SECRET=your_32_character_minimum_random_secret_string
FRONTEND_URL=http://localhost:5173
QR_BASE_URL=http://localhost:5000/r
```

If using Supabase, run [schema.sql](file:///c:/Users/Diksha%20Jain/Documents/Review/server/supabase/schema.sql) once in your Supabase project's **SQL Editor** to create the `users`, `qr_codes`, and `scans` tables and the `record_qr_scan` function.

Run tests:
```bash
npm test
```

Start the server:
```bash
npm run dev
```

The API will listen at `http://localhost:5000` with the redirect endpoint at `http://localhost:5000/r/:code`.

### 2. Frontend Setup

```bash
cd ../client
npm install

# Copy environment template
cp .env.example .env
```

Start the frontend dev server:
```bash
npm run dev
```

Visit `http://localhost:5173` in your browser.

---

## Testing & Acceptance Criteria Verification

The backend includes a comprehensive suite of automated integration tests in [api.test.ts](file:///c:/Users/Diksha%20Jain/Documents/Review/server/src/__tests__/api.test.ts) covering:
1. Static QR creation & direct encoding
2. Dynamic QR creation & unique code generation
3. Scans resolving via `302 Found` redirects
4. Real-time destination updates without changing the redirect URL
5. Scan count increments and device/browser/OS breakdown analytics
6. Disable / enable toggle rendering proper branded notice for scanners
7. Cross-user authorization isolation (404 on unowned records)
8. Strict URL validation preventing script injection or redirect loops
9. Search, filtering, and stats aggregation
