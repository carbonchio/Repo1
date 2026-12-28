import type { Metadata } from "next";
import Link from "next/link";
import { Ballot } from "@/components/ballot";
import { MisterX } from "@/components/mister-x";
import { requireMember } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { getMisterX, listRepertoire, listVotableSongs } from "@/lib/store";

export const metadata: Metadata = { title: "I miei voti" };

export default async function VotesPage() {
  const member = await requireMember();
  const [songs, misterX, repertoire] = await Promise.all([
    listVotableSongs(getPool(), member.id),
    getMisterX(getPool()),
    listRepertoire(getPool()),
  ]);
  return (
    <>
      <div className="head">
        <h1>I miei voti</h1>
        <p>
          Da 1 a 30: più alto è il voto, più vuoi suonarla. Ogni voto si usa una volta sola. Qui vedi e cambi soltanto i
          tuoi voti: quelli degli altri membri restano segreti.
        </p>
      </div>
      {songs.length ? (
        <Ballot songs={songs} />
      ) : (
        <p className="empty panel">
          Non c’è ancora nessuna canzone da votare. <Link href="/canzoni">Proponi la prima</Link>.
        </p>
      )}
      {misterX && <MisterX {...misterX} repertoire={repertoire} />}
    </>
  );
}
