import type { Product } from "@/lib/types";
import { sandTexture } from "@/lib/sand";

/**
 * Placeholder illustration of the framed paper-cut with sand vials.
 * Replaced automatically by product.imageUrl once real photos are uploaded in the admin.
 */
export function Artwork({ product, className = "" }: { product: Pick<Product, "id" | "frame" | "backing" | "sandOrigins" | "dimensions" | "imageUrl" | "name">; className?: string }) {
  if (product.imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={product.imageUrl} alt={product.name} loading="lazy" decoding="async" className={`h-auto w-full object-contain ${className}`} />;
  }
  const square = product.dimensions.startsWith("26");
  const W = 260;
  const H = square ? 260 : 316;
  const id = product.id;
  const silver = product.frame === "silver";
  const tekhelet = product.backing === "tekhelet";
  const f = 18; // frame width
  const innerW = W - f * 2;
  const innerH = H - f * 2;
  const vials = product.sandOrigins;
  const vw = 22;
  const vh = vials.length > 1 ? 82 : 104;
  const gap = 12;
  const totalW = vials.length * vw + (vials.length - 1) * gap;
  const vx0 = W / 2 - totalW / 2;
  const vy = H / 2 - vh / 2 + (square ? 8 : 14);
  // gate arch geometry
  const gx = W / 2;
  const archW = Math.max(totalW + 46, 92);
  const archTop = vy - 34;
  const archBottom = H - f - 26;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={product.name} className={className}>
      <defs>
        <linearGradient id={`fr-${id}`} x1="0" y1="0" x2="1" y2="1">
          {silver ? (
            <>
              <stop offset="0" stopColor="#e9eaec" /><stop offset=".45" stopColor="#a9adb3" /><stop offset=".7" stopColor="#d6d8db" /><stop offset="1" stopColor="#8d9197" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#c79c58" /><stop offset=".4" stopColor="#7d5a28" /><stop offset=".7" stopColor="#b08445" /><stop offset="1" stopColor="#5e4219" />
            </>
          )}
        </linearGradient>
        <linearGradient id={`bk-${id}`} x1="0" y1="0" x2="1" y2="1">
          {tekhelet ? (
            <><stop offset="0" stopColor="#7fa6cc" /><stop offset="1" stopColor="#3c6c9b" /></>
          ) : (
            <><stop offset="0" stopColor="#e8cf8e" /><stop offset=".5" stopColor="#c89f4f" /><stop offset="1" stopColor="#e3c27a" /></>
          )}
        </linearGradient>
        {vials.map((o, i) => (
          <pattern key={i} id={`sand-${id}-${i}`} patternUnits="userSpaceOnUse" width="80" height="80">
            <image href={sandTexture(o)} width="140" height="80" preserveAspectRatio="xMidYMid slice" />
          </pattern>
        ))}
        <filter id={`sh-${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="1.2" stdDeviation="1.2" floodColor="#000" floodOpacity=".28" />
        </filter>
      </defs>

      {/* frame */}
      <rect x="0" y="0" width={W} height={H} rx="3" fill={`url(#fr-${id})`} />
      <rect x={f - 4} y={f - 4} width={innerW + 8} height={innerH + 8} fill="none" stroke="rgba(0,0,0,.25)" strokeWidth="2" />
      {/* backing */}
      <rect x={f} y={f} width={innerW} height={innerH} fill={`url(#bk-${id})`} />

      {/* white paper-cut layer */}
      <g filter={`url(#sh-${id})`} fill="#fbfaf6">
        {tekhelet ? (
          <>
            <rect x={f + 10} y={f + 18} width={innerW - 20} height="12" />
            <rect x={f + 10} y={H - f - 30} width={innerW - 20} height="12" />
            <path
              fillRule="evenodd"
              d={`M${f + 10} ${f + 40} h${innerW - 20} v${innerH - 90} h-${innerW - 20} z
                 M${gx} ${vy - 24} l${archW / 2 - 4} ${(vh + 48) * 0.75} h-${archW - 8} z
                 M${gx} ${vy + vh + 24} l${archW / 2 - 4} -${(vh + 48) * 0.75} h-${archW - 8} z`}
            />
          </>
        ) : (
          <path
            fillRule="evenodd"
            d={`M${f + 10} ${f + 10} h${innerW - 20} v${innerH - 20} h-${innerW - 20} z
               M${gx - archW / 2} ${archBottom} V${archTop + archW / 2} A${archW / 2} ${archW / 2} 0 0 1 ${gx + archW / 2} ${archTop + archW / 2} V${archBottom} z
               ${Array.from({ length: 7 }, (_, i) => {
                 const a = Math.PI + (i * Math.PI) / 6;
                 const r = archW / 2 + 13;
                 const cx = gx + r * Math.cos(a);
                 const cy = archTop + archW / 2 + r * Math.sin(a);
                 return `M${cx - 3.2} ${cy} a3.2 3.2 0 1 0 6.4 0 a3.2 3.2 0 1 0 -6.4 0`;
               }).join(" ")}
               M${f + 22} ${f + 22} h14 v${innerH - 44} h-14 z
               M${W - f - 36} ${f + 22} h14 v${innerH - 44} h-14 z`}
          />
        )}
      </g>

      {/* filigree: dotted lattice just inside the paper edge */}
      <g fill={tekhelet ? "#5f8db8" : "#c89f4f"} opacity=".9">
        {Array.from({ length: Math.floor((innerW - 40) / 12) }, (_, i) => (
          <g key={i}>
            <circle cx={f + 20 + i * 12 + 6} cy={f + (tekhelet ? 36 : 16)} r="1.6" />
            <circle cx={f + 20 + i * 12 + 6} cy={H - f - (tekhelet ? 36 : 16)} r="1.6" />
          </g>
        ))}
      </g>
      {!tekhelet && (
        <path
          d={`M${gx - archW / 2 - 6} ${archBottom + 6} V${archTop + archW / 2} A${archW / 2 + 6} ${archW / 2 + 6} 0 0 1 ${gx + archW / 2 + 6} ${archTop + archW / 2} V${archBottom + 6}`}
          fill="none" stroke="#c89f4f" strokeWidth=".9" strokeDasharray="2 3"
        />
      )}

      {/* vials */}
      {vials.map((_, i) => {
        const x = vx0 + i * (vw + gap);
        const fillTop = vy + vh * 0.28;
        return (
          <g key={i}>
            <rect x={x + 3} y={vy - 9} width={vw - 6} height="11" rx="2" fill="#a07a4e" />
            <rect x={x} y={vy} width={vw} height={vh} rx={vw / 2} fill="rgba(255,255,255,.35)" stroke="rgba(255,255,255,.9)" strokeWidth="1.2" />
            <clipPath id={`cl-${id}-${i}`}>
              <rect x={x + 1.5} y={vy} width={vw - 3} height={vh - 1.5} rx={vw / 2 - 1.5} />
            </clipPath>
            <rect x={x} y={fillTop} width={vw} height={vh} fill={`url(#sand-${id}-${i})`} clipPath={`url(#cl-${id}-${i})`} />
            <rect x={x + 4} y={vy + 4} width="3" height={vh - 14} rx="1.5" fill="rgba(255,255,255,.6)" />
          </g>
        );
      })}
      {/* frame bevel + glass sheen */}
      <rect x="1.5" y="1.5" width={W - 3} height={H - 3} rx="2" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1" />
      <rect x={f - 1} y={f - 1} width={innerW + 2} height={innerH + 2} fill="none" stroke="rgba(0,0,0,.35)" strokeWidth="1.5" />
      <linearGradient id={`gl-${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0" />
        <stop offset=".42" stopColor="#fff" stopOpacity="0" />
        <stop offset=".5" stopColor="#fff" stopOpacity=".16" />
        <stop offset=".58" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <rect x={f} y={f} width={innerW} height={innerH} fill={`url(#gl-${id})`} pointerEvents="none" />
    </svg>
  );
}
