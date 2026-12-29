# Dynamic QR System --- Product Requirements Document

## 1. Product Overview

Build a web-based QR management platform inspired by services such as
Hovercode. The platform must support both Static QR Codes and Dynamic QR
Codes.

The primary product capability is Dynamic QR Codes: the QR image remains
unchanged while the destination URL can be updated later from the
dashboard.

### Core concept

A Dynamic QR must never encode the final destination directly.

Example:

`https://qr.example.com/r/a8F92kLm`

The backend resolves `a8F92kLm` to the current destination URL stored in
MongoDB and redirects the scanner.

If the destination changes, only the database record changes. The
printed QR remains valid.

------------------------------------------------------------------------

## 2. Goals

### Primary goals

-   Generate static QR codes.
-   Generate dynamic QR codes.
-   Allow users to change a dynamic QR destination without regenerating
    the QR.
-   Provide downloadable PNG and SVG QR files.
-   Provide a dashboard for managing QR codes.
-   Track scan counts.
-   Provide a clean, premium, modern UI.
-   Make the system production-ready and extensible.

### Secondary goals

-   QR naming and organization.
-   QR status: active/disabled.
-   Scan history.
-   Basic device/browser analytics.
-   Custom QR branding in future versions.
-   Custom domain support in future versions.
-   Authentication and multi-user support.

------------------------------------------------------------------------

## 3. User Types

### Visitor / Scanner

A person scanning a QR code.

They should be redirected automatically to the current destination.

### Registered User

A user who creates and manages QR codes.

They can: - Create QR codes. - Edit dynamic destinations. - View QR
details. - Download QR files. - View scan analytics. - Disable/delete QR
codes.

### Admin

Future role with platform-level management capabilities.

------------------------------------------------------------------------

## 4. QR Types

### Static QR

The final URL is encoded directly into the QR.

Example:

`https://example.com/menu`

Properties: - Destination cannot be changed through the platform. - No
redirect backend is required for scanning. - Basic generation can work
client-side.

### Dynamic QR

The QR encodes a platform redirect URL.

Example:

`https://qr.example.com/r/a8F92kLm`

Database:

`a8F92kLm -> https://example.com/menu`

When edited:

`a8F92kLm -> https://example.com/new-menu`

The QR image remains unchanged.

------------------------------------------------------------------------

## 5. Functional Requirements

### FR-01 QR Creation

User can create a QR by entering: - QR name - Destination URL - QR
type - Optional description

The system validates the URL before creation.

### FR-02 Dynamic QR Creation

When Dynamic is selected: 1. Generate a cryptographically/randomly
strong unique slug. 2. Store the destination in MongoDB. 3. Generate a
QR encoding the redirect URL. 4. Display the QR. 5. Save the QR
configuration.

### FR-03 URL Editing

User can edit the destination URL of an existing Dynamic QR.

The system updates the database record only.

The QR image itself does not need to change.

### FR-04 QR Download

Allow: - PNG download - SVG download

Future: - PDF - Print-ready formats

### FR-05 Redirect

Endpoint:

`GET /r/:code`

The backend: 1. Finds the QR by code. 2. Checks whether it is active. 3.
Records scan information. 4. Redirects to the current destination URL.

Use an HTTP 302 redirect by default.

### FR-06 Scan Analytics

Track: - Total scans - Timestamp - User agent - Device category -
Browser - Operating system - Referrer when available - IP-derived
location only if implemented in a privacy-compliant manner

Do not expose raw IP addresses to ordinary users.

### FR-07 Dashboard

Dashboard should show: - Total QR codes - Active QR codes - Total
scans - Recent QR codes - Recent scans - QR status

### FR-08 QR Management

User can: - Search QR codes. - Filter by static/dynamic. - Open QR
details. - Edit dynamic destination. - Download QR. - Disable/enable
dynamic QR. - Delete QR.

------------------------------------------------------------------------

## 6. Non-Functional Requirements

### Security

-   Authentication required for management APIs.
-   Users can only access their own QR records.
-   Validate destination URLs.
-   Prevent open redirect abuse where appropriate.
-   Rate-limit redirect and creation endpoints.
-   Protect mutation endpoints with authentication.
-   Store secrets only in environment variables.
-   Never expose MongoDB credentials to frontend code.

### Performance

Redirect endpoint should be lightweight and fast.

Recommended flow:

`Scanner -> Redirect API -> MongoDB lookup -> 302`

For scale, add Redis/cache later.

### Reliability

A QR should continue working as long as: - The QR record exists. - The
QR is active. - The redirect domain is operational.

------------------------------------------------------------------------

## 7. Suggested Technology Stack

### Frontend

-   React
-   Vite
-   TypeScript
-   Tailwind CSS
-   shadcn/ui
-   React Router
-   QR generation library

### Backend

-   Node.js
-   Express
-   TypeScript
-   MongoDB
-   Mongoose
-   JWT authentication
-   Zod/Joi validation

### Deployment

Frontend: - Vercel

Backend: - Render / Railway / Fly.io / similar

Database: - MongoDB Atlas

Redirect domain: - `qr.yourdomain.com`

------------------------------------------------------------------------

## 8. Core Data Model

### User

-   `_id`
-   `name`
-   `email`
-   `passwordHash`
-   `createdAt`
-   `updatedAt`

### QRCode

-   `_id`
-   `userId`
-   `name`
-   `code`
-   `type`
-   `destinationUrl`
-   `description`
-   `status`
-   `scanCount`
-   `createdAt`
-   `updatedAt`

### Scan

-   `_id`
-   `qrId`
-   `timestamp`
-   `userAgent`
-   `deviceType`
-   `browser`
-   `os`
-   `country` (optional)
-   `city` (optional)
-   `referrer` (optional)

------------------------------------------------------------------------

## 9. API Requirements

### Authentication

`POST /api/auth/register`

`POST /api/auth/login`

`GET /api/auth/me`

### QR Management

`POST /api/qr`

`GET /api/qr`

`GET /api/qr/:id`

`PATCH /api/qr/:id`

`DELETE /api/qr/:id`

`POST /api/qr/:id/disable`

`POST /api/qr/:id/enable`

### Redirect

`GET /r/:code`

### Analytics

`GET /api/qr/:id/analytics`

------------------------------------------------------------------------

## 10. Acceptance Criteria

The MVP is complete when:

1.  A user can create a Static QR.
2.  A user can create a Dynamic QR.
3.  A Dynamic QR scans successfully.
4.  The scanner is redirected to the stored URL.
5.  The user can change the URL.
6.  The same QR image redirects to the new URL after the update.
7.  QR PNG/SVG downloads work.
8.  Scan count increments.
9.  Users cannot modify another user's QR codes.
10. Invalid/disabled QR codes show a proper error page.
11. Secrets are not present in frontend source code.
12. The system can be deployed independently as frontend, backend, and
    database.

------------------------------------------------------------------------

## 11. Future Roadmap

### V2

-   Custom colors/logo
-   QR templates
-   Scan charts
-   Geographic analytics
-   Bulk QR generation
-   CSV import/export

### V3

-   Custom domains
-   Teams/workspaces
-   Subscription plans
-   API access
-   White-label QR platform
-   QR folders/tags
-   A/B destination routing
-   Password-protected QR destinations
-   Expiry dates
-   Smart redirects by device
