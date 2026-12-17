import { motion } from "motion/react";
import { EASE } from "./motion";

/**
 * The OmniTridentAi emblem: a continuous cloud outline holding the three-pronged
 * circuit trident. The two are never rendered apart (brand rule).
 */
const CLOUD = "M580 1340 A309 309 0 1 1 530 726 A438 438 0 0 1 1390 726 A309 309 0 1 1 1340 1340";

type Tip = { x: number; y: number; ring: boolean };
type Prong = { lines: string[]; base: { x: number; y: number } | null; tips: Tip[] };

const PRONGS: Prong[] = [
  {
    lines: ["M826 1538 V1012 L782 942", "M826 1318 L648 1140"],
    base: { x: 826, y: 1538 },
    tips: [
      { x: 753, y: 893, ring: true },
      { x: 605, y: 1095, ring: true },
    ],
  },
  { lines: ["M960 1425 V720"], base: null, tips: [{ x: 960, y: 718, ring: false }] },
  {
    lines: ["M1094 1538 V1012 L1138 942", "M1094 1318 L1272 1140"],
    base: { x: 1094, y: 1538 },
    tips: [
      { x: 1167, y: 893, ring: true },
      { x: 1315, y: 1095, ring: true },
    ],
  },
];

const nodeStyle = { transformBox: "fill-box", transformOrigin: "center" } as const;

export function Emblem({
  className = "",
  play = true,
  instant = false,
  highlight = null,
  signals = false,
  delay = 0,
}: {
  className?: string;
  play?: boolean;
  instant?: boolean;
  highlight?: number | null;
  signals?: boolean;
  delay?: number;
}) {
  const drawn = play ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 };
  const popped = play ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 };

  return (
    <svg viewBox="130 270 1660 1380" fill="none" aria-hidden="true" className={className}>
      <motion.path
        d={CLOUD}
        stroke="currentColor"
        strokeWidth={114}
        strokeLinecap="round"
        strokeLinejoin="miter"
        initial={instant ? false : { pathLength: 0, opacity: 0 }}
        animate={drawn}
        transition={{ duration: 1.7, ease: EASE, delay }}
      />
      {PRONGS.map((prong, i) => {
        const d = delay + 0.45 + i * 0.14;
        return (
          <motion.g
            key={i}
            animate={{ opacity: highlight === null || highlight === i ? 1 : 0.2 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            {prong.lines.map((line, j) => (
              <motion.path
                key={line}
                d={line}
                stroke="var(--gold)"
                strokeWidth={62}
                strokeLinecap="round"
                strokeLinejoin="miter"
                initial={instant ? false : { pathLength: 0, opacity: 0 }}
                animate={drawn}
                transition={{ duration: 1, ease: EASE, delay: d + j * 0.25 }}
              />
            ))}
            {prong.base && (
              <motion.circle
                cx={prong.base.x}
                cy={prong.base.y}
                r={68}
                fill="var(--gold)"
                style={nodeStyle}
                initial={instant ? false : { scale: 0, opacity: 0 }}
                animate={popped}
                transition={{ duration: 0.6, ease: EASE, delay: d }}
              />
            )}
            {prong.tips.map((tip, j) => (
              <motion.circle
                key={`${tip.x}-${tip.y}`}
                cx={tip.x}
                cy={tip.y}
                r={tip.ring ? 58 : 83}
                {...(tip.ring
                  ? { stroke: "var(--gold)", strokeWidth: 46 }
                  : { fill: "var(--gold)" })}
                style={nodeStyle}
                initial={instant ? false : { scale: 0, opacity: 0 }}
                animate={popped}
                transition={{ duration: 0.7, ease: EASE, delay: d + 0.7 + j * 0.15 }}
              />
            ))}
            {signals &&
              prong.lines.map((line, j) => (
                <path
                  key={`s-${line}`}
                  d={line}
                  pathLength={1}
                  className="emblem-signal"
                  style={{ animationDelay: `${i * 0.5 + j * 1.1}s` }}
                />
              ))}
          </motion.g>
        );
      })}
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={className}>
      OmniTrident<span className="text-gold">Ai</span>
    </span>
  );
}
