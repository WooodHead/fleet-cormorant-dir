import assert from "node:assert/strict";
import { test } from "node:test";
import { createApi } from "../src/worker/api";

test("health endpoint returns catalog metadata", async () => {
  const api = createApi();
  const res = await api.request("https://fleetcormorant.windseed.app/api/health");
  assert.equal(res.status, 200);
  const body = (await res.json()) as { ok: boolean; productId: string; count: number; priced: number };
  assert.equal(body.ok, true);
  assert.equal(body.productId, "fleet-cormorant-dir");
  assert.ok(body.count >= 150);
  assert.ok(body.priced >= 60);
});

test("pro workbook requires valid auth cookie", async () => {
  const api = createApi();
  const res = await api.request("https://fleetcormorant.windseed.app/api/export/workbook?mode=pro");
  assert.equal(res.status, 401);
});

test("cross-origin mutation is rejected with 403", async () => {
  const api = createApi();
  const res = await api.request("https://fleetcormorant.windseed.app/api/account/logout", {
    method: "POST",
    headers: { Origin: "https://evil.example" },
  });
  assert.equal(res.status, 403);
});

test("same-origin empty sign-out request does not return 415", async () => {
  const api = createApi();
  const res = await api.request("https://fleetcormorant.windseed.app/api/account/logout", {
    method: "POST",
    headers: { Origin: "https://fleetcormorant.windseed.app" },
  });
  assert.notEqual(res.status, 415);
  assert.ok(res.status < 500);
});
