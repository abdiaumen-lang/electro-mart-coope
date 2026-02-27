"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { getLocaleFromBrowser, t } from "@/lib/i18n";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const locale = getLocaleFromBrowser();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setError(t(locale, "admin_wrong_password"));
        return;
      }
      router.push("/admin");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-dvh bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50 grid place-items-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-[#f4f3f0] bg-surface-light p-6 dark:border-[#3e362a] dark:bg-surface-dark">
        <h1 className="text-xl font-semibold mb-4">{t(locale, "admin_login_title")}</h1>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder={t(locale, "admin_password")}
          className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
        />
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          disabled={busy}
          className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-orange-600 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
        >
          {t(locale, "admin_login_button")}
        </button>
      </form>
    </div>
  );
}
