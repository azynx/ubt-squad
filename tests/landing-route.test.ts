import { test } from "node:test";
import assert from "node:assert/strict";
import { shouldShowPublicLanding } from "../src/components/landing/landingRoute";
const guest = {
  authenticated: false,
  profileError: null,
  activeTab: "dashboard",
  pathname: "/",
  search: "",
};
test("public landing is limited to guest home; protected tabs, invites, creators and Telegram retain app entry", () => {
  assert.equal(shouldShowPublicLanding(guest), true);
  assert.equal(
    shouldShowPublicLanding({ ...guest, authenticated: true }),
    false,
  );
  assert.equal(
    shouldShowPublicLanding({ ...guest, profileError: "profile setup failed" }),
    false,
  );
  for (const activeTab of [
    "courses",
    "flow",
    "mock_unt",
    "squad_story",
    "admin",
  ])
    assert.equal(shouldShowPublicLanding({ ...guest, activeTab }), false);
  for (const search of [
    "?tab=courses",
    "?tab=story",
    "?tab=flow",
    "?join=SQUAD",
    "?code=INVITE",
    "?u=ali",
    "?creator=ali",
  ])
    assert.equal(shouldShowPublicLanding({ ...guest, search }), false, search);
  assert.equal(
    shouldShowPublicLanding({ ...guest, pathname: "/u/ali" }),
    false,
  );
  assert.equal(
    shouldShowPublicLanding({ ...guest, telegramData: "verified-entry" }),
    false,
  );
});
