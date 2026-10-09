import { Edge, GeometryCanvas, Label } from "./GeometryCanvas";
import { niceTicks } from "./geometry";
import type { NumberLineSpec, VisualProps } from "./types";
export function NumberLine({
  spec,
  ...props
}: { spec: NumberLineSpec } & VisualProps) {
  const [lo, hi] = spec.range,
    x = (n: number) => 42 + ((n - lo) / (hi - lo)) * 276;
  return (
    <GeometryCanvas {...spec} {...props}>
      <Edge a={[30, 165]} b={[330, 165]} arrow />
      {niceTicks(lo, hi).map((n, i) => (
        <g key={i}>
          <Edge a={[x(n), 159]} b={[x(n), 171]} />
          <Label at={[x(n), 192]}>{Number(n.toPrecision(3))}</Label>
        </g>
      ))}
      {spec.intervals.map((interval, i) => {
        const a = interval.from === null ? lo : Math.max(lo, interval.from),
          b = interval.to === null ? hi : Math.min(hi, interval.to),
          y = 125 - i * 28;
        if (a > b) return null;
        return (
          <g key={i} data-element={`interval:${i}`} className="mv-highlight">
            <Edge a={[x(a), y]} b={[x(b), y]} arrow={interval.to === null} />
            {[
              [interval.from, interval.closedFrom],
              [interval.to, interval.closedTo],
            ].map(([n, closed], j) =>
              typeof n === "number" && n >= lo && n <= hi ? (
                <circle
                  key={j}
                  className={`mv-endpoint ${closed ? "mv-closed" : ""}`}
                  cx={x(n)}
                  cy={y}
                  r="5"
                />
              ) : null,
            )}
            {interval.from === null && (
              <path
                className="mv-edge"
                d={`M${x(lo) + 8} ${y - 5} L${x(lo)} ${y} L${x(lo) + 8} ${y + 5}`}
              />
            )}
            <Label at={[(x(a) + x(b)) / 2, y - 16]}>
              {interval.label ??
                `${interval.closedFrom ? "[" : "("}${interval.from ?? "−∞"}; ${interval.to ?? "+∞"}${interval.closedTo ? "]" : ")"}`}
            </Label>
          </g>
        );
      })}
    </GeometryCanvas>
  );
}
