import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  gmailComposeUrl,
  professionalEmail,
  profile,
  profileContactLinks,
  profileResume,
} from "./profile.ts";

test("email clients and Gmail compose share one canonical recipient", () => {
  assert.match(professionalEmail, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  assert.equal(profile.links.email, `mailto:${professionalEmail}`);
  const compose = new URL(gmailComposeUrl);
  assert.equal(compose.origin, "https://mail.google.com");
  assert.equal(compose.searchParams.get("to"), professionalEmail);
  assert.equal(compose.searchParams.get("view"), "cm");
});

test("professional social destinations are HTTPS and resume points to a real PDF", () => {
  for (const link of profileContactLinks.filter(
    (link) => !link.download && link.label !== "Email",
  )) {
    const url = new URL(link.href);
    assert.equal(url.protocol, "https:");
    assert.ok(!url.hostname.endsWith("example.com"));
  }
  const resume = profileContactLinks.find((link) => link.download);
  assert.equal(resume?.href, profileResume.href);
  const pdf = readFileSync(`public${profileResume.href}`);
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.ok(
    pdf.length > 10000,
    "resume must not regress to the old placeholder",
  );
});
