import { describe, expect, it } from "vitest";

import { isProtectedPath } from "./protected-path";

describe("isProtectedPath", () => {
  it.each(["/settings", "/settings/x", "/saved", "/saved/abc"])("%s는 로그인이 필요하다", (path) => {
    expect(isProtectedPath(path)).toBe(true);
  });

  it.each(["/", "/auth/login", "/savedx", "/settingsx", "/api/convert"])("%s는 로그인이 필요 없다", (path) => {
    expect(isProtectedPath(path)).toBe(false);
  });
});
