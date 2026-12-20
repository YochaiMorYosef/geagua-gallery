"use client";
import { motion, useReducedMotion } from "motion/react";

const GOLD = "currentColor";
const draw = (delay = 0) => ({
  initial: { pathLength: 0, opacity: 0 },
  whileInView: { pathLength: 1, opacity: 1 },
  viewport: { once: true, amount: 0.3 },
  transition: { pathLength: { duration: 1.4, delay, ease: "easeInOut" as const }, opacity: { duration: 0.2, delay } },
});

/** 1 — sand gathered by hand: grains fall into a vial that slowly fills. */
export function IconSand() {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" stroke={GOLD} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {/* cupped hand pouring */}
      <motion.path d="M8 14c4-3 10-4 16-2l6 2c2 1 1 4-1 4l-7-1" {...draw(0)} />
      <motion.path d="M8 14v6c4 3 11 4 18 1" {...draw(0.2)} />
      {/* vial */}
      <motion.path d="M30 26h10M31 26v26a4 4 0 0 0 8 0V26" {...draw(0.4)} />
      <motion.rect x="31.5" y="22" width="7" height="4" rx="1" {...draw(0.6)} />
      {/* sand level */}
      <motion.rect x="31.6" width="6.8" fill={GOLD} stroke="none" opacity={0.5} initial={{ y: 50, height: 6 }} whileInView={{ y: 38, height: 18 }} viewport={{ once: true }} transition={{ duration: 3.5, delay: 1 }} rx="3" />
      {/* falling grains */}
      {!reduce &&
        [0, 1, 2, 3].map((k) => (
          <motion.circle
            key={k}
            cx={26 + (k % 2)}
            r="0.9"
            fill={GOLD}
            stroke="none"
            initial={{ cy: 20, opacity: 0 }}
            animate={{ cy: [20, 30, 36], cx: [26 + (k % 2), 31 + k * 0.5, 34 + (k % 3)], opacity: [0, 1, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: 1.2 + k * 0.3, ease: "easeIn" }}
          />
        ))}
    </svg>
  );
}

/** 2 — paper cut by hand: a blade traces the Temple gate arch. */
export function IconPaper() {
  const reduce = useReducedMotion();
  const arch = "M18 52V30a14 14 0 0 1 28 0v22";
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" stroke={GOLD} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {/* sheet */}
      <motion.rect x="10" y="10" width="44" height="46" rx="1.5" opacity={0.55} {...draw(0)} />
      {/* columns */}
      <motion.path d="M22 52V34M42 52V34M14 52h36" opacity={0.7} {...draw(0.3)} />
      {/* the cut line */}
      <motion.path
        d={arch}
        strokeDasharray="2.5 2.5"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 2.2, delay: 0.5, ease: "easeInOut" }}
      />
      {/* craft knife riding the arch */}
      {!reduce && (
        <motion.g
          style={{ offsetPath: `path("${arch}")`, offsetRotate: "auto 45deg" } as React.CSSProperties}
          initial={{ offsetDistance: "0%" }}
          animate={{ offsetDistance: ["0%", "100%", "100%"] }}
          transition={{ duration: 4, times: [0, 0.75, 1], repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        >
          <path d="M0 0l-3 -9 2 -1 3 9z" fill={GOLD} stroke="none" />
          <circle r="1.6" fill="currentColor" stroke="none" opacity=".9" />
        </motion.g>
      )}
    </svg>
  );
}

/** 3 — framed for you: a deep frame draws itself and settles on the wall. */
export function IconFrame() {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" stroke={GOLD} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <motion.path d="M32 6v6M26 12l6-6 6 6" opacity={0.7} {...draw(0)} />
      <motion.g
        style={{ transformOrigin: "32px 12px" }}
        animate={reduce ? undefined : { rotate: [0, 2.5, -2, 1, 0] }}
        transition={{ duration: 4, repeat: Infinity, repeatDelay: 1.5, ease: "easeInOut", delay: 1.6 }}
      >
        <motion.rect x="12" y="16" width="40" height="40" rx="1" strokeWidth="2.2" {...draw(0.2)} />
        <motion.rect x="18" y="22" width="28" height="28" opacity={0.6} {...draw(0.6)} />
        <motion.path d="M12 16l6 6M52 16l-6 6M12 56l6-6M52 56l-6-6" opacity={0.5} {...draw(0.9)} />
        {/* the vial inside */}
        <motion.path d="M31 28v14a1.5 1.5 0 0 0 3 0V28" {...draw(1.1)} />
        <motion.rect x="31" y="35" width="3" height="8" rx="1.5" fill={GOLD} stroke="none" initial={{ opacity: 0 }} whileInView={{ opacity: 0.55 }} viewport={{ once: true }} transition={{ delay: 1.6 }} />
      </motion.g>
    </svg>
  );
}

export const CRAFT_ICONS = [IconSand, IconPaper, IconFrame];
