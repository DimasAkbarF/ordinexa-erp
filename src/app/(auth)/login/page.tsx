"use client";

import {
  IconEye,
  IconEyeOff,
  IconHexagonLetterN,
  IconLock,
  IconMail,
  IconShieldCheck,
} from "@tabler/icons-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const [step, setStep] = React.useState<"credentials" | "totp">("credentials");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [totpCode, setTotpCode] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || password.length < 10) {
      toast.error("Masukkan email dan kata sandi minimal 10 karakter.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/sign-in/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { message?: string } | null;
        toast.error(body?.message ?? "Email atau kata sandi tidak valid.");
        return;
      }
      const data = (await res.json().catch(() => null)) as { twoFactorRedirect?: boolean } | null;
      if (data?.twoFactorRedirect) {
        setStep("totp");
        toast.info("Masukkan kode 6 digit dari aplikasi authenticator Anda.");
        return;
      }
      window.location.href = "/";
    } catch {
      toast.error("Koneksi ke server autentikasi gagal. Pastikan Neon DATABASE_URL sudah terkonfigurasi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTotpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (totpCode.trim().length !== 6) {
      toast.error("Kode verifikasi 2FA harus 6 digit angka.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/two-factor/verify-totp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: totpCode.trim() }),
      });
      if (!res.ok) {
        toast.error("Kode 2FA tidak valid atau sudah kedaluwarsa.");
        return;
      }
      window.location.href = "/";
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Left Brand Panel — Forest Emerald Subtle Gradient */}
      <div className="bg-nexora-forest-panel hidden flex-col justify-between p-10 text-emerald-50 lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-md border border-emerald-400/25 bg-emerald-500/15">
            <IconHexagonLetterN className="size-5 text-emerald-200" stroke={2} />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight">NEXORA ERP</div>
            <div className="text-xs text-emerald-200/75">Enterprise UKM Suite</div>
          </div>
        </div>

        <div className="max-w-md space-y-4">
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Kendali operasional, persediaan, dan pembukuan dalam satu sistem terpadu.
          </h1>
          <p className="text-sm leading-relaxed text-emerald-100/80">
            Dilengkapi kontrol hak akses berbasis peran, isolasi data multi-cabang, autentikasi dua faktor (2FA), dan
            jejak audit akuntansi yang tidak dapat diubah.
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-emerald-400/15 pt-6 text-xs text-emerald-200/70">
          <span>Standar SAK EMKM &amp; Kepatuhan Pajak Indonesia</span>
          <span className="font-mono">v0.1.0</span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-sm space-y-6">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="bg-nexora-primary-gradient flex size-8 items-center justify-center rounded-md text-primary-foreground">
              <IconHexagonLetterN className="size-5" stroke={2} />
            </div>
            <span className="text-sm font-semibold">NEXORA ERP</span>
          </div>

          <Card className="border-border shadow-xs">
            <CardHeader className="space-y-1">
              <CardTitle className="text-lg font-semibold">
                {step === "credentials" ? "Masuk ke Akun Anda" : "Verifikasi Dua Faktor (2FA)"}
              </CardTitle>
              <CardDescription>
                {step === "credentials"
                  ? "Gunakan email perusahaan dan kata sandi untuk mengakses workspace."
                  : "Buka aplikasi authenticator dan masukkan 6 digit kode TOTP."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {step === "credentials" ? (
                <form onSubmit={handleCredentialsSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Perusahaan</Label>
                    <div className="relative">
                      <IconMail
                        className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
                        stroke={1.75}
                      />
                      <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="nama@perusahaan.co.id"
                        className="pl-9"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Kata Sandi</Label>
                      <span className="text-xs text-muted-foreground">Min. 10 karakter</span>
                    </div>
                    <div className="relative">
                      <IconLock
                        className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
                        stroke={1.75}
                      />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="••••••••••"
                        className="pr-9 pl-9"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        aria-label="Tampilkan atau sembunyikan kata sandi"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute top-2.5 right-3 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? (
                          <IconEyeOff className="size-4" stroke={1.75} />
                        ) : (
                          <IconEye className="size-4" stroke={1.75} />
                        )}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="bg-nexora-primary-gradient w-full text-primary-foreground hover:opacity-95"
                  >
                    {submitting ? "Memverifikasi..." : "Masuk"}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleTotpSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="totp">Kode Authenticator (6 Digit)</Label>
                    <div className="relative">
                      <IconShieldCheck
                        className="pointer-events-none absolute top-2.5 left-3 size-4 text-primary"
                        stroke={1.75}
                      />
                      <Input
                        id="totp"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="000000"
                        className="pl-9 font-mono text-base tracking-[0.35em] tabular-nums"
                        value={totpCode}
                        onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))}
                        required
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" className="flex-1" onClick={() => setStep("credentials")}>
                      Kembali
                    </Button>
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="bg-nexora-primary-gradient flex-1 text-primary-foreground hover:opacity-95"
                    >
                      {submitting ? "Memeriksa..." : "Verifikasi"}
                    </Button>
                  </div>
                </form>
              )}

              <div className="mt-4 border-t border-border pt-4 text-center text-xs text-muted-foreground">
                <Link href="/" className="text-primary underline-offset-4 hover:underline">
                  Kembali ke Dashboard Workspace
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
