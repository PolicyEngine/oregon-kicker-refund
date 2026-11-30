import { createRequire } from "node:module";
import type { NextConfig } from "next";
import { afterEach, expect, it, vi } from "vitest";

const requireConfig = createRequire(import.meta.url);
const configPath = requireConfig.resolve("../next.config.js");
const publicPath = "/us/oregon-kicker-refund";
const publicUrl = `https://www.policyengine.org${publicPath}`;
const has = [
  {
    type: "header",
    key: "x-forwarded-host",
    value: "oregon-kicker-refund\\.vercel\\.app",
  },
];

afterEach(() => {
  vi.unstubAllEnvs();
  delete requireConfig.cache[configPath];
});

it.each([
  { mode: "the default base path", env: undefined, basePath: publicPath },
  { mode: "an empty base path", env: "", basePath: undefined },
])("loads the direct-host redirects with $mode", async ({ env, basePath }) => {
  vi.stubEnv("NEXT_PUBLIC_BASE_PATH", env);
  const config: NextConfig = requireConfig(configPath);

  expect(config.basePath).toBe(basePath);
  expect(await config.redirects?.()).toEqual([
    { source: "/", basePath: false, has, destination: publicUrl, permanent: true },
    { source: "/", has, destination: publicUrl, permanent: true },
    {
      source: "/:path*",
      has,
      destination: `${publicUrl}/:path*`,
      permanent: true,
    },
  ]);
});
