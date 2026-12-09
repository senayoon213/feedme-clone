/** 내보내는 Markdown: `# 제목`, 저자(있을 때), 본문 순. */
export function buildMarkdown(page: {
  title: string;
  author: string;
  content: string;
  host: string;
}): string {
  const parts = [`# ${page.title || page.host}`];
  if (page.author) parts.push(`저자: ${page.author}`);
  parts.push(page.content);
  return parts.join("\n\n");
}

/** 제목을 파일명에 쓸 수 있게 정리한다. 제목이 없으면 도메인을 쓴다. */
export function buildFileName(title: string, host: string): string {
  const cleaned = title
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 80)
    .replace(/^[-.]+|[-.]+$/g, "");
  return `${cleaned || host}.md`;
}

export type LlmService = "ChatGPT" | "Claude";

const OPEN_URLS: Record<LlmService, { base: string; param: string }> = {
  ChatGPT: { base: "https://chatgpt.com/", param: "q" },
  Claude: { base: "https://claude.ai/new", param: "q" },
};

/** 서비스별 열기 URL 길이 한도. 공식 보장이 없어 보수적으로 잡는다. */
export const MAX_OPEN_URL_LENGTH = 6000;

export type OpenPlan =
  | { kind: "prefill"; url: string }
  | { kind: "clipboard"; url: string; text: string };

/** 프롬프트를 본문 앞에 붙여 열기 계획을 만든다. 본문은 절대 자르지 않는다. */
export function planOpen(service: LlmService, markdown: string, prompt: string): OpenPlan {
  const text = prompt.trim() ? `${prompt.trim()}\n\n${markdown}` : markdown;
  const { base, param } = OPEN_URLS[service];
  const url = `${base}?${param}=${encodeURIComponent(text)}`;
  if (url.length <= MAX_OPEN_URL_LENGTH) return { kind: "prefill", url };
  return { kind: "clipboard", url: base, text };
}
