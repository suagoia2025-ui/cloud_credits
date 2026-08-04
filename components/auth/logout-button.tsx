"use client";

import { useRouter } from "next/navigation";
import { createClient, isAuthConfigured } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();

  if (!isAuthConfigured()) {
    return null;
  }

  async function handleLogout() {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="rounded-lg px-3 py-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
    >
      Salir
    </button>
  );
}
