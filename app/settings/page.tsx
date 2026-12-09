import { redirect } from "next/navigation";

import { ProfileForm } from "@/components/auth/profile-form";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;
  if (!userId) redirect("/auth/login?next=%2Fsettings");

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, display_name")
    .eq("id", userId)
    .single();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      <h1 className="font-heading text-2xl leading-tight font-semibold">설정</h1>
      <ProfileForm
        userId={userId}
        email={profile?.email ?? ""}
        initialDisplayName={profile?.display_name ?? ""}
      />
    </main>
  );
}
