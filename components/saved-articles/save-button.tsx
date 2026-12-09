"use client";

import Link from "next/link";
import { useState } from "react";
import { BookmarkCheckIcon, BookmarkIcon } from "lucide-react";

import type { ConvertedResult } from "@/components/page-markdown/converter";
import { Button, buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

type State = "idle" | "saving" | "saved" | "error";

/** 변환 결과를 저장한 글로 남긴다. 로그아웃 상태면 로그인 화면으로 보낸다. */
export function SaveButton({ result, loggedIn }: { result: ConvertedResult; loggedIn: boolean }) {
  const [state, setState] = useState<State>("idle");

  if (!loggedIn) {
    return (
      <Link href="/auth/login" className={buttonVariants({ variant: "outline", size: "sm" })}>
        <BookmarkIcon />
        저장
      </Link>
    );
  }

  async function save() {
    if (state === "saving" || state === "saved") return;
    setState("saving");
    const { error } = await createClient().from("saved_articles").insert({
      url: result.url,
      title: result.title,
      author: result.author,
      content: result.content,
      host: result.host,
    });
    setState(error ? "error" : "saved");
  }

  return (
    <>
      {state === "error" && (
        <span role="alert" className="text-xs text-destructive">
          저장하지 못했습니다. 다시 시도해 주세요.
        </span>
      )}
      <Button variant="outline" size="sm" onClick={save} disabled={state === "saving" || state === "saved"}>
        {state === "saved" ? <BookmarkCheckIcon /> : <BookmarkIcon />}
        {state === "saving" ? "저장 중…" : state === "saved" ? "저장됨" : "저장"}
      </Button>
    </>
  );
}
