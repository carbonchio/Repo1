"use client";

import { useTheme } from "../theme";
import { AnimeBackdrop, AnimeMachine, AnimeWindow } from "./anime";
import { FantasyBackdrop, FantasyMachine, FantasyWindow } from "./fantasy";
import { ScifiBackdrop, ScifiMachine, ScifiWindow } from "./scifi";
import { SteampunkBackdrop } from "./steampunk-backdrop";
import { SteampunkMachine } from "./steampunk-machine";
import { SteampunkWindow } from "./steampunk-window";

const SCENES = {
  steampunk: { Backdrop: SteampunkBackdrop, Machine: SteampunkMachine, Window: SteampunkWindow },
  fantasy: { Backdrop: FantasyBackdrop, Machine: FantasyMachine, Window: FantasyWindow },
  scifi: { Backdrop: ScifiBackdrop, Machine: ScifiMachine, Window: ScifiWindow },
  anime: { Backdrop: AnimeBackdrop, Machine: AnimeMachine, Window: AnimeWindow },
};

/** Decorazioni fisse dietro la pagina. */
export function Backdrop() {
  const { Backdrop } = SCENES[useTheme().theme];
  return <Backdrop />;
}

/** La scena sopra "Genera classifica"; `running` mentre si sommano i voti. */
export function Machine({ running }: { running: boolean }) {
  const { Machine } = SCENES[useTheme().theme];
  return <Machine running={running} />;
}

/** L'illustrazione della pagina di accesso. */
export function LoginWindow() {
  const { Window } = SCENES[useTheme().theme];
  return <Window />;
}
