import { useMemo, type CSSProperties } from "react";
import { createSeededRandom, hashString } from "./arrivalThemes";
import type { ArrivalTheme, BridgeKind } from "./types";

interface RiverfrontProps {
  theme: ArrivalTheme;
  seed: string;
}

const REFLECTION_COLORS = [
  "rgba(255, 206, 138, 0.72)",
  "rgba(255, 176, 92, 0.58)",
  "rgba(184, 214, 226, 0.42)",
  "rgba(255, 132, 96, 0.4)",
  "rgba(240, 224, 186, 0.55)",
];

function BridgeGeometry({ kind }: { kind: BridgeKind }) {
  if (kind === "arch") {
    return (
      <g className="arrival-bridge__lines">
        <path d="M 40 140 Q 600 4 1160 140" />
        <path d="M 40 140 L 1160 140" className="arrival-bridge__deck" />
        <rect x="40" y="140" width="1120" height="7" className="arrival-bridge__slab" />
        {Array.from({ length: 14 }, (_, index) => {
          const x = 90 + index * 78;
          const t = (x - 40) / 1120;
          const archY = 140 - Math.sin(Math.PI * t) * 118;
          return <line key={index} x1={x} y1={archY} x2={x} y2={140} />;
        })}
        <rect x="196" y="140" width="26" height="40" className="arrival-bridge__pier" />
        <rect x="978" y="140" width="26" height="40" className="arrival-bridge__pier" />
      </g>
    );
  }

  if (kind === "cable") {
    return (
      <g className="arrival-bridge__lines">
        <path d="M 40 58 Q 600 16 1160 58" />
        <path d="M 40 140 L 1160 140" className="arrival-bridge__deck" />
        <rect x="40" y="140" width="1120" height="7" className="arrival-bridge__slab" />
        <rect x="336" y="22" width="16" height="124" className="arrival-bridge__tower" />
        <rect x="848" y="22" width="16" height="124" className="arrival-bridge__tower" />
        {Array.from({ length: 9 }, (_, index) => {
          const x1 = 40 + index * 34;
          const y1 = 42;
          const x2 = 344;
          return <line key={`l-${index}`} x1={x1} y1={y1} x2={x2 - index * 4} y2={140} />;
        })}
        {Array.from({ length: 9 }, (_, index) => {
          const x1 = 1160 - index * 34;
          const x2 = 856;
          return <line key={`r-${index}`} x1={x1} y1={42} x2={x2 + index * 4} y2={140} />;
        })}
        <rect x="196" y="140" width="24" height="40" className="arrival-bridge__pier" />
        <rect x="988" y="140" width="24" height="40" className="arrival-bridge__pier" />
      </g>
    );
  }

  const panels = 18;
  const topY = 52;
  const deckY = 138;
  return (
    <g className="arrival-bridge__lines">
      <path d={`M 20 ${topY} L 1180 ${topY}`} />
      <path d={`M 20 ${deckY} L 1180 ${deckY}`} className="arrival-bridge__deck" />
      <rect x="20" y={deckY - 1} width="1160" height="7" className="arrival-bridge__slab" />
      {Array.from({ length: panels + 1 }, (_, index) => {
        const x = 20 + (1160 / panels) * index;
        return <line key={`v-${index}`} x1={x} y1={topY} x2={x} y2={deckY} />;
      })}
      {Array.from({ length: panels }, (_, index) => {
        const x = 20 + (1160 / panels) * index;
        const step = 1160 / panels;
        return <line key={`d-${index}`} x1={x} y1={deckY} x2={x + step} y2={topY} />;
      })}
      <path d={`M 20 ${topY} L 590 ${topY - 30} L 1180 ${topY}`} />
      <rect x="196" y={deckY} width="26" height="42" className="arrival-bridge__pier" />
      <rect x="978" y={deckY} width="26" height="42" className="arrival-bridge__pier" />
    </g>
  );
}

export default function Riverfront({ theme, seed }: RiverfrontProps) {
  const reflections = useMemo(() => {
    const random = createSeededRandom(hashString(`river:${seed}:${theme.id}`));
    return Array.from({ length: 34 }, (_, index) => ({
      id: index,
      left: 0.5 + random() * 69,
      width: 0.16 + random() * 0.9,
      height: 18 + random() * 52,
      color: REFLECTION_COLORS[index % REFLECTION_COLORS.length],
      opacity: 0.2 + random() * 0.36,
      blur: 0.5 + random() * 1.5,
      delay: -random() * 7,
      duration: 4 + random() * 5,
    }));
  }, [seed, theme.id]);

  const bankLights = useMemo(() => {
    const random = createSeededRandom(hashString(`bank:${seed}:${theme.id}`));
    return Array.from({ length: 34 }, (_, index) => ({
      id: index,
      left: random() * 100,
      top: random() * 6,
      size: 1.4 + random() * 2.2,
      warm: random() > 0.32,
      delay: -random() * 4,
    }));
  }, [seed, theme.id]);

  return (
    <div className="arrival-river" aria-hidden="true">
      <div className="arrival-river__water" />
      <div className="arrival-river__shimmer" />

      <div className="arrival-reflections">
        {reflections.map((reflection) => (
          <i
            key={reflection.id}
            style={{
              left: `${reflection.left}%`,
              width: `${reflection.width}%`,
              height: `${reflection.height}%`,
              background: `linear-gradient(180deg, ${reflection.color}, transparent 92%)`,
              opacity: reflection.opacity,
              filter: `blur(${reflection.blur}px)`,
              animationDelay: `${reflection.delay}s`,
              animationDuration: `${reflection.duration}s`,
            } as CSSProperties}
          />
        ))}
      </div>

      <div className="arrival-river__moon-column" />

      <div className="arrival-bridge">
        <svg viewBox="0 0 1200 200" preserveAspectRatio="none" role="presentation">
          <BridgeGeometry kind={theme.bridge} />
        </svg>
        <div className="arrival-bridge__lights">
          {Array.from({ length: 16 }, (_, index) => (
            <i key={index} style={{ left: `${4 + index * 6}%`, animationDelay: `${-index * 0.23}s` }} />
          ))}
        </div>
        <div className="arrival-bridge__reflection" />
      </div>

      <div className="arrival-bank-lights">
        {bankLights.map((light) => (
          <i
            key={light.id}
            className={light.warm ? "is-warm" : "is-cool"}
            style={{
              left: `${light.left}%`,
              top: `${light.top}%`,
              width: `${light.size}px`,
              height: `${light.size}px`,
              animationDelay: `${light.delay}s`,
            }}
          />
        ))}
      </div>
      <div className="arrival-river__bank" />
    </div>
  );
}
