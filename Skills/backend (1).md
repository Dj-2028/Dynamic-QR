# Backend Specification --- Dynamic QR System

## 1. Backend Goal

The backend is responsible for the functionality that makes Dynamic QR
Codes actually dynamic.

The backend must: - Store QR destinations. - Generate unique QR redirect
codes. - Resolve redirect codes. - Update destinations. - Track scans. -
Authenticate users. - Authorize QR ownership.

------------------------------------------------------------------------

## 2. Technology

-   Node.js
-   Express
-   TypeScript
-   MongoDB Atlas
-   Mongoose
-   JWT
-   bcrypt/argon2
-   Zod
-   Helmet
-   CORS
-   express-rate-limit

Optional: - Redis for high-volume caching - GeoIP service for
approximate location analytics

------------------------------------------------------------------------

## 3. Environment Variables

``` env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_long_random_secret

FRONTEND_URL=http://localhost:5173

QR_BASE_URL=http://localhost:5000/r
```

Production:

``` env
QR_BASE_URL=https://qr.yourdomain.com/r
```

Never expose these values to the frontend.

------------------------------------------------------------------------

## 4. Database Models

### User

``` ts
{
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### QRCode

``` ts
{
  userId: ObjectId;
  name: string;
  code: string;
  type: "static" | "dynamic";
  destinationUrl: string;
  description?: string;
  status: "active" | "disabled";
  scanCount: number;
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes:

-   `userId`
-   `code` unique
-   `createdAt`

### Scan

``` ts
{
  qrId: ObjectId;
  timestamp: Date;
  userAgent?: string;
  deviceType?: string;
  browser?: string;
  os?: string;
  country?: string;
  city?: string;
  referrer?: string;
}
```

Indexes:

-   `qrId`
-   `timestamp`

------------------------------------------------------------------------

## 5. Dynamic QR Creation

Endpoint:

`POST /api/qr`

Request:

``` json
{
  "name": "Restaurant Menu",
  "type": "dynamic",
  "destinationUrl": "https://example.com/menu"
}
```

Backend:

1.  Authenticate user.
2.  Validate URL.
3.  Generate unique code.
4.  Store QR document.
5.  Build redirect URL.
6.  Return QR data.

Response:

``` json
{
  "id": "qr_document_id",
  "name": "Restaurant Menu",
  "type": "dynamic",
  "destinationUrl": "https://example.com/menu",
  "redirectUrl": "https://qr.example.com/r/a8F92kLm",
  "code": "a8F92kLm"
}
```

The frontend uses `redirectUrl` to generate the QR image.

------------------------------------------------------------------------

## 6. Redirect Endpoint

Endpoint:

`GET /r/:code`

Example:

`GET https://qr.example.com/r/a8F92kLm`

Flow:

``` text
Receive code
     ↓
Find QR by code
     ↓
Does it exist?
     ↓
Is it active?
     ↓
Record scan
     ↓
302 redirect
     ↓
destinationUrl
```

Example:

``` ts
app.get("/r/:code", async (req, res) => {
  const qr = await QRCode.findOne({
    code: req.params.code,
    status: "active"
  });

  if (!qr) {
    return res.status(404).send("QR code not found or disabled");
  }

  await Scan.create({
    qrId: qr._id,
    timestamp: new Date(),
    userAgent: req.get("user-agent"),
    referrer: req.get("referer")
  });

  await QRCode.updateOne(
    { _id: qr._id },
    { $inc: { scanCount: 1 } }
  );

  return res.redirect(302, qr.destinationUrl);
});
```

For high traffic, scan recording should be made asynchronous or queued
so that analytics does not significantly delay redirects.

------------------------------------------------------------------------

## 7. Update Destination

Endpoint:

`PATCH /api/qr/:id`

Request:

``` json
{
  "destinationUrl": "https://example.com/new-menu"
}
```

Backend must: 1. Authenticate. 2. Find QR. 3. Verify ownership. 4.
Verify type is dynamic. 5. Validate URL. 6. Update destination. 7.
Return updated QR.

The QR redirect URL remains unchanged.

------------------------------------------------------------------------

## 8. Static QR

Static QR codes do not need backend redirects.

The frontend can encode:

`https://example.com/menu`

directly into the QR.

However, the platform can still store the static QR metadata if users
want a dashboard/history.

------------------------------------------------------------------------

## 9. Authentication

Use JWT authentication.

Flow:

``` text
Register
  ↓
Hash password
  ↓
Store user
  ↓
Login
  ↓
Verify password
  ↓
Issue JWT
  ↓
Frontend stores token securely
  ↓
Protected API requests
```

For a production web app, prefer secure HttpOnly cookies over exposing
long-lived tokens to JavaScript.

------------------------------------------------------------------------

## 10. Authorization

Every QR management request must verify:

``` text
authenticated user
       +
QR.userId === authenticatedUser.id
```

Never allow a user to edit a QR merely because they know its MongoDB ID.

------------------------------------------------------------------------

## 11. URL Validation

Only accept valid absolute HTTP/HTTPS URLs.

Reject: - `javascript:` - `data:` - malformed URLs - unsupported
protocols

Example:

``` ts
const url = new URL(destinationUrl);

if (!["http:", "https:"].includes(url.protocol)) {
  throw new Error("Only HTTP and HTTPS URLs are supported");
}
```

------------------------------------------------------------------------

## 12. Security

Implement: - Helmet - CORS allowlist - Rate limiting - Request
validation - Authentication - Authorization - Password hashing -
Environment secrets - Input sanitization - MongoDB query safety

Redirect endpoint should have its own rate limit strategy.

------------------------------------------------------------------------

## 13. API Response Format

Use a consistent structure:

``` json
{
  "success": true,
  "data": {},
  "message": "QR created successfully"
}
```

Errors:

``` json
{
  "success": false,
  "message": "QR code not found"
}
```

------------------------------------------------------------------------

## 14. Suggested Backend Folder Structure

``` text
server/
├── src/
│   ├── config/
│   │   └── db.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── qr.controller.ts
│   │   └── analytics.controller.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   ├── error.ts
│   │   └── rateLimit.ts
│   ├── models/
│   │   ├── User.ts
│   │   ├── QRCode.ts
│   │   └── Scan.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── qr.routes.ts
│   │   └── redirect.routes.ts
│   ├── services/
│   │   ├── qr.service.ts
│   │   └── analytics.service.ts
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── .env
├── .env.example
├── package.json
└── tsconfig.json
```

------------------------------------------------------------------------

## 15. Deployment

Recommended:

``` text
React/Arena Frontend
        ↓
Vercel
        ↓
Node/Express API
        ↓
Render/Railway
        ↓
MongoDB Atlas
```

Redirect domain:

``` text
qr.yourdomain.com
        ↓
Node/Express redirect endpoint
```

DNS should point the QR subdomain to the backend deployment according to
the chosen hosting provider.

------------------------------------------------------------------------

## 16. Production Optimization

At small scale:

`MongoDB lookup -> redirect`

At larger scale:

`Redis/cache -> MongoDB fallback -> redirect`

Keep redirect responses lightweight.

Do not perform expensive analytics processing synchronously before
redirecting.

------------------------------------------------------------------------

## 17. Backend Acceptance Tests

Test:

1.  Create dynamic QR.
2.  Scan redirect URL.
3.  Verify correct destination.
4.  Update destination.
5.  Scan the same redirect URL again.
6.  Verify it reaches the new destination.
7.  Verify QR image did not need regeneration.
8.  Disable QR.
9.  Verify disabled QR no longer redirects.
10. Verify one user cannot modify another user's QR.
11. Verify invalid URLs are rejected.
12. Verify scan analytics are recorded.
