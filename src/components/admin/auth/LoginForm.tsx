"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminButton, AdminInput } from "@/components/admin/ui/AdminPrimitives";
import { useToast } from "@/components/admin/ui/ToastProvider";

export function LoginForm() {
  const router = useRouter();
  const { pushToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const payload = await res.json();
      if (!res.ok) {
        const message = payload?.error?.message || "Invalid credentials.";
        setError(message);
        pushToast("error", message);
        return;
      }

      pushToast("success", "Signed in to Newsora Newsroom.");
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      pushToast("error", "Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md border border-border-strong border-t-4 border-t-brand bg-bg p-6 sm:p-8">
      <div className="border-b border-border pb-4">
        <div className="inline-flex items-baseline gap-1.5">
          <span className="font-serif text-2xl font-bold tracking-tight text-ink">
            NEWSORA
          </span>
          <span className="h-2 w-2 bg-brand" aria-hidden="true" />
        </div>
        <h1 className="mt-2 font-serif text-xl font-bold text-ink">
          Newsroom Sign In
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Authorized editorial staff and administrators only.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {error && (
          <div
            role="alert"
            className="border border-brand/40 bg-red-50 px-3 py-2 text-xs font-medium text-brand"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-bold tracking-wider text-ink uppercase"
          >
            Email Address
          </label>
          <AdminInput
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="editor@newsora.example"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-bold tracking-wider text-ink uppercase"
          >
            Password
          </label>
          <AdminInput
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
          />
        </div>

        <AdminButton type="submit" disabled={loading} className="w-full">
          {loading ? "Signing In..." : "Sign In"}
        </AdminButton>
      </form>

      <div className="mt-6 border-t border-border pt-4 text-center text-xs text-ink-muted">
        <Link href="/bn" className="font-semibold text-ink hover:text-brand">
          ← Return to Public Edition
        </Link>
      </div>
    </div>
  );
}
