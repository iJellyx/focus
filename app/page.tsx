"use client";

import { useEffect, useState } from "react";
import Form from "@/components/Form";
import Plan from "@/components/Plan";
import { EMPTY_DATA, FocusData } from "@/lib/types";

const STORAGE_KEY = "focus_data_v1";

export default function Home() {
  const [data, setData] = useState<FocusData>(EMPTY_DATA);
  const [view, setView] = useState<"form" | "plan">("form");
  const [hydrated, setHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setData({ ...EMPTY_DATA, ...parsed });
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  // Persist to localStorage whenever data changes (after hydration)
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }, [data, hydrated]);

  function reset() {
    if (
      !confirm(
        "Clear all FOCUS data and start fresh? This can't be undone."
      )
    )
      return;
    setData(EMPTY_DATA);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }

  async function logout() {
    await fetch("/api/auth", { method: "DELETE" });
    window.location.href = "/login";
  }

  if (!hydrated) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-grey text-sm">Loading…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      {/* Top bar */}
      <header className="no-print sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-rule">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold tracking-[0.2em] text-green">
              SOCIAL ENVIRO
            </span>
            <span className="text-grey text-sm">·</span>
            <span className="text-sm text-forest font-semibold">
              The FOCUS Framework
            </span>
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-1 text-sm">
            <button
              onClick={() => setView("form")}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                view === "form"
                  ? "bg-forest text-white"
                  : "text-forest hover:bg-sage"
              }`}
            >
              Edit
            </button>
            <button
              onClick={() => {
                setView("plan");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                view === "plan"
                  ? "bg-forest text-white"
                  : "text-forest hover:bg-sage"
              }`}
            >
              Action plan
            </button>
            {view === "plan" && (
              <button
                onClick={() => window.print()}
                className="ml-2 px-3 py-1.5 rounded-md bg-green text-white font-medium hover:bg-forest transition"
              >
                Download PDF
              </button>
            )}
            <button
              onClick={reset}
              className="ml-2 text-xs text-grey hover:text-red-600"
              title="Clear all fields"
            >
              Reset
            </button>
            <button
              onClick={logout}
              className="ml-2 text-xs text-grey hover:text-forest"
              title="Sign out"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {view === "form" ? (
          <>
            <div className="no-print mb-6">
              <h1 className="text-3xl font-bold text-forest font-serif mb-1">
                Build the action plan
              </h1>
              <p className="text-sm text-grey">
                Fill in each pillar. Hit{" "}
                <span className="font-semibold text-forest">Action plan</span>{" "}
                when you're ready to render the synthesised one-pager.
              </p>
            </div>
            <Form data={data} setData={setData} />
            <div className="no-print sticky bottom-4 z-10 mt-10 flex justify-end">
              <button
                onClick={() => {
                  setView("plan");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="bg-forest text-white font-semibold px-6 py-3 rounded-lg shadow-md hover:bg-green transition"
              >
                Generate action plan →
              </button>
            </div>
          </>
        ) : (
          <Plan data={data} />
        )}
      </div>
    </main>
  );
}
