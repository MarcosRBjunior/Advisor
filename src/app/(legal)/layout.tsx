import Link from "next/link";

import { messages } from "@/lib/messages";

export default function LegalLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="bg-header px-6 py-4">
        <Link
          href="/"
          className="text-2xl font-semibold focus-visible:outline-2 focus-visible:outline-accent"
        >
          {messages.app.name}
        </Link>
      </header>
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-6 py-8 leading-relaxed [&_h1]:text-3xl [&_h1]:font-semibold [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-semibold [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-6">
        {children}
      </main>
    </>
  );
}
