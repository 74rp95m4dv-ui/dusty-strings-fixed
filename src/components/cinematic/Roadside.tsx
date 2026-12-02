import { useMemo, type CSSProperties } from "react";
import { createSeededRandom, hashString } from "./arrivalThemes";
import type { ArrivalTheme } from "./types";

interface RoadsideProps {
  theme: ArrivalTheme;
  seed: string;
}

export default function Roadside({ theme, seed }: RoadsideProps) {
  const posts = useMemo(() => {
    const random = createSeededRandom(hashString(`rail:${seed}`));
    return Array.from({ length: 18 }, (_, index) => ({
      id: index,
      left: -1 + index * 6,
      height: 58 + random() * 24,
      reflector: random() > 0.44,
    }));
  }, [seed]);

  const trees = useMemo(() => {
    const random = createSeededRandom(hashString(`trees:${seed}:${theme.id}`));
    return Array.from({ length: 12 }, (_, index) => {
      const cluster: "hero" | "left" | "right" | "bank" =
        index === 0 ? "hero"
          : index < 5 ? "left"
          : index < 8 ? "right"
          : "bank";
      const width = cluster === "hero" ? 270 : cluster === "bank" ? 24 + random() * 62 : 44 + random() * 116;
      const height = cluster === "hero" ? 260 : cluster === "bank" ? 22 + random() * 44 : 66 + random() * 128;
      return {
        id: index,
        left: cluster === "hero" ? -8
          : cluster === "left" ? 1 + random() * 13
          : cluster === "right" ? 86 + random() * 13
          : 22 + random() * 56,
        width,
        height,
        bottom: cluster === "hero" ? 10 : cluster === "bank" ? 7 + random() * 3 : 10 + random() * 5,
        opacity: cluster === "bank" ? 0.42 + random() * 0.24 : 0.6 + random() * 0.34,
        blur: random() * 0.7,
        delay: -random() * 8,
        duration: 9 + random() * 8,
      };
    });
  }, [seed, theme.id]);

  return (
    <div className="arrival-roadside" aria-hidden="true">
      <div className="arrival-road">
        <span className="arrival-road__edge" />
        <span className="arrival-road__sheen arrival-road__sheen--warm" />
        <span className="arrival-road__sheen arrival-road__sheen--cool" />
        <div className="arrival-road__reflections">
          {Array.from({ length: 15 }, (_, index) => (
            <i
              key={index}
              style={{
                left: `${3 + index * 6.6}%`,
                width: `${0.8 + (index % 3) * 0.7}%`,
                height: `${34 + (index % 5) * 11}%`,
                background: index % 4 === 0
                  ? "linear-gradient(180deg, rgba(150, 190, 210, 0.26), transparent)"
                  : "linear-gradient(180deg, rgba(255, 178, 92, 0.34), transparent)",
                animationDelay: `${-index * 0.6}s`,
                animationDuration: `${5 + (index % 4)}s`,
              } as CSSProperties}
            />
          ))}
        </div>
        <span className="arrival-road__grain" />
      </div>

      <div className="arrival-vegetation">
        {trees.map((tree) => (
          <span
            className="arrival-tree"
            key={tree.id}
            style={{
              left: `${tree.left}%`,
              width: `${tree.width}px`,
              height: `${tree.height}px`,
              bottom: `${tree.bottom}%`,
              opacity: tree.opacity,
              filter: `blur(${tree.blur}px)`,
              animationDelay: `${tree.delay}s`,
              animationDuration: `${tree.duration}s`,
            } as CSSProperties}
          />
        ))}
      </div>

      <div className="arrival-guardrail">
        {posts.map((post) => (
          <span
            className="arrival-guardrail__post"
            key={post.id}
            style={{ left: `${post.left}%`, height: `${post.height}%` } as CSSProperties}
          >
            {post.reflector && <i className="arrival-guardrail__reflector" />}
          </span>
        ))}
        <span className="arrival-guardrail__rail arrival-guardrail__rail--top" />
        <span className="arrival-guardrail__rail arrival-guardrail__rail--low" />
        <span className="arrival-guardrail__glint" />
      </div>

      <div className="arrival-roadside__lamp">
        <span className="arrival-roadside__lamp-pole" />
        <span className="arrival-roadside__lamp-head" />
        <span className="arrival-roadside__lamp-glow" />
      </div>
    </div>
  );
}
