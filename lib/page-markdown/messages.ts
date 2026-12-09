import type { ConvertErrorCode } from "./guard";

export const ERROR_MESSAGES: Record<ConvertErrorCode, string> = {
  invalid_url: "URL 형식이 올바르지 않습니다. https://example.com/article 같은 주소를 입력해 주세요.",
  unsupported_protocol: "http 또는 https 주소만 변환할 수 있습니다.",
  private_address: "내부망이나 로컬 주소는 변환할 수 없습니다.",
  fetch_failed:
    "페이지를 가져올 수 없습니다. 사이트가 접근을 막았거나 주소가 올바르지 않을 수 있습니다.",
  empty_content:
    "본문을 추출하지 못했습니다. 로그인이 필요하거나 스크립트로만 그려지는 페이지일 수 있습니다.",
};

export const FALLBACK_ERROR = "변환 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.";
