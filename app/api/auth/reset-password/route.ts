import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  consumeResetRateLimit,
  createRateLimitKey,
  getClientIp,
  hashResetToken,
  removeExpiredResetRateLimits,
} from "@/lib/password-reset";
import { resetPasswordSchema } from "@/lib/validations/password-reset";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  if (process.env.PASSWORD_RESET_ENABLED !== "true") {
    return NextResponse.json(
      { error: "Fitur lupa sandi masih dalam tahap pengembangan." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Tautan reset tidak valid atau sudah kedaluwarsa." },
        { status: 400 }
      );
    }

    await removeExpiredResetRateLimits();

    const clientIp = getClientIp(request.headers);
    if (
      clientIp &&
      !(await consumeResetRateLimit(createRateLimitKey("ip", clientIp), 20))
    ) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan. Coba lagi dalam 15 menit." },
        { status: 429 }
      );
    }

    const tokenHash = hashResetToken(parsed.data.token.toLowerCase());
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: { userId: true, expiresAt: true },
    });

    if (!resetToken || resetToken.expiresAt <= new Date()) {
      return NextResponse.json(
        { error: "Tautan reset tidak valid atau sudah kedaluwarsa." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const now = new Date();
    const wasReset = await prisma.$transaction(async (transaction) => {
      const consumed = await transaction.passwordResetToken.deleteMany({
        where: { tokenHash, expiresAt: { gt: now } },
      });

      if (consumed.count !== 1) return false;

      await transaction.user.update({
        where: { id: resetToken.userId },
        data: {
          password: passwordHash,
          authVersion: { increment: 1 },
        },
      });
      return true;
    });

    if (!wasReset) {
      return NextResponse.json(
        { error: "Tautan reset tidak valid atau sudah kedaluwarsa." },
        { status: 400 }
      );
    }

    return NextResponse.json({ message: "Sandi berhasil diatur ulang. Silakan masuk." });
  } catch (error) {
    console.error("Reset password request failed:", error);
    return NextResponse.json(
      { error: "Permintaan reset sandi gagal diproses. Coba lagi nanti." },
      { status: 500 }
    );
  }
}
