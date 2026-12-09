"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export function ProfileForm({
  userId,
  email,
  initialDisplayName,
}: {
  userId: string;
  email: string;
  initialDisplayName: string;
}) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);
    const { data, error } = await createClient()
      .from("profiles")
      .update({ display_name: displayName.trim() || null })
      .eq("id", userId)
      .select("id");
    setIsLoading(false);
    if (error || !data?.length) {
      setMessage({ ok: false, text: error?.message ?? "저장하지 못했습니다." });
      return;
    }
    setMessage({ ok: true, text: "저장했습니다." });
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-sm flex-col gap-5">
      <div className="grid gap-2">
        <Label htmlFor="profile-email">이메일</Label>
        <Input id="profile-email" type="email" value={email} readOnly />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="display-name">표시 이름</Label>
        <Input
          id="display-name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
      </div>
      {message && (
        <p role="status" className={message.ok ? "text-sm" : "text-sm text-destructive"}>
          {message.text}
        </p>
      )}
      <Button type="submit" disabled={isLoading} className="w-fit">
        {isLoading ? "저장 중..." : "저장"}
      </Button>
    </form>
  );
}
