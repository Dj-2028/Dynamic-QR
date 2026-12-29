import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import type { Express } from "express";
import { createApp } from "../app.js";
import { connectDB, disconnectDB } from "../config/db.js";
import { clearMemoryUsers } from "../models/User.js";
import { clearMemoryQRData } from "../services/qr.service.js";
import { countScans } from "../services/analytics.service.js";

let app: Express;

const IPHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";

/** Waits for fire-and-forget scan recording to land. */
async function waitFor(fn: () => Promise<boolean>, timeoutMs = 3000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await fn()) return;
    await new Promise((r) => setTimeout(r, 25));
  }
  throw new Error("waitFor timed out");
}

async function registerAgent(email: string) {
  const agent = request.agent(app);
  const res = await agent.post("/api/auth/register").send({ name: "Test User", email, password: "password123" });
  expect(res.status).toBe(201);
  return agent;
}

function redirectPath(redirectUrl: string) {
  return new URL(redirectUrl).pathname; // e.g. /r/a8F92kLm
}

beforeAll(async () => {
  await connectDB();
  app = createApp();
});

afterAll(async () => {
  await disconnectDB();
});

beforeEach(async () => {
  clearMemoryUsers();
  clearMemoryQRData();
});

describe("Auth", () => {
  it("registers, reads /me via cookie, and rejects bad login", async () => {
    const agent = await registerAgent("a@example.com");
    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(200);
    expect(me.body.data.user.email).toBe("a@example.com");
    expect(me.body.data.user.passwordHash).toBeUndefined();

    const bad = await request(app).post("/api/auth/login").send({ email: "a@example.com", password: "wrong" });
    expect(bad.status).toBe(401);
    expect(bad.body.success).toBe(false);
  });

  it("requires auth for management APIs", async () => {
    const res = await request(app).get("/api/qr");
    expect(res.status).toBe(401);
  });
});

describe("Dynamic QR acceptance flow", () => {
  it("creates, redirects, updates, keeps the same QR, disables", async () => {
    const agent = await registerAgent("owner@example.com");

    // 1. Create dynamic QR
    const created = await agent
      .post("/api/qr")
      .send({ name: "Restaurant Menu", type: "dynamic", destinationUrl: "https://example.com/menu" });
    expect(created.status).toBe(201);
    expect(created.body.success).toBe(true);
    const qr = created.body.data;
    expect(qr.code).toMatch(/^[A-Za-z0-9]{8}$/);
    expect(qr.redirectUrl).toBe(`http://localhost:5000/r/${qr.code}`);
    expect(qr.qrContent).toBe(qr.redirectUrl);

    // 2-3. Scan → correct destination
    const scan1 = await request(app).get(redirectPath(qr.redirectUrl)).set("User-Agent", IPHONE_UA);
    expect(scan1.status).toBe(302);
    expect(scan1.headers.location).toBe("https://example.com/menu");

    // 4. Update destination
    const updated = await agent.patch(`/api/qr/${qr.id}`).send({ destinationUrl: "https://example.com/new-menu" });
    expect(updated.status).toBe(200);
    expect(updated.body.message).toBe("Destination updated successfully.");

    // 7. QR content unchanged (no regeneration needed)
    expect(updated.body.data.code).toBe(qr.code);
    expect(updated.body.data.qrContent).toBe(qr.qrContent);

    // 5-6. Same redirect URL → new destination
    const scan2 = await request(app).get(redirectPath(qr.redirectUrl));
    expect(scan2.status).toBe(302);
    expect(scan2.headers.location).toBe("https://example.com/new-menu");

    // 12. Scan analytics recorded
    await waitFor(async () => (await countScans(qr.id)) === 2);
    const analytics = await agent.get(`/api/qr/${qr.id}/analytics`);
    expect(analytics.status).toBe(200);
    expect(analytics.body.data.totalScans).toBe(2);
    expect(analytics.body.data.devices.find((d: { name: string }) => d.name === "mobile")?.value).toBe(1);
    expect(analytics.body.data.scansOverTime).toHaveLength(30);
    const detail = await agent.get(`/api/qr/${qr.id}`);
    expect(detail.body.data.scanCount).toBe(2);

    // 8-9. Disable → no redirect
    const disabled = await agent.post(`/api/qr/${qr.id}/disable`);
    expect(disabled.status).toBe(200);
    expect(disabled.body.data.status).toBe("disabled");
    const scan3 = await request(app).get(redirectPath(qr.redirectUrl));
    expect(scan3.status).toBe(410);
    expect(scan3.headers.location).toBeUndefined();
    expect(scan3.text).toContain("currently inactive");

    // Re-enable works
    await agent.post(`/api/qr/${qr.id}/enable`).expect(200);
    await request(app).get(redirectPath(qr.redirectUrl)).expect(302);
  });

  it("shows an error page for unknown codes", async () => {
    const res = await request(app).get("/r/doesNotExist1");
    expect(res.status).toBe(404);
    expect(res.headers["content-type"]).toContain("text/html");
    expect(res.text).toContain("could not be found");
  });
});

