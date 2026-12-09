import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export type ConvertErrorCode =
  | "invalid_url"
  | "unsupported_protocol"
  | "private_address"
  | "fetch_failed"
  | "empty_content";

export class ConvertError extends Error {
  constructor(public code: ConvertErrorCode) {
    super(code);
  }
}

function isBlockedIPv4(ip: string): boolean {
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

/** 루프백·사설망·링크 로컬 주소인지 판별한다. */
export function isBlockedAddress(ip: string): boolean {
  const family = isIP(ip);
  if (family === 4) return isBlockedIPv4(ip);
  if (family !== 6) return false;
  const lower = ip.toLowerCase();
  if (lower === "::" || lower === "::1") return true;
  const mapped = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isBlockedIPv4(mapped[1]);
  const mappedHex = lower.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (mappedHex) {
    const hi = parseInt(mappedHex[1], 16);
    const lo = parseInt(mappedHex[2], 16);
    return isBlockedIPv4(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
  }
  return /^f[cd]/.test(lower) || /^fe[89ab]/.test(lower);
}

/** 문자열을 http/https URL로 검증하고, 호스트가 내부망으로 향하면 거부한다. */
export async function assertPublicHttpUrl(input: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    throw new ConvertError("invalid_url");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new ConvertError("unsupported_protocol");
  }
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost")) {
    throw new ConvertError("private_address");
  }
  if (isIP(host)) {
    if (isBlockedAddress(host)) throw new ConvertError("private_address");
    return url;
  }
  let addresses: { address: string }[];
  try {
    addresses = await lookup(host, { all: true });
  } catch {
    throw new ConvertError("fetch_failed");
  }
  if (addresses.some((a) => isBlockedAddress(a.address))) {
    throw new ConvertError("private_address");
  }
  return url;
}
