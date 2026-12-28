"use server";

import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { UserError } from "@/lib/rules";
import {
  addSong,
  getRanking,
  rechooseMisterX,
  removeSong,
  renewRepertoire,
  setVote,
  type RankedSong,
} from "@/lib/store";
import { searchYouTube, type Suggestion } from "@/lib/youtube";

export type Result<T = null> = { ok: true; data: T } | { ok: false; message: string };

// Gli argomenti arrivano dal browser: i tipi TypeScript qui non garantiscono nulla.
const text = (value: unknown) => (typeof value === "string" ? value : "");

async function attempt<T>(run: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await run() };
  } catch (error) {
    if (error instanceof UserError) return { ok: false, message: error.message };
    console.error(error);
    return { ok: false, message: "Qualcosa non ha funzionato e non è stato salvato nulla. Riprova." };
  }
}

export async function searchAction(title: string, artist: string): Promise<Result<Suggestion[]>> {
  await requireMember();
  return attempt(() => searchYouTube(getPool(), text(title), text(artist)));
}

export async function addSongAction(song: { title: string; artist: string; videoId: string | null }): Promise<Result> {
  const member = await requireMember();
  return attempt(async () => {
    const videoId = song?.videoId ?? null;
    if (videoId !== null && !/^[\w-]{11}$/.test(text(videoId))) throw new UserError("Il video scelto non è valido.");
    await addSong(getPool(), member.id, { title: text(song?.title), artist: text(song?.artist), videoId });
    revalidatePath("/canzoni");
    return null;
  });
}

export async function removeSongAction(songId: number): Promise<Result> {
  const member = await requireMember();
  return attempt(async () => {
    if (!Number.isSafeInteger(songId)) throw new UserError("Canzone non valida.");
    await removeSong(getPool(), member.id, songId);
    revalidatePath("/canzoni");
    return null;
  });
}

export async function voteAction(songId: number, value: number | null): Promise<Result> {
  const member = await requireMember();
  return attempt(async () => {
    if (!Number.isSafeInteger(songId)) throw new UserError("Canzone non valida.");
    await setVote(getPool(), member.id, songId, value);
    revalidatePath("/voti");
    return null;
  });
}

export async function rankingAction(): Promise<Result<RankedSong[]>> {
  await requireMember();
  return attempt(() => getRanking(getPool()));
}

export async function misterXAction(): Promise<Result> {
  await requireMember();
  return attempt(async () => {
    await rechooseMisterX(getPool());
    revalidatePath("/voti");
    return null;
  });
}

export async function repertoireAction(): Promise<Result> {
  await requireMember();
  return attempt(async () => {
    await renewRepertoire(getPool());
    revalidatePath("/voti");
    return null;
  });
}
