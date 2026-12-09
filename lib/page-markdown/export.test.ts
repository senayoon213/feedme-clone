import { expect, test } from "vitest";

import { buildFileName, buildMarkdown, MAX_OPEN_URL_LENGTH, planOpen } from "./export";

const page = { title: "제목", author: "김하늘", content: "본문", host: "a.com" };

test("저자가 있을 때만 저자 줄을 넣는다", () => {
  expect(buildMarkdown(page)).toBe("# 제목\n\n저자: 김하늘\n\n본문");
  expect(buildMarkdown({ ...page, author: "" })).toBe("# 제목\n\n본문");
});

test("파일 이름은 제목에서 만들고 없으면 도메인을 쓴다", () => {
  expect(buildFileName('a/b: c?', "a.com")).toBe("ab-c.md");
  expect(buildFileName("a\\b","a.com")).toBe("ab.md");
  expect(buildFileName("", "a.com")).toBe("a.com.md");
});

test("프롬프트가 있으면 본문 앞에, 없으면 본문만 넘긴다", () => {
  const withPrompt = planOpen("ChatGPT", "본문", " 요약해줘 ");
  expect(withPrompt.kind).toBe("prefill");
  expect(decodeURIComponent(withPrompt.url.split("q=")[1])).toBe("요약해줘\n\n본문");
  const without = planOpen("Claude", "본문", "   ");
  expect(decodeURIComponent(without.url.split("q=")[1])).toBe("본문");
  expect(without.url).toContain("claude.ai");
});

test("한도를 넘으면 잘라내지 않고 전체를 클립보드용으로 돌려준다", () => {
  const long = "가".repeat(MAX_OPEN_URL_LENGTH);
  const plan = planOpen("ChatGPT", long, "요약");
  expect(plan.kind).toBe("clipboard");
  if (plan.kind === "clipboard") {
    expect(plan.text).toBe(`요약\n\n${long}`);
    expect(plan.url).not.toContain("q=");
  }
});
