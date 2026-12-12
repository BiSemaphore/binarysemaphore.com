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
export function safeNext(value: string | null | undefined, fallback: string): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  // No control characters (a tab or newline inside "//" slips past the check
  // above once a browser strips it).
  if (/[\u0000-\u001f\u007f]/.test(value)) return fallback;
  try {
    const base = "https://binarysemaphore.invalid";
    const url = new URL(value, base);
    return url.origin === base ? `${url.pathname}${url.search}${url.hash}` : fallback;
  } catch {
    return fallback;
  }
}
