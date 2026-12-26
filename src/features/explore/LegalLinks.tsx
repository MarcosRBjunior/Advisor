import Link from "next/link";

import { messages } from "@/lib/messages";

const LINKS = [
  { href: "/privacy", label: messages.legal.privacy },
  { href: "/terms", label: messages.legal.terms },
] as const;

export function LegalLinks() {
  return (
    <nav aria-label={messages.legal.title} className="mt-6 flex gap-4 text-sm">
      {LINKS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className="text-ink-muted underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
