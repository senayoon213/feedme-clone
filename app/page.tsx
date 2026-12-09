import { HomeConverter } from "@/components/saved-articles/home-converter";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl leading-tight font-semibold">
          웹 페이지를 Markdown으로 바꿔 LLM에 바로 넘기세요
        </h1>
        <p className="text-sm text-muted-foreground">
          주소를 붙여 넣으면 본문만 추출합니다. 변환은 로그인 없이 쓸 수 있고, 로그인하면 결과를 저장해 두고 다시 볼 수
          있습니다.
        </p>
      </div>
      <HomeConverter loggedIn={Boolean(data?.claims)} />
    </main>
  );
}
