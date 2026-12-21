import type { QuestionCategory } from "../types";
import {
  LEVEL_LABELS,
  MAP_CATEGORIES,
  MAP_LABELS,
  readyForDiagnos,
  type MapLevel,
  type ReadingMap,
} from "../progress";

// ============================================================================
// Läskartan: en cirkel med en "tårtbit" per förmåga och tre ringar per bit.
// Varje nivå har sin färg: gult = bra start, ljusgrönt = på god väg och
// mörkgrönt = du är där! Fyllningen har mjuka, vågiga kanter som löper ihop
// mellan bitarna. Grönt betyder redo.
// ============================================================================

const YELLOW = "#F2C744";
const LIGHT_GREEN = "#52B256";
const DARK_GREEN = "#3B9441";
/** Färgen på varje ring, inifrån och ut. */
const RING_COLORS = [YELLOW, LIGHT_GREEN, DARK_GREEN];
const OUTLINE = "#C9CAD6";
const PURPLE = "#6248C9";

/** Ringarnas inner- och ytterradie, inifrån och ut. */
const RINGS: [number, number][] = [
  [30, 62],
  [66, 98],
  [102, 134],
];
const INNER = RINGS[0][0];
const OUTER = RINGS[2][1];
const SLICE = 360 / (MAP_CATEGORIES.length + 1); // + biten "Redo för slutdiagnos"
const PAD = 2.5;

/** Punkt på cirkeln. Vinkeln räknas i grader medurs från klockan tolv. */
function point(r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [r * Math.sin(rad), -r * Math.cos(rad)];
}

const f = (n: number) => n.toFixed(2);

function arcPath(r1: number, r2: number, from: number, to: number): string {
  const [x1, y1] = point(r2, from);
  const [x2, y2] = point(r2, to);
  const [x3, y3] = point(r1, to);
  const [x4, y4] = point(r1, from);
  const large = to - from > 180 ? 1 : 0;
  return `M${f(x1)} ${f(y1)} A${r2} ${r2} 0 ${large} 1 ${f(x2)} ${f(y2)} L${f(x3)} ${f(y3)} A${r1} ${r1} 0 ${large} 0 ${f(x4)} ${f(y4)} Z`;
}

/** Bara bågen, utan fyllning: hjälplinjen mellan två ringar. */
function arcLine(r: number, from: number, to: number): string {
  const [x1, y1] = point(r, from);
  const [x2, y2] = point(r, to);
  return `M${f(x1)} ${f(y1)} A${r} ${r} 0 0 1 ${f(x2)} ${f(y2)}`;
}

/**
 * Den vågiga ytterkanten för ring nummer `ring`. Kanten beror bara på vinkeln,
 * så två grannbitar på samma nivå möts utan skarv. Den gula ringen får en
 * topp mitt i varje bit, som en stjärna; de gröna böljar friare.
 */
function wavyRadius(ring: number, deg: number): number {
  const t = (deg * Math.PI) / 180;
  switch (ring) {
    case 0:
      return 55 + 7 * Math.cos(6 * (t - Math.PI / 6));
    case 1:
      return 90 + 5 * Math.sin(3 * t + 0.6) + 3 * Math.sin(5 * t + 2.1);
    default:
      return 124 + 6 * Math.sin(2 * t + 1.3) + 3 * Math.sin(7 * t + 0.4);
  }
}

/** Fylld yta från mitten ut till ringens vågiga kant, inom en bit. */
function blobPath(ring: number, from: number, to: number): string {
  const steps = Math.max(8, Math.ceil(to - from));
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const deg = from + ((to - from) * i) / steps;
    const [x, y] = point(wavyRadius(ring, deg), deg);
    pts.push(`${f(x)} ${f(y)}`);
  }
  const [ix, iy] = point(INNER, to);
  const [jx, jy] = point(INNER, from);
  return `M${pts.join(" L")} L${f(ix)} ${f(iy)} A${INNER} ${INNER} 0 0 0 ${f(jx)} ${f(jy)} Z`;
}

function summary(map: ReadingMap): string {
  return MAP_CATEGORIES.map((c) => `${MAP_LABELS[c]}: ${LEVEL_LABELS[map[c]]}`).join(", ");
}

