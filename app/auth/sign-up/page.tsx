import { AuthForm } from "@/components/auth/auth-form";

export default function Page() {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <AuthForm mode="sign-up" />
    </div>
  );
}
