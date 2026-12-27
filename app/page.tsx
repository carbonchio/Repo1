import { Ranking } from "@/components/ranking";
import { requireMember } from "@/lib/auth";

export default async function Home() {
  await requireMember();
  return <Ranking />;
}
