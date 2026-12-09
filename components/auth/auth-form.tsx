"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { safeNextPath } from "@/lib/auth/safe-next-path";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "sign-up";

const COPY = {
  login: {
    title: "로그인",
    description: "이메일과 비밀번호로 로그인합니다.",
    submit: "로그인",
    pending: "로그인 중...",
    altText: "계정이 없으신가요?",
    altLabel: "회원가입",
    altHref: "/auth/sign-up",
  },
  "sign-up": {
    title: "회원가입",
    description: "이메일과 비밀번호로 계정을 만듭니다.",
    submit: "가입하기",
    pending: "가입 중...",
    altText: "이미 계정이 있으신가요?",
    altLabel: "로그인",
    altHref: "/auth/login",
  },
} as const;

export function AuthForm({ mode }: { mode: Mode }) {
  const copy = COPY[mode];
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (mode === "sign-up" && password !== repeatPassword) {
      setError("비밀번호가 서로 다릅니다.");
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    try {
      if (mode === "sign-up") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        // 이메일 확인을 끈 프로젝트는 가입 응답에 세션이 들어 있다.
        if (!data.session) {
          throw new Error("가입은 됐지만 세션이 없습니다. 이메일 확인 설정을 확인해 주세요.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(safeNextPath(next, "/"));
      // 공유 헤더는 서버 레이아웃에서 그려지므로 직접 새로 고친다.
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "문제가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-lg font-medium tracking-normal">{copy.title}</CardTitle>
        <CardDescription>{copy.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid gap-2">
            <Label htmlFor="email">이메일</Label>
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">비밀번호</Label>
            <Input
              id="password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {mode === "sign-up" && (
            <div className="grid gap-2">
              <Label htmlFor="repeat-password">비밀번호 확인</Label>
              <Input
                id="repeat-password"
                type="password"
                autoComplete="new-password"
                required
                value={repeatPassword}
                onChange={(e) => setRepeatPassword(e.target.value)}
              />
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? copy.pending : copy.submit}
          </Button>
          <p className="text-center text-sm">
            {copy.altText}{" "}
            <Link href={copy.altHref} className="underline underline-offset-4">
              {copy.altLabel}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
