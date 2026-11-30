import { describe, expect, test } from "bun:test";
import { v7 } from "uuid";

import { DRAFT_LIFETIME_MS, issueDraftToken, readDraftToken } from "./draft-token";
import { publicSubmissionsEnabled } from "./submissions";

const secret = "tx-test-draft-secret-with-no-production-access";

describe("draft tokens", () => {
  const draftId = v7();
  const now = 1_800_000_000_000;
  const token = issueDraftToken(secret, { draftId, scope: "report", deviceHash: "device-a" }, now);

  test("round-trips for the same scope and device before expiry", () => {
    expect(
      readDraftToken(secret, token, { scope: "report", deviceHash: "device-a" }, now + 1),
    ).toMatchObject({
      draftId,
      scope: "report",
      deviceHash: "device-a",
      exp: now + DRAFT_LIFETIME_MS,
    });
  });

  test("rejects expiry, another scope, another device, another secret and tampering", () => {
    const expected = { scope: "report", deviceHash: "device-a" } as const;
    expect(readDraftToken(secret, token, expected, now + DRAFT_LIFETIME_MS)).toBeUndefined();
    expect(readDraftToken(secret, token, { ...expected, scope: "pet" }, now)).toBeUndefined();
    expect(
      readDraftToken(secret, token, { ...expected, deviceHash: "device-b" }, now),
    ).toBeUndefined();
    expect(readDraftToken(`${secret}-other`, token, expected, now)).toBeUndefined();

    const [encoded, signature] = token.split(".");
    const forged = Buffer.from(
      JSON.stringify({
        ...JSON.parse(Buffer.from(encoded ?? "", "base64url").toString()),
        exp: now + 10 * DRAFT_LIFETIME_MS,
      }),
    ).toString("base64url");
    expect(readDraftToken(secret, `${forged}.${signature}`, expected, now)).toBeUndefined();
    expect(readDraftToken(secret, `${token}.extra`, expected, now)).toBeUndefined();
    expect(readDraftToken(secret, "", expected, now)).toBeUndefined();
  });
});

test("the kill switch closes public submissions only when set to false", () => {
  expect(publicSubmissionsEnabled({})).toBe(true);
  expect(publicSubmissionsEnabled({ PUBLIC_SUBMISSIONS_ENABLED: "true" })).toBe(true);
  expect(publicSubmissionsEnabled({ PUBLIC_SUBMISSIONS_ENABLED: "false" })).toBe(false);
});
