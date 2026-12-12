import { describe, it, expect } from "vitest";
import { safeNext } from "@/lib/safe-next";

describe("safeNext", () => {
  it("keeps a path on this site, with its query and hash", () => {
    expect(safeNext("/account", "/")).toBe("/account");
    expect(safeNext("/learn/os?edition=full#ch2", "/")).toBe("/learn/os?edition=full#ch2");
  });

  it("falls back for anything that could reach another host", () => {
    for (const bad of [null, undefined, "", "account", "@evil.com", "//evil.com", "/\\evil.com", "https://evil.com", "/\t/evil.com", "/\n/evil.com", "javascript:alert(1)"]) {
      expect(safeNext(bad, "/account"), String(bad)).toBe("/account");
    }
  });

  it("never lets the callback's redirect change host", () => {
    const base = "https://binarysemaphore.com";
    for (const next of ["@evil.com", "//evil.com", "/\\evil.com", "/ok", "/../../x"]) {
      expect(new URL(`${base}${safeNext(next, "/account")}`).host).toBe("binarysemaphore.com");
    }
  });
});
