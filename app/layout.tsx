import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "Workshop KB",
  description: "Kunskapsbas för workshopdesign",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sv">
      <body className="min-h-screen bg-stone-50 text-stone-900">
        <Nav />
        <main className="ml-16 px-10 py-10">
          <div className="max-w-3xl">{children}</div>
        </main>
      </body>
    </html>
  );
}
