const PROTECTED_PREFIXES = ["/settings", "/saved"];

/** 로그인 없이 들어오면 로그인 화면으로 보내야 하는 경로인지 판단한다. */
export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
