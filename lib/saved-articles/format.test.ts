import { describe, expect, it } from "vitest";

import { formatSavedDate, savedArticleTitle } from "./format";

describe("formatSavedDate", () => {
  it("저장 시각을 한국 날짜 형식으로 보인다", () => {
    expect(formatSavedDate("2026-12-09T03:00:00Z")).toBe("2026. 12. 9.");
  });

  it("UTC 자정 직전 저장도 한국 날짜 기준으로 보인다", () => {
    expect(formatSavedDate("2026-12-08T20:00:00Z")).toBe("2026. 12. 9.");
  });
});

describe("savedArticleTitle", () => {
  it("제목이 있으면 제목을 쓴다", () => {
    expect(savedArticleTitle({ title: "글 제목", host: "example.com" })).toBe("글 제목");
  });

  it("제목이 없으면 도메인을 쓴다", () => {
    expect(savedArticleTitle({ title: "", host: "example.com" })).toBe("example.com");
  });
});