export function ReadingMapChart({
  map,
  mini = false,
  selected = null,
  onSelect,
}: {
  map: ReadingMap;
  /** Liten version utan text, för sidhuvudet. */
  mini?: boolean;
  selected?: QuestionCategory | null;
  onSelect?: (category: QuestionCategory) => void;
}) {
  const ready = readyForDiagnos(map);
  const readyFrom = MAP_CATEGORIES.length * SLICE + PAD;
  const readyTo = 360 - PAD;
  const [readyX, readyY] = point(86, (readyFrom + readyTo) / 2);
  const stroke = mini ? 3 : 1.5;

  return (
    <svg
      viewBox={mini ? "-140 -140 280 280" : "-270 -165 540 335"}
      className={mini ? "h-11 w-11" : "w-full max-w-[560px]"}
      role="img"
      aria-label={`Min läskarta. ${summary(map)}.`}
    >
      {MAP_CATEGORIES.map((category, i) => {
        const level = map[category];
        const from = i * SLICE + PAD;
        const to = (i + 1) * SLICE - PAD;
        const mid = (from + to) / 2;
        const [lx, ly] = point(152, mid);
        const side = Math.sin((mid * Math.PI) / 180);
        const interactive = !mini && !!onSelect;
        const isSelected = selected === category;
        return (
          <g
            key={category}
            {...(interactive && {
              role: "button",
              tabIndex: 0,
              "aria-label": `${MAP_LABELS[category]}: ${LEVEL_LABELS[level]}. Visa tips av Edda.`,
              "aria-pressed": isSelected,
              onClick: () => onSelect(category),
              onKeyDown: (e: React.KeyboardEvent) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(category);
                }
              },
              className: "cursor-pointer outline-none [&:focus-visible_.slice-outline]:stroke-[#3B62E3]",
            })}
          >
            {/* Biten och hjälplinjerna mellan ringarna */}
            <path d={arcPath(INNER, OUTER, from, to)} fill="#FFFFFF" />
            {!mini &&
              RINGS.slice(0, 2).map(([, r2], ring) => (
                <path
                  key={ring}
                  d={arcLine((r2 + RINGS[ring + 1][0]) / 2, from, to)}
                  fill="none"
                  stroke={OUTLINE}
                  strokeWidth={stroke}
                />
              ))}
            {/* Fyllningen: ytterst först, så att de inre färgerna hamnar ovanpå */}
            {[2, 1, 0]
              .filter((ring) => ring < level)
              .map((ring) => (
                <path key={ring} d={blobPath(ring, from, to)} fill={RING_COLORS[ring]} />
              ))}
            <path
              className="slice-outline"
              d={arcPath(INNER, OUTER, from, to)}
              fill="none"
              stroke={isSelected ? PURPLE : OUTLINE}
              strokeWidth={isSelected ? stroke * 2 : stroke}
            />
            {!mini && (
              <text
                x={lx}
                y={ly}
                dominantBaseline="middle"
                textAnchor={side > 0.3 ? "start" : side < -0.3 ? "end" : "middle"}
                fontSize={19}
                fill={level > 0 || isSelected ? "#18181B" : "#9CA3AF"}
                className="font-whiteboard"
              >
                {MAP_LABELS[category]}
              </text>
            )}
          </g>
        );
      })}

      {/* Sista biten: redo för slutdiagnosen */}
      <path
        d={arcPath(INNER, OUTER, readyFrom, readyTo)}
        fill={ready ? DARK_GREEN : "#F1F2F6"}
        stroke={ready ? "none" : OUTLINE}
        strokeWidth={stroke}
        strokeDasharray={ready ? undefined : "5 4"}
      />
      {!mini && (
        <text
          textAnchor="middle"
          fontSize={14}
          fill={ready ? "#FFFFFF" : "#71717A"}
          className="font-whiteboard"
        >
          <tspan x={readyX} y={readyY - 4}>
            Redo för
          </tspan>
          <tspan x={readyX} y={readyY + 13}>
            slutdiagnos
          </tspan>
        </text>
      )}

      {/* Edda i mitten */}
      <circle r={26} fill="#FFFFFF" />
      <circle r={21} fill={PURPLE} />
      <rect x={-8} y={-6} width={4.5} height={11} rx={2.25} fill="#FFFFFF" />
      <rect x={3.5} y={-6} width={4.5} height={11} rx={2.25} fill="#FFFFFF" />
    </svg>
  );
}

/** Förklaringen under kartan: en färg per nivå. */
export function ReadingMapLegend() {
  const items = ([1, 2, 3] as const).map((level) => ({
    label: LEVEL_LABELS[level],
    fill: RING_COLORS[level - 1],
  }));
  return (
    <ul className="flex flex-wrap justify-center gap-x-7 gap-y-2">
      {items.map((it) => (
        <li key={it.label} className="font-whiteboard flex items-center gap-2.5 text-xl text-zinc-800">
          <span className="block h-4 w-9 rounded-[6px]" style={{ background: it.fill }} />
          {it.label}
        </li>
      ))}
    </ul>
  );
}

/** Den lilla "tårtbiten" som Edda ger efter ett bedömt svar. */
export function LevelWedge({ level }: { level: MapLevel; category?: QuestionCategory }) {
  const rings: [number, number][] = [
    [14, 26],
    [30, 42],
    [46, 58],
  ];
  return (
    <span className="flex shrink-0 flex-col items-center gap-1">
      <svg viewBox="-34 -61 68 51" className="h-12 w-16" aria-hidden>
        {rings.map(([r1, r2], ring) => (
          <path
            key={ring}
            d={arcPath(r1, r2, -32, 32)}
            fill={ring < level ? RING_COLORS[ring] : "#FFFFFF"}
            stroke={ring < level ? "none" : OUTLINE}
            strokeWidth={2}
          />
        ))}
      </svg>
      <span className="text-center text-xs text-zinc-500">{LEVEL_LABELS[level]}</span>
    </span>
  );
}
