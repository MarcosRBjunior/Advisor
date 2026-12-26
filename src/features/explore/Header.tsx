import { messages } from "@/lib/messages";

export function Header() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 bg-header px-6 py-4">
      <h1 className="text-2xl font-semibold">{messages.app.name}</h1>
      <p>{messages.app.tagline}</p>
    </header>
  );
}
