import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Area025 — Spin & Win Big!",
  description: "Spin the wheel and win amazing prizes! Exclusive rewards for new users at Area025.",
  openGraph: {
    title: "Area025 — Spin & Win Big!",
    description: "Spin the wheel and win amazing prizes!",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
