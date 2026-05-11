"use client";

import { ReactNode, InputHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Pillar({
  letter,
  title,
  principle,
  children,
}: {
  letter: string;
  title: string;
  principle: string;
  children: ReactNode;
}) {
  return (
    <section className="bg-white border border-rule rounded-lg overflow-hidden">
      <header className="px-6 pt-6 pb-4 border-b border-rule bg-sage/40">
        <div className="flex items-baseline gap-4">
          <span className="text-5xl font-bold text-green leading-none">
            {letter}
          </span>
          <h2 className="text-3xl font-bold text-forest font-serif">{title}</h2>
        </div>
        <p className="mt-3 pl-1 border-l-4 border-green pl-4 italic text-ink/80 text-sm">
          {principle}
        </p>
      </header>
      <div className="p-6 space-y-5">{children}</div>
    </section>
  );
}

export function Field({
  label,
  hint,
  ...props
}: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-forest uppercase tracking-wide mb-1">
        {label}
      </span>
      {hint && <span className="block text-xs text-grey mb-1">{hint}</span>}
      <input
        {...props}
        className="w-full px-3 py-2 border border-rule rounded-md focus:outline-none focus:ring-2 focus:ring-green focus:border-green text-ink text-sm"
      />
    </label>
  );
}

export function Area({
  label,
  hint,
  ...props
}: { label: string; hint?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-forest uppercase tracking-wide mb-1">
        {label}
      </span>
      {hint && <span className="block text-xs text-grey mb-1">{hint}</span>}
      <textarea
        {...props}
        className="w-full px-3 py-2 border border-rule rounded-md focus:outline-none focus:ring-2 focus:ring-green focus:border-green text-ink text-sm min-h-[72px]"
      />
    </label>
  );
}

export function YourCall({
  prompt,
  example,
  children,
}: {
  prompt: string;
  example: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-2 rounded-md bg-sage/60 border border-green-100 p-4 space-y-3">
      <p className="text-sm">
        <span className="font-bold text-green">Your call — </span>
        <span className="text-ink">{prompt}</span>
      </p>
      {children}
      <p className="text-xs italic text-grey">Example: {example}</p>
    </div>
  );
}

export function SubGrid({
  cols = 2,
  children,
}: {
  cols?: 1 | 2 | 3 | 4;
  children: ReactNode;
}) {
  const map: Record<number, string> = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
  };
  return <div className={`grid ${map[cols]} gap-4`}>{children}</div>;
}
