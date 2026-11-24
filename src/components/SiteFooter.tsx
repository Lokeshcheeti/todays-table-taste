import { Link } from "@tanstack/react-router";
import { Info, Utensils } from "lucide-react";

const footerLinks = [
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms of Service" },
  { to: "/guidelines", label: "Community Guidelines" },
  { to: "/contact", label: "Contact Us" },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
              <Utensils aria-hidden="true" className="size-4" />
            </span>
            <span className="text-sm font-semibold">Today's Taste</span>
          </div>
          <nav aria-label="Legal pages" className="flex flex-wrap gap-x-5 gap-y-2">
            {footerLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground hover:underline"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-6 flex items-start gap-2 rounded-md border border-border bg-background px-4 py-3">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <p className="text-xs leading-5 text-muted-foreground">
            Today's Taste is only a review platform. We do not cook food or guarantee quality.
            Please check with the restaurant.
          </p>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Today's Taste · Karimnagar
        </p>
      </div>
    </footer>
  );
}
