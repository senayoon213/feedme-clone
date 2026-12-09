import { Converter } from "@/components/page-markdown/converter";
import { ThemeToggle } from "@/components/page-markdown/theme-toggle";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <span className="text-lg font-semibold tracking-tight">URL → Markdown</span>
        <ThemeToggle />
      </div>
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl leading-tight font-semibold">
          웹 페이지를 Markdown으로 바꿔 LLM에 바로 넘기세요
        </h1>
        <p className="text-sm text-muted-foreground">
          주소를 붙여 넣으면 본문만 추출합니다. 계정이나 저장은 필요 없습니다.
        </p>
      </div>
      <Converter />
    </main>
  );
}
