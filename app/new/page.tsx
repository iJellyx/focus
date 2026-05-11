import IntakeForm from "@/components/IntakeForm";
import Link from "next/link";

export default function NewAuditPage() {
  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-rule">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80">
            <span className="text-xs font-bold tracking-[0.2em] text-green">
              SOCIAL ENVIRO
            </span>
            <span className="text-grey text-sm">·</span>
            <span className="text-sm text-forest font-semibold">
              FOCUS Audits
            </span>
          </Link>
          <div className="flex-1" />
          <Link
            href="/"
            className="text-sm text-grey hover:text-forest font-medium"
          >
            ← Dashboard
          </Link>
        </div>
      </header>
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-forest font-serif mb-1">
            New prospect audit
          </h1>
          <p className="text-grey">
            Capture the prospect's brand, blended numbers, and ad library. The
            AI runs the FOCUS framework against everything and produces an
            editable draft.
          </p>
        </div>
        <IntakeForm />
      </div>
    </main>
  );
}
