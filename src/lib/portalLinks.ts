const LOCAL_HOST_PATTERN = /(?:https?:\/\/)?(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(?::\d+)?(?:\/[^\s),.;!?]*)?/gi;

/** Local Fazaa portals are test-only dependencies. */
export function showLocalPortalLinks(): boolean {
  return process.env.NEXT_PUBLIC_SHOW_LOCAL_PORTAL_LINKS === "true";
}

export function isLocalPortalUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "0.0.0.0" || hostname === "::1";
  } catch {
    const result = LOCAL_HOST_PATTERN.test(url);
    LOCAL_HOST_PATTERN.lastIndex = 0;
    return result;
  }
}

export function safePortalUrl(url?: string): string | undefined {
  if (!url) return undefined;
  if (isLocalPortalUrl(url) && !showLocalPortalLinks()) return undefined;
  return url;
}

/** Removes local-only hosts from user-facing copy in the global build. */
export function sanitizePortalText(value: string): string {
  if (showLocalPortalLinks() || !value) return value;
  return value
    .replace(LOCAL_HOST_PATTERN, "")
    .replace(/\(\s*\)/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,;:.!?])/g, "$1")
    .trim();
}

export function safePortalRoute(route?: string): string | undefined {
  if (!route) return undefined;
  // Portal flow routes are relative paths into the local Fazaa applications.
  // Keep them out of the global UI unless the local audit flag is enabled.
  return showLocalPortalLinks() ? route : undefined;
}
