import type { ReactNode } from "react";

interface ExternalLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

/** Opens a new tab that has no access to this page. */
export function ExternalLink({
  href,
  children,
  className = "",
}: ExternalLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`text-accent underline focus-visible:outline-2 focus-visible:outline-accent ${className}`}
    >
      {children}
    </a>
  );
}
