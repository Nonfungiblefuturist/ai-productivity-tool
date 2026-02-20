import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Creative Focus OS",
  description: "Your daily creative compass - One task. One focus. No decisions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        {children}
      </body>
    </html>
  );
}
