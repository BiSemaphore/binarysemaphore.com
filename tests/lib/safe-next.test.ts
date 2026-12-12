import { describe, it, expect } from "vitest";
import { safeNext } from "@/lib/safe-next";

describe("safeNext", () => {
  it("keeps a path on this site, with its query and hash", () => {
    expect(safeNext("/account", "/")).toBe("/account");
    expect(safeNext("/learn/os?edition=full#ch2", "/")).toBe("/learn/os?edition=full#ch2");
  });

  it("falls back for anything that could reach another host", () => {
    for (const bad of [null, undefined, "", "account", "@evil.com", "//evil.com", "/\\evil.com", "https://evil.com", "/\t/evil.com", "/\n/evil.com", "javascript:alert(1)", "/.//evil.com", "/%2e//evil.com", "/./\\evil.com", "/a/..//evil.com", ["/a", "/b"], 7]) {
      expect(safeNext(bad, "/account"), String(bad)).toBe("/account");
    }
  });

  it("never returns something a redirect on its own reads as another host", () => {
    for (const next of ["/.//evil.com", "/%2e//evil.com", "/a/..//evil.com", "/./\\evil.com", "/ok/../fine"]) {
      const out = safeNext(next, "/account");
      expect(new URL(out, "https://binarysemaphore.com").host, next).toBe("binarysemaphore.com");
    }
  });

  it("never lets the callback's redirect change host", () => {
    const base = "https://binarysemaphore.com";
    for (const next of ["@evil.com", "//evil.com", "/\\evil.com", "/ok", "/../../x"]) {
      expect(new URL(`${base}${safeNext(next, "/account")}`).host).toBe("binarysemaphore.com");
    }
  });
});