describe("Authorization", () => {
  it("prevents one user from reading or modifying another user's QR", async () => {
    const owner = await registerAgent("owner@example.com");
    const attacker = await registerAgent("attacker@example.com");

    const { body } = await owner
      .post("/api/qr")
      .send({ name: "Mine", type: "dynamic", destinationUrl: "https://example.com" });
    const id = body.data.id;

    await attacker.get(`/api/qr/${id}`).expect(404);
    await attacker.patch(`/api/qr/${id}`).send({ destinationUrl: "https://evil.example" }).expect(404);
    await attacker.post(`/api/qr/${id}/disable`).expect(404);
    await attacker.delete(`/api/qr/${id}`).expect(404);
    await attacker.get(`/api/qr/${id}/analytics`).expect(404);

    const list = await attacker.get("/api/qr");
    expect(list.body.data.items).toHaveLength(0);

    const still = await owner.get(`/api/qr/${id}`);
    expect(still.body.data.destinationUrl).toBe("https://example.com/");
    expect(still.body.data.status).toBe("active");
  });

  it("rejects attempts to overwrite protected fields", async () => {
    const agent = await registerAgent("owner@example.com");
    const { body } = await agent
      .post("/api/qr")
      .send({ name: "Mine", type: "dynamic", destinationUrl: "https://example.com" });
    const res = await agent.patch(`/api/qr/${body.data.id}`).send({ scanCount: 9999, code: "hijack" });
    expect(res.status).toBe(400);
  });
});

describe("URL validation", () => {
  it.each([
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "ftp://example.com/file",
    "not a url",
    "example.com",
    "",
    "https://user:pass@example.com",
    "http://localhost:5000/r/abcdefgh",
  ])("rejects %s", async (destinationUrl) => {
    const agent = await registerAgent("v@example.com");
    const res = await agent.post("/api/qr").send({ name: "Bad", type: "dynamic", destinationUrl });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("rejects invalid URLs on update", async () => {
    const agent = await registerAgent("v@example.com");
    const { body } = await agent
      .post("/api/qr")
      .send({ name: "Ok", type: "dynamic", destinationUrl: "https://example.com" });
    await agent.patch(`/api/qr/${body.data.id}`).send({ destinationUrl: "javascript:alert(1)" }).expect(400);
  });
});

describe("Static QR", () => {
  it("encodes the destination directly and cannot change destination", async () => {
    const agent = await registerAgent("s@example.com");
    const created = await agent
      .post("/api/qr")
      .send({ name: "Website", type: "static", destinationUrl: "https://example.com/about" });
    expect(created.status).toBe(201);
    expect(created.body.data.code).toBeNull();
    expect(created.body.data.redirectUrl).toBeNull();
    expect(created.body.data.qrContent).toBe("https://example.com/about");

    const id = created.body.data.id;
    await agent.patch(`/api/qr/${id}`).send({ destinationUrl: "https://example.com/x" }).expect(400);
    await agent.patch(`/api/qr/${id}`).send({ name: "Renamed" }).expect(200);
    await agent.post(`/api/qr/${id}/disable`).expect(400);

    // Multiple static QRs (no code) must not collide on the sparse unique index.
    await agent
      .post("/api/qr")
      .send({ name: "Second", type: "static", destinationUrl: "https://example.com/2" })
      .expect(201);
  });
});

describe("List, stats, delete", () => {
  it("searches, filters, reports stats and deletes with scans", async () => {
    const agent = await registerAgent("l@example.com");
    const d = await agent.post("/api/qr").send({ name: "Menu", type: "dynamic", destinationUrl: "https://a.com" });
    await agent.post("/api/qr").send({ name: "Poster", type: "static", destinationUrl: "https://b.com" });

    await request(app).get(redirectPath(d.body.data.redirectUrl)).expect(302);
    await waitFor(async () => (await countScans()) === 1);

    const search = await agent.get("/api/qr?search=men");
    expect(search.body.data.items.map((q: { name: string }) => q.name)).toEqual(["Menu"]);
    const filtered = await agent.get("/api/qr?type=static");
    expect(filtered.body.data.items).toHaveLength(1);

    const stats = await agent.get("/api/qr/stats");
    expect(stats.body.data).toMatchObject({ total: 2, dynamic: 1, static: 1, active: 2, totalScans: 1 });
    expect(stats.body.data.recentScans).toHaveLength(1);

    await agent.delete(`/api/qr/${d.body.data.id}`).expect(200);
    expect(await countScans()).toBe(0);
    await request(app).get(redirectPath(d.body.data.redirectUrl)).expect(404);
  });
});
