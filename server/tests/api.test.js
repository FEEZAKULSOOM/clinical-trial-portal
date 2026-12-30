import { describe, it } from "node:test";
import assert from "node:assert/strict";
import "dotenv/config";

const BASE_URL = process.env.TEST_API_URL || "http://localhost:5000";
const INVESTIGATOR_EMAIL = "investigator@aura.com";

describe("AURA API Smoke Suite", () => {
  it("GET /health returns 200 healthy", async () => {
    const res = await fetch(`${BASE_URL}/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "healthy");
  });

  it("GET /api/unknown-route returns 404 NOT_FOUND JSON", async () => {
    const res = await fetch(`${BASE_URL}/api/unknown-route`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.error, "NOT_FOUND");
  });

  it("GET /api/audit-logs without authentication returns 401", async () => {
    const res = await fetch(`${BASE_URL}/api/audit-logs`);
    assert.equal(res.status, 401);
  });

  it("POST /api/auth/login with invalid password returns 401", async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: INVESTIGATOR_EMAIL,
        password: "wrong_password_123",
      }),
    });
    assert.equal(res.status, 401);
  });

  it("INVESTIGATOR role receives 403 Forbidden on PUT /api/config", async () => {
    const password = process.env.SEED_INVESTIGATOR_PASSWORD;
    assert.ok(password, "Set SEED_INVESTIGATOR_PASSWORD to the local investigator password");

    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: INVESTIGATOR_EMAIL,
        password,
      }),
    });
    assert.equal(loginRes.status, 200);
    const cookie = loginRes.headers.get("set-cookie");
    assert.ok(cookie, "Expected httpOnly session cookie on login");

    const configRes = await fetch(`${BASE_URL}/api/config`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookie,
      },
      body: JSON.stringify({ siteFrozen: true }),
    });
    assert.equal(configRes.status, 403);
  });

  it("ADMIN role can authenticate and read /api/auth/me", async () => {
    const password = process.env.SEED_ADMIN_PASSWORD;
    assert.ok(password, "Set SEED_ADMIN_PASSWORD to the local administrator password");

    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "administrator@aura.com",
        password,
      }),
    });
    assert.equal(loginRes.status, 200);
    const cookie = loginRes.headers.get("set-cookie");

    const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Cookie: cookie },
    });
    assert.equal(meRes.status, 200);
    const meBody = await meRes.json();
    assert.equal(meBody.user.role, "ADMIN");
  });
});
