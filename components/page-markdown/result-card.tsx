"use client";

import { useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { buildFileName, buildMarkdown, planOpen, type LlmService } from "@/lib/page-markdown/export";

export type ConvertedPage = { title: string; author: string; content: string; host: string };

/** 변환 결과를 보여 주고 복사·다운로드·LLM 열기를 제공한다. */
export function ResultCard({
  page,
  prompt = "",
  meta,
  actions,
  showPromptHint = false,
  fullHeight = false,
}: {
  page: ConvertedPage;
  prompt?: string;
  /** 제목 아래 메타 줄에 덧붙일 내용 */
  meta?: ReactNode;
  /** 내보내기 버튼 줄 오른쪽에 붙일 action */
  actions?: ReactNode;
  showPromptHint?: boolean;
  fullHeight?: boolean;
}) {
  const [notice, setNotice] = useState("");
  const markdown = buildMarkdown(page);

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setNotice("Markdown을 클립보드에 복사했습니다.");
    } catch {
      setNotice("클립보드에 복사하지 못했습니다. 브라우저 권한을 확인해 주세요.");
    }
  }

  function download() {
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
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-xl leading-snug">{page.title || page.host}</CardTitle>
        <p className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
          {page.author && <span>저자 {page.author}</span>}
          {page.author && <span>·</span>}
          <span>{page.host}</span>
          {meta}
        </p>
      </CardHeader>
      <CardContent>
        <div
          className={cn("markdown-body text-[15px] leading-7", !fullHeight && "max-h-96 overflow-auto")}
          data-testid="rendered-markdown"
        >
          <ReactMarkdown>{page.content}</ReactMarkdown>
        </div>
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-2.5 border-t">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={copy}>
            복사하기
          </Button>
          <Button variant="outline" size="sm" onClick={download}>
            .md 다운로드
          </Button>
          {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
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
        {showPromptHint && (
          <p className="text-xs text-muted-foreground">
            선택한 프롬프트는 LLM으로 열 때만 본문 앞에 붙습니다. 복사·다운로드에는 붙지 않습니다.
          </p>
        )}
        {notice && (
          <Alert role="status">
            <AlertDescription>{notice}</AlertDescription>
          </Alert>
        )}
      </CardFooter>
    </Card>
  );
}
