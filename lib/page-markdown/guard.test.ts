import { expect, test } from "vitest";

import { assertPublicHttpUrl, isBlockedAddress } from "./guard";

test("루프백·사설망·링크 로컬 주소를 차단한다", () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "172.16.0.1", "192.168.0.5", "169.254.169.254", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:127.0.0.1", "::ffff:7f00:1"]) {
    expect(isBlockedAddress(ip), ip).toBe(true);
  }
  for (const ip of ["8.8.8.8", "172.32.0.1", "2606:4700::1111"]) {
    expect(isBlockedAddress(ip), ip).toBe(false);
  }
});

test("잘못된 형식·프로토콜·내부 주소는 각각 다른 코드로 거부한다", async () => {
  await expect(assertPublicHttpUrl("not a url")).rejects.toMatchObject({ code: "invalid_url" });
  await expect(assertPublicHttpUrl("")).rejects.toMatchObject({ code: "invalid_url" });
  await expect(assertPublicHttpUrl("ftp://example.com/a")).rejects.toMatchObject({ code: "unsupported_protocol" });
  await expect(assertPublicHttpUrl("http://localhost:3000")).rejects.toMatchObject({ code: "private_address" });
  await expect(assertPublicHttpUrl("http://127.0.0.1/")).rejects.toMatchObject({ code: "private_address" });
  await expect(assertPublicHttpUrl("http://[::1]/")).rejects.toMatchObject({ code: "private_address" });
});
