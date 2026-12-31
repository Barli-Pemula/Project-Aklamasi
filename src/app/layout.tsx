import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Lora, Nunito_Sans } from "next/font/google";
import "./globals.css";

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "SAGARA Intelijen Pariwisata Berkelanjutan",
    template: "%s | SAGARA",
  },
  description:
    "Sistem Analitik Geospasial untuk mendukung tata kelola pariwisata berkelanjutan di Bali.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${nunitoSans.variable} ${lora.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
