import type { Metadata } from "next";
import { MySongs } from "@/components/my-songs";
import { requireMember } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { listMySongs } from "@/lib/store";

export const metadata: Metadata = { title: "Le mie canzoni" };

export default async function SongsPage() {
  const member = await requireMember();
  return <MySongs songs={await listMySongs(getPool(), member.id)} />;
}
