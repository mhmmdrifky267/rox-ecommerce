"use client";

import { LogOut } from "lucide-react";
import { logoutToHome } from "@/lib/auth-client";

export function LogoutButton() {
  return (
    <button
      type="button"
      onClick={logoutToHome}
      className="flex w-full items-center justify-center gap-2 rounded-sm border px-3 py-2 text-sm font-medium"
      style={{ borderColor: "var(--line)", color: "var(--stamp-red)" }}
    >
      <LogOut className="h-4 w-4" />
      Keluar
    </button>
  );
}
