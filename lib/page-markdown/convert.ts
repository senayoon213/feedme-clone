import { Defuddle } from "defuddle/node";
import { parseHTML } from "linkedom";

import { assertPublicHttpUrl, ConvertError } from "./guard";

const MAX_REDIRECTS = 5;
const MAX_BYTES = 5 * 1024 * 1024;
const TIMEOUT_MS = 10_000;

export type ConvertResult = {
  title: string;
  author: string;
  content: string;
  host: string;
  /** 리다이렉트를 따라간 뒤의 최종 주소 */
  url: string;
};

/** 리다이렉트 매 단계마다 주소를 다시 검증하며 HTML을 가져온다. */
async function fetchHtml(startUrl: string): Promise<{ html: string; url: URL }> {
  let url = await assertPublicHttpUrl(startUrl);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    let res: Response;
    try {
      res = await fetch(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: {
          "user-agent": "Mozilla/5.0 (compatible; UrlToMarkdown/1.0)",
          accept: "text/html,application/xhtml+xml",
        },
      });
    } catch {
      throw new ConvertError("fetch_failed");
    }
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) throw new ConvertError("fetch_failed");
      let next: string;
      try {
        next = new URL(location, url).toString();
      } catch {
        throw new ConvertError("fetch_failed");
      }
      url = await assertPublicHttpUrl(next);
      continue;
    }
    const type = res.headers.get("content-type") ?? "";
    const length = Number(res.headers.get("content-length") ?? 0);
    if (!res.ok || !/html|xml/i.test(type) || length > MAX_BYTES) {
      throw new ConvertError("fetch_failed");
    }
    const html = await res.text();
    if (html.length > MAX_BYTES) throw new ConvertError("fetch_failed");
    return { html, url };
  }
  throw new ConvertError("fetch_failed");
}

export async function convertPage(input: string): Promise<ConvertResult> {
  const { html, url } = await fetchHtml(input);
  const { document } = parseHTML(html);
  const result = await Defuddle(document as unknown as Document, url.toString(), {
    markdown: true,
  });
  const content = (result.content ?? "").trim();
  if (!content) throw new ConvertError("empty_content");
  return {
    title: (result.title ?? "").trim(),
    author: (result.author ?? "").trim(),
    content,
    host: url.hostname,
    url: url.toString(),
  };
}
