import { describe, expect, test } from "bun:test";

import { siteOrigin } from "./site-url";

describe("siteOrigin", () => {
  test("uses NEXT_PUBLIC_APP_URL and trims trailing slashes", () => {
    expect(
      siteOrigin({
        NEXT_PUBLIC_APP_URL: "https://tecverde.example.edu.mx///",
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "tecverde.vercel.app",
      }),
    ).toBe("https://tecverde.example.edu.mx");
  });

  test("falls through when NEXT_PUBLIC_APP_URL is empty or whitespace", () => {
    expect(
      siteOrigin({
        NEXT_PUBLIC_APP_URL: "   ",
        VERCEL_URL: "preview-123.vercel.app",
      }),
    ).toBe("https://preview-123.vercel.app");
  });

  test("uses VERCEL_PROJECT_PRODUCTION_URL in production when NEXT_PUBLIC_APP_URL is unset", () => {
    expect(
      siteOrigin({
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "tecverde.vercel.app",
        VERCEL_URL: "deploy-abc.vercel.app",
      }),
    ).toBe("https://tecverde.vercel.app");
  });

  test("uses VERCEL_URL for preview deployments", () => {
    expect(
      siteOrigin({
        VERCEL_ENV: "preview",
        VERCEL_PROJECT_PRODUCTION_URL: "tecverde.vercel.app",
        VERCEL_URL: "deploy-abc.vercel.app",
      }),
    ).toBe("https://deploy-abc.vercel.app");
  });

  test("defaults to localhost when env is empty", () => {
    expect(siteOrigin({})).toBe("http://localhost:3000");
  });
});
