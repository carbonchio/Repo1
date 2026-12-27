import type { Theme } from "../themes";
import type { Build, FighterId } from "./cast";
import { gearShape } from "./draw";

type Pair = [string, string];
export type Look = {
  /** Finiture metalliche di abiti e strumenti: chiara e d'accento, ognuna con la sua ombra. */
  metal: Pair;
  accent: Pair;
  /** Avambracci e testa del martello del bassista. */
  steel: Pair;
  text: string;
  /** Fondo della pagina del vincitore. */
  stage: string;
  confetti: [string, string];
  builds: Partial<Record<FighterId, Partial<Build>>>;
};

export const LOOKS: Record<Theme, Look> = {
  steampunk: {
    metal: ["#e0b257", "#8f5f20"],
    accent: ["#f1cf80", "#a87327"],
    steel: ["#8b7f74", "#554b43"],
    text: "#ffe9ad",
    stage: "#ffdf8e",
    confetti: ["#b9643a", "#b98232"],
    builds: {},
  },
  fantasy: {
    metal: ["#efc65a", "#a06a1c"],
    accent: ["#7be0bd", "#1f7a5c"],
    steel: ["#c3ccd2", "#74818c"],
    text: "#fff0c0",
    stage: "#cdeed6",
    confetti: ["#4f9a55", "#a02c45"],
    builds: {
      misterx: {
        coat: ["#2c3a3a", "#162021"],
        sleeve: ["#3a4a48", "#1f2a2a"],
        legs: ["#283030", "#141a1a"],
        boots: ["#33261f", "#1b1310"],
        cape: ["#263634", "#111b1b"],
        aura: "#5fe0a0",
        guitar: ["#4a2f5e", "#281737"],
      },
      cantante: {
        hair: ["#7a4a24", "#4a2a12"],
        coat: ["#a8672f", "#6b3d18"],
        sleeve: ["#f1e4c3", "#bfa77a"],
        legs: ["#4f6b35", "#2f431d"],
        aura: "#ffe06a",
        guitar: ["#8a5a30", "#543318"],
      },
      chitarrista1: {
        coat: ["#2f7a4d", "#17472c"],
        sleeve: ["#f1e4c3", "#bfa77a"],
        legs: ["#6b4a2c", "#432c19"],
        boots: ["#8a5a30", "#543318"],
        aura: "#ff8a3c",
        guitar: ["#b8482f", "#74231a"],
        blade: ["#eef2f0", "#98a5a5"],
      },
      bassista: {
        coat: ["#7b2434", "#4a1220"],
        sleeve: ["#c3ccd2", "#74818c"],
        legs: ["#5a4a3a", "#372b20"],
        aura: "#ffcf4a",
        guitar: ["#6a4a8f", "#3b2657"],
      },
      chitarrista2: {
        hair: ["#dfe3f2", "#9aa2c4"],
        coat: ["#3a3f8c", "#20245a"],
        sleeve: ["#3a3f8c", "#20245a"],
        legs: ["#2c2f63", "#191b3f"],
        cape: ["#5b2f8f", "#331856"],
        aura: "#8fe9ff",
        guitar: ["#2f8f7a", "#175447"],
        blade: ["#d7fff0", "#7fc4ae"],
      },
    },
  },
  scifi: {
    metal: ["#eef1f6", "#9aa6bc"],
    accent: ["#ff6a30", "#b5380e"],
    steel: ["#dfe6f0", "#8d99b5"],
    text: "#ffffff",
    stage: "#dbe4ff",
    confetti: ["#ff6a30", "#2746ff"],
    builds: {
      misterx: {
        coat: ["#262c42", "#121627"],
        sleeve: ["#343b56", "#1a1f34"],
        legs: ["#202640", "#0f1324"],
        boots: ["#1b2036", "#0c0f1d"],
        cape: ["#232944", "#0e1224"],
        aura: "#8a6bff",
        guitar: ["#39425f", "#1b2138"],
        blade: ["#8fe3ff", "#3f8dff"],
      },
      cantante: {
        hair: ["#b5793a", "#74461c"],
        coat: ["#1fae8f", "#0f6b58"],
        sleeve: ["#eef1f6", "#9aa6bc"],
        legs: ["#5b6788", "#363f5c"],
        aura: "#4fe0b0",
        guitar: ["#dfe6f0", "#8d99b5"],
        blade: ["#eef1f6", "#8d99b5"],
      },
      chitarrista1: {
        hair: ["#ff5b7f", "#b3224c"],
        coat: ["#ff6a30", "#b5380e"],
        sleeve: ["#eef1f6", "#9aa6bc"],
        legs: ["#2b355c", "#171e3b"],
        boots: ["#eef1f6", "#9aa6bc"],
        aura: "#ff6a30",
        guitar: ["#f3f5fa", "#a3aec4"],
        blade: ["#8fe3ff", "#3f8dff"],
      },
      bassista: {
        coat: ["#e2b93a", "#94701a"],
        sleeve: ["#e8ecf2", "#97a3b9"],
        legs: ["#39425f", "#20273f"],
        boots: ["#e2b93a", "#94701a"],
        aura: "#ffd23f",
        guitar: ["#2b355c", "#141a34"],
      },
      chitarrista2: {
        hair: ["#7fe0ff", "#2f8fc4"],
        coat: ["#2746ff", "#1424a0"],
        sleeve: ["#2746ff", "#1424a0"],
        legs: ["#eef1f6", "#9aa6bc"],
        boots: ["#2b355c", "#141a34"],
        aura: "#6fd6ff",
        guitar: ["#7a4dff", "#4420b8"],
        blade: ["#ffffff", "#a3aec4"],
      },
    },
  },
  anime: {
    metal: ["#ffe14a", "#f0a01e"],
    accent: ["#ff7fb2", "#d3407c"],
    steel: ["#fff7ea", "#d9c8c0"],
    text: "#ffffff",
    stage: "#fff2a8",
    confetti: ["#ff7fb2", "#4db8ff"],
    builds: {
      misterx: {
        coat: ["#2b2440", "#151024"],
        sleeve: ["#3b3258", "#1e1832"],
        legs: ["#251f38", "#120e1f"],
        boots: ["#1d182d", "#0d0a17"],
        cape: ["#2a2342", "#120d22"],
        aura: "#a06bff",
        guitar: ["#e2283c", "#97121f"],
        blade: ["#ffe14a", "#f0a01e"],
      },
      cantante: {
        hair: ["#6b4a2e", "#3f2a18"],
        coat: ["#3fbf7f", "#1f8553"],
        sleeve: ["#ffffff", "#c9d0e6"],
        legs: ["#2f3a78", "#1b2350"],
        aura: "#7be06a",
        guitar: ["#fff7ea", "#c9b8b0"],
      },
      chitarrista1: {
        hair: ["#ff7a2e", "#c9440f"],
        coat: ["#23233a", "#101020"],
        sleeve: ["#ffffff", "#c9d0e6"],
        legs: ["#23233a", "#101020"],
        boots: ["#ff4f5e", "#b51f38"],
        aura: "#ff7a3c",
        guitar: ["#ffcf2e", "#dd8a12"],
        blade: ["#ffffff", "#bcc6dd"],
      },
      bassista: {
        coat: ["#e23c4e", "#98172e"],
        sleeve: ["#e23c4e", "#98172e"],
        legs: ["#3f63b8", "#263f80"],
        boots: ["#ffffff", "#bcc6dd"],
        aura: "#ffcf2e",
        guitar: ["#35b27c", "#177350"],
      },
      chitarrista2: {
        hair: ["#ff8fc0", "#cf4a8c"],
        coat: ["#5fc8ff", "#2f86cf"],
        sleeve: ["#ffffff", "#c9d0e6"],
        legs: ["#2f3a78", "#1b2350"],
        boots: ["#ffffff", "#bcc6dd"],
        aura: "#ff7fb2",
        guitar: ["#a06bff", "#6334c4"],
        blade: ["#ffffff", "#bcc6dd"],
      },
    },
  },
};

/** Il pezzetto che vola via dai colpi e scende sul vincitore: ingranaggio, stella, esagono o petalo. */
export function spark(theme: Theme, r: number, teeth: number): Path2D {
  if (theme === "steampunk") return gearShape(r, teeth);
  const p = new Path2D();
  if (theme === "anime") {
    p.moveTo(0, r);
    p.bezierCurveTo(-r * 1.1, 0, -r * 0.6, -r, -r * 0.2, -r);
    p.lineTo(0, -r * 0.65);
    p.lineTo(r * 0.2, -r);
    p.bezierCurveTo(r * 0.6, -r, r * 1.1, 0, 0, r);
    return p;
  }
  const points = theme === "fantasy" ? 8 : 6;
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const d = theme === "fantasy" && i % 2 ? r * 0.4 : r;
    p.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  p.closePath();
  return p;
}
