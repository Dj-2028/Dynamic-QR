# Frontend Specification --- Dynamic QR System

## 1. Frontend Goal

Build a premium, responsive QR management dashboard that allows users to
create, preview, download, and manage Static and Dynamic QR Codes.

The frontend must be usable in Arena and should communicate with a
separate Node/Express backend through REST APIs.

------------------------------------------------------------------------

## 2. Recommended Stack

-   React
-   Vite
-   TypeScript
-   Tailwind CSS
-   shadcn/ui
-   React Router
-   TanStack Query
-   React Hook Form
-   Zod
-   Lucide Icons
-   QR code generation library

Do not place MongoDB credentials or backend secrets in the frontend.

------------------------------------------------------------------------

## 3. Pages

### `/`

Landing page.

Sections: - Hero - Static vs Dynamic explanation - Feature overview -
How it works - CTA - Footer

CTA:

`Create your first QR`

### `/login`

Login form: - Email - Password - Login button - Register link

### `/register`

Registration: - Name - Email - Password - Confirm password

### `/dashboard`

Main dashboard.

Display: - Total QR codes - Dynamic QR count - Static QR count - Total
scans - Recent QR codes

Primary CTA:

`Create QR`

### `/qr/new`

QR creation page.

Fields: - QR name - Destination URL - Type selector: Static / Dynamic -
Optional description

Show live QR preview.

Buttons: - Generate - Cancel

### `/qr/:id`

QR detail page.

Display: - QR preview - QR name - Type - Current destination - Created
date - Updated date - Scan count

Actions: - Edit destination - Download PNG - Download SVG - Disable -
Delete

### `/qr/:id/analytics`

Analytics: - Total scans - Scans over time - Device breakdown - Browser
breakdown - OS breakdown - Geographic data if available

------------------------------------------------------------------------

## 4. QR Creation UX

Use a two-column layout on desktop:

Left: - Form

Right: - Live QR preview

When Dynamic is selected, show a small explanation:

`Your QR contains a permanent redirect link, so you can change the destination later without reprinting the QR.`

When Static is selected:

`The destination URL is stored directly inside the QR and cannot be changed later.`

------------------------------------------------------------------------

## 5. QR Preview

Dynamic QR example:

`https://qr.example.com/r/a8F92kLm`

The frontend should receive the generated QR information from the
backend after creation.

For static QR, the frontend can generate the QR directly from the
destination URL.

For dynamic QR, the frontend should generate the visual QR using the
redirect URL returned by the backend.

------------------------------------------------------------------------

## 6. API Client

Create:

`src/lib/api.ts`

Responsibilities: - Base URL configuration - Authentication headers -
GET/POST/PATCH/DELETE helpers - Centralized error handling

Environment variable:

`VITE_API_BASE_URL`

Example:

`VITE_API_BASE_URL=https://api.example.com`

Never put: - MongoDB URI - JWT secret - Backend private keys

in VITE variables.

------------------------------------------------------------------------

## 7. Suggested Folder Structure

``` text
src/
├── components/
│   ├── qr/
│   │   ├── QRPreview.tsx
│   │   ├── QRTypeSelector.tsx
│   │   ├── QRCard.tsx
│   │   └── QRDownloadButtons.tsx
│   ├── dashboard/
│   └── ui/
├── pages/
│   ├── Landing.tsx
│   ├── Login.tsx
│   ├── Register.tsx
│   ├── Dashboard.tsx
│   ├── CreateQR.tsx
│   ├── QRDetails.tsx
│   └── QRAnalytics.tsx
├── hooks/
├── lib/
│   ├── api.ts
│   ├── auth.ts
│   └── qr.ts
├── types/
├── routes/
├── App.tsx
└── main.tsx
```

------------------------------------------------------------------------

## 8. State Management

Use TanStack Query for server state.

Important queries:

-   `qr-list`
-   `qr-detail`
-   `qr-analytics`
-   `current-user`

Mutations: - create QR - update QR - delete QR - enable QR - disable QR

------------------------------------------------------------------------

## 9. UI Design

Style direction:

-   Premium
-   Minimal
-   Modern
-   Technical
-   Professional
-   Spacious
-   Responsive

Avoid: - Neon - Excessive gradients - Excessive glassmorphism -
Cartoon-style graphics - Overly decorative UI

Recommended palette:

-   Deep navy
-   White/off-white
-   Slate
-   Subtle green accent

The QR itself must have high contrast and maintain a quiet zone.

------------------------------------------------------------------------

## 10. Error States

Handle: - Invalid URL - QR creation failure - Authentication failure -
Network error - QR not found - QR disabled - Unauthorized access -
Backend unavailable

Never show raw backend stack traces to users.

------------------------------------------------------------------------

## 11. Responsive Requirements

Desktop: - Sidebar dashboard - Two-column QR creation

Tablet: - Collapsible sidebar - Stacked forms where required

Mobile: - Bottom or compact navigation - Full-width QR preview -
Touch-friendly controls - Download actions clearly visible

------------------------------------------------------------------------

## 12. Arena Implementation

Arena can be used to generate the frontend.

The generated frontend should be structured so that backend API URLs can
later be configured using:

`VITE_API_BASE_URL`

For an initial prototype, mock API data may be used.

For production, replace mocks with REST API calls to the Node/Express
backend.
