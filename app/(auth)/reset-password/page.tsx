import type { Metadata } from "next";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Atur Ulang Sandi | R.O.X.",
  referrer: "no-referrer",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;

  return (
    <ResetPasswordForm
      token={typeof token === "string" ? token : ""}
      enabled={process.env.PASSWORD_RESET_ENABLED === "true"}
    />
  );
}
