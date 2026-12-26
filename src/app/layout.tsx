import "./globals.css";

import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { connection } from "next/server";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Travel Advisor",
  description:
    "Encontre restaurantes, atrações e hotéis no mapa do seu próximo destino.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // The security policy uses one nonce per request, so pages cannot be static.
  await connection();

  return (
    <html lang="pt-BR" className={`${geistSans.variable} antialiased`}>
      <body className="bg-canvas font-sans text-ink">{children}</body>
    </html>
  );
}
