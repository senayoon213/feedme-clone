"use client";

import { useState, type ReactNode } from "react";
import { ChevronDownIcon, TriangleAlertIcon, XIcon } from "lucide-react";

import { ResultCard, type ConvertedPage } from "@/components/page-markdown/result-card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

export type ConvertedResult = ConvertedPage & { url: string };

const PRESETS = ["요약해줘", "한국어로 번역해줘", "쉽게 설명해줘"];

/** resultActions: 변환 결과 카드에 붙일 action을 상위에서 조합해 넘긴다. */
export function Converter({ resultActions }: { resultActions?: (result: ConvertedResult) => ReactNode }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState<ConvertedResult | null>(null);
  const [error, setError] = useState("");
  const [promptOpen, setPromptOpen] = useState(false);
  const [prompt, setPrompt] = useState("");

  function clearAll() {
    setUrl("");
    setPage(null);
    setError("");
    setPrompt("");
    setPromptOpen(false);
  }

  async function convert() {
    if (loading) return;
    setLoading(true);
    setPage(null);
    setError("");
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "변환 중 문제가 발생했습니다.");
      else setPage(data);
    } catch {
      setError("서버에 연결할 수 없습니다. 네트워크를 확인하고 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          convert();
        }}
      >
        <div className="relative min-w-0 flex-1 basis-60">
          <Input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            type="text"
            inputMode="url"
            placeholder="https://example.com/article"
            aria-label="웹 페이지 URL"
            aria-invalid={error ? true : undefined}
            className="h-10 pr-10"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute top-1 right-1 rounded-full"
            onClick={clearAll}
            aria-label="지우기"
            title="지우기"
          >
            <XIcon />
          </Button>
        </div>
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? "변환 중…" : "변환"}
        </Button>
      </form>

      <Collapsible open={promptOpen} onOpenChange={setPromptOpen} className="flex flex-col gap-2">
        <div>
          <CollapsibleTrigger render={<Button variant="secondary" size="sm" />}>
            + 프롬프트 추가하기
            <ChevronDownIcon className={promptOpen ? "rotate-180" : ""} />
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent className="flex flex-col gap-2.5">
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            placeholder="ex) 이 글을 요약해줘"
            aria-label="프롬프트"
          />
          <div className="flex flex-wrap gap-1.5" aria-label="프롬프트 예시">
            {PRESETS.map((p) => (
              <Button key={p} type="button" variant="outline" size="sm" className="rounded-full" onClick={() => setPrompt(p)}>
                {p}
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">LLM으로 열 때만 본문 앞에 붙고, 저장되지 않습니다.</p>
        </CollapsibleContent>
      </Collapsible>

      {loading && (
        <div aria-live="polite" role="status">
          <Card>
            <CardHeader className="gap-2">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5">
              <Skeleton className="h-4" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-10/12" />
            </CardContent>
          </Card>
          <p className="mt-2 text-xs text-muted-foreground">본문을 가져와 변환하는 중…</p>
        </div>
      )}

      {error && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertTitle>변환하지 못했습니다</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {page && <ResultCard page={page} prompt={prompt} showPromptHint actions={resultActions?.(page)} />}
    </div>
  );
}
