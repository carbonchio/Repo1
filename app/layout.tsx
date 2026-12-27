import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/covered-by-your-grace/400.css";
import "./globals.css";
import { Nav } from "@/components/nav";
import { getMember } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "VoteTheSong", template: "%s | VoteTheSong" },
  description: "Il gruppo sceglie la prossima canzone da suonare.",
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#1d3b49" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const member = await getMember();
  return (
    <html lang="it">
      <body>
        {member && <Nav name={member.name} />}
        <main>{children}</main>
      </body>
    </html>
  );
}
