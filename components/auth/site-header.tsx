import Link from "next/link";

import { AuthNav } from "@/components/auth/auth-nav";
import { ThemeToggle } from "@/components/page-markdown/theme-toggle";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 pt-6 sm:px-6">
      <Link href="/" className="text-lg font-semibold tracking-tight">
        URL → Markdown
      </Link>
      <nav className="flex items-center gap-2">
        <AuthNav />
        <ThemeToggle />
      </nav>
    </header>
  );
}
