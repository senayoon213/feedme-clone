"use client";

import { useState } from "react";
import { ChevronDownIcon, TriangleAlertIcon, XIcon } from "lucide-react";
import ReactMarkdown from "react-markdown";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { buildFileName, buildMarkdown, planOpen, type LlmService } from "@/lib/page-markdown/export";

type Page = { title: string; author: string; content: string; host: string };

const PRESETS = ["요약해줘", "한국어로 번역해줘", "쉽게 설명해줘"];

export function Converter() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState<Page | null>(null);
  const [error, setError] = useState("");
  const [promptOpen, setPromptOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [notice, setNotice] = useState("");

  const markdown = page ? buildMarkdown(page) : "";

  function clearAll() {
    setUrl("");
    setPage(null);
    setError("");
    setNotice("");
    setPrompt("");
    setPromptOpen(false);
  }

  async function convert() {
    if (loading) return;
    setLoading(true);
    setPage(null);
    setError("");
    setNotice("");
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

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setNotice("Markdown을 클립보드에 복사했습니다.");
    } catch {
      setNotice("클립보드에 복사하지 못했습니다. 브라우저 권한을 확인해 주세요.");
    }
  }

  function download() {
    if (!page) return;
    const name = buildFileName(page.title, page.host);
    const href = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = name;
    a.click();
    URL.revokeObjectURL(href);
    setNotice(`${name} 파일을 내려받습니다.`);
  }

  async function openIn(service: LlmService) {
    const plan = planOpen(service, markdown, prompt);
    if (plan.kind === "prefill") {
      window.open(plan.url, "_blank", "noopener,noreferrer");
      setNotice(`${service}를 새 탭으로 엽니다.`);
      return;
    }
    try {
      await navigator.clipboard.writeText(plan.text);
      setNotice(
        `본문이 길어 ${service} 주소에 담을 수 없습니다. 프롬프트와 본문 전체를 클립보드에 복사했으니, 열린 창에 붙여넣기(Ctrl/Cmd+V) 해 주세요.`,
      );
    } catch {
      setNotice("클립보드에 복사하지 못해 열 수 없습니다. 복사하기 버튼으로 직접 복사한 뒤 붙여넣어 주세요.");
      return;
    }
    window.open(plan.url, "_blank", "noopener,noreferrer");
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

      {page && (
        <Card>
          <CardHeader className="border-b">
            <CardTitle className="text-xl leading-snug">{page.title || page.host}</CardTitle>
            <p className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
              {page.author && <span>저자 {page.author}</span>}
              {page.author && <span>·</span>}
              <span>{page.host}</span>
            </p>
          </CardHeader>
          <CardContent>
            <div className="markdown-body max-h-96 overflow-auto text-[15px] leading-7" data-testid="rendered-markdown">
              <ReactMarkdown>{page.content}</ReactMarkdown>
            </div>
          </CardContent>
          <CardFooter className="flex-col items-stretch gap-2.5 border-t">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={copy}>
                복사하기
              </Button>
              <Button variant="outline" size="sm" onClick={download}>
                .md 다운로드
              </Button>
            </div>
            <div className="h-px bg-border" />
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => openIn("ChatGPT")}>
                ChatGPT로 열기
              </Button>
              <Button size="sm" onClick={() => openIn("Claude")}>
                Claude로 열기
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              선택한 프롬프트는 LLM으로 열 때만 본문 앞에 붙습니다. 복사·다운로드에는 붙지 않습니다.
            </p>
            {notice && (
              <Alert role="status">
                <AlertDescription>{notice}</AlertDescription>
              </Alert>
            )}
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
