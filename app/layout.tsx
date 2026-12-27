import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import "@fontsource/sancreek/400.css";
import "@fontsource/old-standard-tt/400.css";
import "@fontsource/old-standard-tt/700.css";
import "@fontsource/barlow/latin-400.css";
import "@fontsource/uncial-antiqua/latin-400.css";
import "@fontsource/alegreya/latin-400.css";
import "@fontsource/alegreya/latin-700.css";
import "@fontsource/michroma/latin-400.css";
import "@fontsource/chakra-petch/latin-400.css";
import "@fontsource/chakra-petch/latin-700.css";
import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource/m-plus-rounded-1c/latin-500.css";
import "@fontsource/m-plus-rounded-1c/latin-800.css";
import "./styles/base.css";
import "./styles/motion.css";
import "./styles/steampunk.css";
import "./styles/fantasy.css";
import "./styles/scifi.css";
import "./styles/anime.css";
import { Metals } from "@/components/metals";
import { MotionSwitch } from "@/components/motion-switch";
import { Nav } from "@/components/nav";
import { Backdrop } from "@/components/scenes";
import { ThemeProvider } from "@/components/theme";
import { getMember } from "@/lib/auth";
import { THEME_COOKIE, parseTheme, themeInfo } from "@/lib/themes";

export const metadata: Metadata = {
  title: { default: "VoteTheSong", template: "%s | VoteTheSong" },
  description: "Il gruppo sceglie la prossima canzone da suonare.",
  robots: { index: false },
};
const savedTheme = async () => parseTheme((await cookies()).get(THEME_COOKIE)?.value);

export async function generateViewport(): Promise<Viewport> {
  return { themeColor: themeInfo(await savedTheme()).chrome };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const member = await getMember();
  const theme = await savedTheme();
  return (
    <html lang="it" data-theme={theme}>
      <body>
        <ThemeProvider initial={theme}>
          <Metals />
          <Backdrop />
          {member && <Nav name={member.name} />}
          <main>{children}</main>
          <MotionSwitch picker={!member} />
        </ThemeProvider>
      </body>
    </html>
  );
}
