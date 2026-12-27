import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getServerSession, type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { getPool } from "./db";
import { parseBandEmails } from "./rules";
import { upsertUser } from "./store";

const isMember = (email: string | null | undefined) =>
  !!email && parseBandEmails(process.env.BAND_EMAILS).has(email.toLowerCase());

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      authorization: { params: { prompt: "select_account" } },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/accedi", error: "/accedi" },
  callbacks: {
    signIn({ profile }) {
      const google = profile as { email?: string; email_verified?: boolean } | undefined;
      return google?.email_verified === true && isMember(google.email);
    },
  },
};

export type Member = { id: number; name: string };

/** Il membro collegato, oppure null. L'elenco delle email si ricontrolla a ogni richiesta. */
export const getMember = cache(async (): Promise<Member | null> => {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!email || !isMember(email)) return null;
  const name = session.user?.name?.trim() || email.split("@")[0];
  return { id: await upsertUser(getPool(), email, name), name };
});

export async function requireMember(): Promise<Member> {
  return (await getMember()) ?? redirect("/accedi");
}
