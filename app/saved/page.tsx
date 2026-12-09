import Link from "next/link";
import { BookmarkIcon, ChevronRightIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { formatSavedDate, savedArticleTitle } from "@/lib/saved-articles/format";
import { createClient } from "@/lib/supabase/server";

export default async function SavedArticlesPage() {
  const supabase = await createClient();
  const { data: articles, error } = await supabase
    .from("saved_articles")
    .select("id, title, host, saved_at")
    .order("saved_at", { ascending: false });

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      <h1 className="font-heading text-2xl leading-tight font-semibold">저장한 글</h1>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          저장한 글을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
        </p>
      ) : !articles?.length ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BookmarkIcon />
            </EmptyMedia>
            <EmptyTitle>아직 저장한 글이 없습니다</EmptyTitle>
            <EmptyDescription>웹 페이지를 변환한 뒤 결과 카드의 저장 버튼을 누르면 여기에 모입니다.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/" className={buttonVariants()}>
              글 변환하러 가기
            </Link>
          </EmptyContent>
        </Empty>
      ) : (
        <Card className="gap-0 py-0">
          <ul className="divide-y">
            {articles.map((article) => (
              <li key={article.id}>
                <Link
                  href={`/saved/${article.id}`}
                  className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate font-medium">{savedArticleTitle(article)}</span>
                    <span className="text-sm text-muted-foreground">
                      {article.host} · {formatSavedDate(article.saved_at)}
                    </span>
                  </div>
                  <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </main>
  );
}
