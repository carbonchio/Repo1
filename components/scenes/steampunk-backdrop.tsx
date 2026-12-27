import { placeGears } from "@/lib/gears";
import { GearTrain } from "../gear";

const LEFT = placeGears(
  [
    { teeth: 34, metal: "iron" },
    { teeth: 14, metal: "copper", from: 0, angle: -62 },
    { teeth: 22, metal: "brass", from: 1, angle: -118 },
    { teeth: 12, metal: "iron", from: 2, angle: -50 },
  ],
  12,
  20,
  720,
);
const RIGHT = placeGears(
  [
    { teeth: 30, metal: "brass" },
    { teeth: 16, metal: "iron", from: 0, angle: 118 },
    { teeth: 26, metal: "copper", from: 1, angle: 62 },
  ],
  12,
  300,
  260,
);

/** Grandi ruote ai lati della pagina, dietro al contenuto. Solo sugli schermi larghi. */
export function SteampunkBackdrop() {
  return (
    <div className="side-gears" aria-hidden>
      <div className="side left">
        <GearTrain gears={LEFT} module={12} width={320} height={960} />
      </div>
      <div className="side right">
        <GearTrain gears={RIGHT} module={12} width={320} height={960} />
      </div>
    </div>
  );
}
