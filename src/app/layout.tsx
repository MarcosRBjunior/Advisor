import "./globals.css";

import type { Metadata } from "next";
import { Geist } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Travel Advisor",
  description:
    "Encontre restaurantes, atrações e hotéis no mapa do seu próximo destino.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} antialiased`}>
      <body className="bg-canvas font-sans text-ink">{children}</body>
    </html>
  );
}
