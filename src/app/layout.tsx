import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TarkamIn ID — Cari Sparing Futsal Mudah",
  description:
    "Platform untuk mencari sparing futsal, booking lapangan, dan mempertemukan tim-tim futsal seluruh Indonesia.",
  keywords: ["futsal", "sparing", "booking lapangan", "tim futsal", "Indonesia"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
