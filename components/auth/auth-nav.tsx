import Link from "next/link";

import { LogoutButton } from "@/components/auth/logout-button";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

/** 서버에서 검증한 로그인 상태에 따라 헤더 메뉴를 바꾼다. */
export async function AuthNav() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    return (
      <Link href="/auth/login" className={buttonVariants({ variant: "outline" })}>
        로그인
      </Link>
    );
  }

  return (
    <>
      <span className="hidden max-w-48 truncate text-sm text-muted-foreground sm:inline">
        {data.claims.email}
      </span>
      <Link href="/saved" className={buttonVariants({ variant: "ghost" })}>
        저장한 글
      </Link>
      <Link href="/settings" className={buttonVariants({ variant: "ghost" })}>
        설정
      </Link>
      <LogoutButton />
    </>
  );
}
