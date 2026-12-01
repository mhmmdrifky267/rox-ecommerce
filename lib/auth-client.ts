"use client";

import { signOut } from "next-auth/react";

export async function logoutToHome() {
  await signOut({ redirect: false });
  window.location.assign(`${window.location.origin}/`);
}
