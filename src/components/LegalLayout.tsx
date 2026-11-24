import { Link } from "@tanstack/react-router";

export function LegalLayout({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-10 sm:px-6">
      <Link to="/" className="text-sm font-medium text-primary hover:underline">
        &larr; Back to Today's Taste
      </Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">Last updated: {updated}</p>
      <div className="mt-8 space-y-6 text-[15px] leading-7 text-foreground/90">{children}</div>
    </main>
  );
}

export function LegalSection({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold">{heading}</h2>
      <div className="space-y-3 text-muted-foreground">{children}</div>
    </section>
  );
}
