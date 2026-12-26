import type { ReactNode } from "react";

import { messages } from "@/lib/messages";

interface HeaderProps {
  children: ReactNode;
}

export function Header({ children }: HeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-header px-6 py-3">
      <h1 className="text-2xl font-semibold">{messages.app.name}</h1>
      <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 sm:w-auto">
        <p>{messages.app.tagline}</p>
        {children}
      </div>
    </header>
  );
}
