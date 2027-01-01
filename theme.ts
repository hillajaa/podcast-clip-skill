/**
 * Single Source of Truth untuk tema, tipografi, easing, dan ukuran kanvas.
 * Edit file ini untuk mengganti identitas visual seluruh klip sekaligus.
 */

export const CANVAS = {
  width: 1920,
  height: 1080,
  fps: 30,
  safeTop: 64,
  safeBottom: 64,
  safeSide: 72,
  pip: {
    size: 280,
    bottom: 56,
    right: 56,
    radius: 24, // 999 untuk bulat penuh
  },
} as const;

export const HERO_PRESETS = {
  gold: { hex: "#FFD60A", rgb: "255, 214, 10" },
  crimson: { hex: "#FF3B30", rgb: "255, 59, 48" },
  amber: { hex: "#FF9500", rgb: "255, 149, 0" },
  cyan: { hex: "#22D3EE", rgb: "34, 211, 238" },
  cobalt: { hex: "#2563EB", rgb: "37, 99, 235" },
} as const;

export const ACTIVE_HERO = HERO_PRESETS.gold;

export const SURFACES = {
  dark: {
    bg: "#0B0D12",
    card: "rgba(17, 20, 28, 0.72)",
    cardBorder: "rgba(255, 255, 255, 0.14)",
    textPrimary: "#F8FAFC",
    textMuted: "rgba(248, 250, 252, 0.62)",
    dotColor: "rgba(255, 255, 255, 0.08)",
    watermarkColor: "rgba(255, 255, 255, 0.45)",
    shadow: "0 24px 64px rgba(0, 0, 0, 0.55)",
  },
  light: {
    bg: "#F4F7FB",
    card: "rgba(255, 255, 255, 0.92)",
    cardBorder: "rgba(15, 23, 42, 0.10)",
    textPrimary: "#0F172A",
    textMuted: "rgba(15, 23, 42, 0.56)",
    dotColor: "rgba(15, 23, 42, 0.07)",
    watermarkColor: "rgba(15, 23, 42, 0.45)",
    shadow: "0 20px 56px rgba(15, 23, 42, 0.12)",
  },
} as const;

export const FONTS = {
  sans: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
  serifItalic: '"Instrument Serif", "Playfair Display", Georgia, serif',
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
} as const;

export const MOTION = {
  // CSS cubic-bezier
  easeOut: "cubic-bezier(0.22, 1, 0.36, 1)",
  easeExpo: "cubic-bezier(0.16, 1, 0.3, 1)",

  // Remotion spring configs
  springSmooth: { damping: 200, stiffness: 180, mass: 0.9 },
  springSnappy: { damping: 22, stiffness: 260, mass: 0.7 },
  springStamp: { damping: 14, stiffness: 320, mass: 0.6 },

  // Frame budgets pada 30fps
  entranceFrames: 11, // ~0.37s (rentang 8-14f)
  exitFrames: 10, // ~0.33s
  cleanHoldFrames: 18, // ~0.60s (rentang 15-20f)
  staggerWordFrames: 3,
  staggerCardFrames: 5,
  lightSweepFrames: 12, // ~0.40s
} as const;

export const WATERMARK_HANDLE = "@cresthill_";
