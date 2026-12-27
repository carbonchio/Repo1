/** Numero su valvole luminose. Cambiando `value` le cifre si riaccendono. */
export function Nixie({ value }: { value: number }) {
  return (
    <span className="nixie">
      <span className="sr">{value}</span>
      {String(value)
        .split("")
        .map((digit, i) => (
          <span key={`${value}-${i}`} className="valve" aria-hidden>
            <span>{digit}</span>
          </span>
        ))}
    </span>
  );
}
