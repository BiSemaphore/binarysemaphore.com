/**
 * Where to send someone after signing in, from an untrusted `next` value.
 *
 * Only a path on this site is accepted. The callback builds its redirect as
 * `${base}${next}`, so a value such as `@evil.com` would turn
 * `https://binarysemaphore.com` into `https://binarysemaphore.com@evil.com`,
 * whose host is evil.com; `//evil.com` and `/\evil.com` are read as another
 * host by browsers too. Anything that is not a plain same-site path falls
 * back.
 */
export function safeNext(value: unknown, fallback: string): string {
  // A repeated ?next= arrives as an array; anything but one string falls back.
  if (typeof value !== "string") return fallback;
  // No control characters (a tab or newline inside "//" slips past the check
  // below once a browser strips it).
  if (/[\u0000-\u001f\u007f]/.test(value)) return fallback;
  const plainPath = (p: string) => p.startsWith("/") && !p.startsWith("//") && !p.startsWith("/\\");
  if (!plainPath(value)) return fallback;
  try {
    const base = "https://binarysemaphore.invalid";
    const url = new URL(value, base);
    const out = `${url.pathname}${url.search}${url.hash}`;
    // Checked again after parsing: resolving dot segments can turn a safe
    // looking "/.//evil.com" into "//evil.com", which a redirect on its own
    // (no host in front) sends to evil.com.
    return url.origin === base && plainPath(out) ? out : fallback;
  } catch {
    return fallback;
  }
}
