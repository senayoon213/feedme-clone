const dateFormat = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul" });

/** 저장 시각을 한국 날짜(예: 2026. 12. 9.)로 보인다. */
export function formatSavedDate(savedAt: string): string {
  return dateFormat.format(new Date(savedAt));
}

/** 제목이 없으면 도메인을 제목으로 쓴다. */
export function savedArticleTitle(article: { title: string; host: string }): string {
  return article.title || article.host;
}
