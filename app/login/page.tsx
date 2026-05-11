"use client";

import { useState, FormEvent, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const from = params.get("from") || "/";

  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Incorrect password");
        setLoading(false);
        return;
      }
      router.push(from);
      router.refresh();
    } catch {
      setError("Something went wrong. Try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input
        autoFocus
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full px-4 py-3 border border-rule rounded-md focus:outline-none focus:ring-2 focus:ring-green focus:border-green text-ink"
      />
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={loading || !password}
        className="w-full bg-forest text-white font-semibold py-3 rounded-md hover:bg-green disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {loading ? "Checking…" : "Enter"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-sage flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-rule rounded-lg p-8 shadow-sm">
        <div className="mb-1 text-xs font-semibold tracking-[0.2em] text-green">
          SOCIAL ENVIRO
        </div>
        <div className="border-b-2 border-green mb-6" />
        <h1 className="text-3xl font-bold text-forest mb-2 font-serif">
          The FOCUS Framework
        </h1>
        <p className="text-grey text-sm mb-8">
          Enter the team password to continue.
        </p>
        <Suspense fallback={<div className="h-32" />}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
