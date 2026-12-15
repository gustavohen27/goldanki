import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Goldanki — Defiatize.",
  description: "A new way to buy and sell. Discover products and services in a peer-to-peer marketplace."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}