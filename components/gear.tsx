import type { CSSProperties, ReactNode } from "react";
import { gearPath, outerRadius, type Metal, type PlacedGear } from "@/lib/gears";

/** Secondi per dente: le ruote grandi girano più piano, come in un vero treno di ingranaggi. */
const SECONDS_PER_TOOTH = 0.9;

export function Gear({
  teeth,
  metal,
  module = 10,
  phase = 0,
  reverse = false,
  className = "",
  style,
}: {
  teeth: number;
  metal: Metal;
  module?: number;
  phase?: number;
  reverse?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const r = outerRadius(teeth, module);
  const pitch = (module * teeth) / 2;
  const screws = Array.from({ length: 6 }, (_, i) => (i * Math.PI) / 3);
  return (
    <span
      className={`gear ${className}`}
      style={{ ...style, rotate: `${((phase * 180) / Math.PI).toFixed(3)}deg` }}
      aria-hidden
    >
      <svg
        viewBox={`${-r} ${-r} ${2 * r} ${2 * r}`}
        className="turn"
        style={{
          animationDuration: `${teeth * SECONDS_PER_TOOTH}s`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        <path
          d={gearPath(teeth, module)}
          fill={`url(#${metal})`}
          fillRule="evenodd"
          stroke="#1c0e06"
          strokeWidth={module * 0.12}
        />
        <g fill="none" stroke="#1c0e06" strokeOpacity={0.45} strokeWidth={module * 0.1}>
          <circle r={pitch - module * 1.5} />
          <circle r={pitch * 0.29} />
          <circle r={pitch * 0.13} />
        </g>
        {screws.map((a) => (
          <circle
            key={a}
            cx={(pitch * 0.21 * Math.cos(a)).toFixed(2)}
            cy={(pitch * 0.21 * Math.sin(a)).toFixed(2)}
            r={pitch * 0.028}
            fill="#2a160a"
          />
        ))}
      </svg>
    </span>
  );
}

/** Ruote dentro un riquadro con coordinate virtuali `width` x `height`, che si ridimensiona con la pagina. */
export function GearTrain({
  gears,
  module,
  width,
  height,
  children,
}: {
  gears: PlacedGear[];
  module: number;
  width: number;
  height: number;
  children?: ReactNode;
}) {
  return (
    <>
      {gears.map((g, i) => {
        const r = outerRadius(g.teeth, module);
        return (
          <Gear
            key={i}
            teeth={g.teeth}
            metal={g.metal}
            module={module}
            phase={g.phase}
            reverse={g.reverse}
            style={{
              left: `${(((g.x - r) / width) * 100).toFixed(3)}%`,
              top: `${(((g.y - r) / height) * 100).toFixed(3)}%`,
              width: `${(((2 * r) / width) * 100).toFixed(3)}%`,
            }}
          />
        );
      })}
      {children}
    </>
  );
}
