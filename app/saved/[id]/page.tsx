import Link from "next/link";
import { ArrowLeftIcon, SearchXIcon } from "lucide-react";

import { ResultCard } from "@/components/page-markdown/result-card";
import { DeleteButton } from "@/components/saved-articles/delete-button";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { formatSavedDate } from "@/lib/saved-articles/format";
import { createClient } from "@/lib/supabase/server";

export default async function SavedArticlePage({ params }: PageProps<"/saved/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  // 남의 글, 없는 글, 형식이 틀린 id 모두 같은 "찾을 수 없음"으로 보인다.
  const { data: article } = await supabase
    .from("saved_articles")
    .select("id, url, title, author, content, host, saved_at")
    .eq("id", id)
    .maybeSingle();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      <div>
        <Link href="/saved" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeftIcon />
          저장한 글
        </Link>
      </div>
      {article ? (
        <ResultCard
          page={article}
          fullHeight
          meta={
            <>
              <span>·</span>
              <span>{formatSavedDate(article.saved_at)} 저장</span>
              <span>·</span>
              <a href={article.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                원문 보기
              </a>
            </>
          }
          actions={<DeleteButton id={article.id} />}
        />
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchXIcon />
            </EmptyMedia>
            <EmptyTitle>글을 찾을 수 없습니다</EmptyTitle>
            <EmptyDescription>삭제됐거나 주소가 잘못된 글입니다.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/saved" className={buttonVariants()}>
              저장한 글 목록으로
            </Link>
          </EmptyContent>
        </Empty>
      )}
    </main>
  );
}
