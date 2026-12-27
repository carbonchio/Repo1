import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/sancreek/400.css";
import "@fontsource/old-standard-tt/400.css";
import "@fontsource/old-standard-tt/700.css";
import "@fontsource/barlow/latin-400.css";
import "./globals.css";
import "./machine.css";
import { Metals } from "@/components/metals";
import { MotionSwitch } from "@/components/motion-switch";
import { Nav } from "@/components/nav";
import { SideGears } from "@/components/side-gears";
import { getMember } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "VoteTheSong", template: "%s | VoteTheSong" },
  description: "Il gruppo sceglie la prossima canzone da suonare.",
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#1a0f0a" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const member = await getMember();
  return (
    <html lang="it">
      <body>
        <Metals />
        <SideGears />
        {member && <Nav name={member.name} />}
        <main>{children}</main>
        <MotionSwitch />
      </body>
    </html>
  );
}
