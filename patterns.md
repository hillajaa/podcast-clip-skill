# Pattern Library — Komponen UI Editorial & Motion Graphics (Remotion / CSS / SVG)

Semua pola di bawah dirancang untuk kanvas **`1920x1080` (`30fps`)**, memakai *clamp* penuh pada `interpolate()`, dan hanya menganimasikan `transform`, `opacity`, `stroke-dashoffset`, atau `filter: blur()` secukupnya agar render tetap cepat.

Import token dari `../assets/theme`.

---

## 1. Background Grid / Dot Matrix + Floating Soft Circles

Cocok untuk kedua mode (`dark` atau `light`). Lingkaran blur di latar bergerak lambat berlawanan arah dengan kartu utama (*parallax depth*).

```tsx
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ACTIVE_HERO, SURFACES } from "../assets/theme";

export const EditorialBackground: React.FC<{
  mode?: "dark" | "light";
  variant?: "dots" | "grid";
  children?: React.ReactNode;
}> = ({ mode = "dark", variant = "dots", children }) => {
  const frame = useCurrentFrame();
  const s = SURFACES[mode];
  const driftX = Math.sin(frame / 55) * 28;
  const driftY = Math.cos(frame / 65) * 18;

  const pattern =
    variant === "dots"
      ? `radial-gradient(${s.dotColor} 1px, transparent 1px)`
      : `linear-gradient(${s.dotColor} 1px, transparent 1px), linear-gradient(90deg, ${s.dotColor} 1px, transparent 1px)`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: s.bg,
        backgroundImage: pattern,
        backgroundSize: variant === "dots" ? "28px 28px" : "48px 48px",
        overflow: "hidden",
      }}
    >
      {/* Glow tunggal fokus tengah */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 50% 45%, rgba(${ACTIVE_HERO.rgb}, ${
            mode === "dark" ? 0.12 : 0.08
          }) 0%, transparent 62%)`,
        }}
      />
      {/* Soft Parallax Circles */}
      <div
        style={{
          position: "absolute",
          width: 420,
          height: 420,
          borderRadius: "50%",
          top: -90,
          left: 120,
          background: mode === "dark" ? "rgba(255,255,255,0.04)" : "rgba(37,99,235,0.08)",
          filter: "blur(56px)",
          transform: `translate(${driftX}px, ${driftY}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 340,
          height: 340,
          borderRadius: "50%",
          bottom: -80,
          right: 160,
          background: `rgba(${ACTIVE_HERO.rgb}, ${mode === "dark" ? 0.06 : 0.09})`,
          filter: "blur(64px)",
          transform: `translate(${-driftX * 0.8}px, ${-driftY * 0.8}px)`,
        }}
      />
      {children}
    </AbsoluteFill>
  );
};
```

---

## 2. Search Bar / Pill Mockup (`"passion"` → `"0 RESULTS"`)

Kuat untuk *hook*, mitos, atau membantah asumsi populer.

```tsx
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ACTIVE_HERO, FONTS, SURFACES } from "../assets/theme";

export const SearchBarMockup: React.FC<{
  query: string;
  badgeText?: string;
  mode?: "dark" | "light";
  startFrame?: number;
}> = ({ query, badgeText = "0 RESULTS", mode = "dark", startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - startFrame);
  const s = SURFACES[mode];

  const enter = spring({ frame: local, fps, config: { damping: 200 } });
  const typedLen = Math.floor(
    interpolate(local, [4, 18], [0, query.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const badgePop = spring({ frame: Math.max(0, local - 18), fps, config: { damping: 16, stiffness: 260 } });
  const floatY = Math.sin((frame / fps) * 2.2) * 4;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: 780,
        padding: "22px 28px",
        borderRadius: 999,
        background: s.card,
        border: `1px solid ${s.cardBorder}`,
        boxShadow: s.shadow,
        backdropFilter: "blur(14px)",
        opacity: enter,
        transform: `translateY(${(1 - enter) * 24 + floatY}px) scale(${0.94 + enter * 0.06})`,
        fontFamily: FONTS.sans,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <span style={{ fontSize: 30, opacity: 0.7 }}>⌕</span>
        <span style={{ fontSize: 36, fontWeight: 700, color: s.textPrimary, letterSpacing: "-0.02em" }}>
          {query.slice(0, typedLen)}
          <span style={{ opacity: local % 16 < 8 ? 1 : 0, color: ACTIVE_HERO.hex }}>|</span>
        </span>
      </div>
      <div
        style={{
          padding: "8px 18px",
          borderRadius: 999,
          background: ACTIVE_HERO.hex,
          color: "#0B0D12",
          fontWeight: 800,
          fontSize: 20,
          fontFamily: FONTS.mono,
          opacity: badgePop,
          transform: `scale(${0.7 + badgePop * 0.3})`,
        }}
      >
        {badgeText}
      </div>
    </div>
  );
};
```

---

## 3. Number Slider / Timeline Scrubber (`16 17 18 [19] 20 21 22`)

Sangat efektif untuk umur, tahun, harga, atau *milestone*.

```tsx
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { ACTIVE_HERO, FONTS, SURFACES } from "../assets/theme";

export const NumberSlider: React.FC<{
  values: (number | string)[];
  activeIndex: number;
  mode?: "dark" | "light";
  startFrame?: number;
}> = ({ values, activeIndex, mode = "dark", startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - startFrame);
  const s = SURFACES[mode];

  const progress = interpolate(local, [0, 12], [0, 1], {
    easing: Easing.bezier(0.22, 1, 0.36, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const floatY = Math.sin((frame / fps) * 2.2) * 3;
  const itemW = 92;

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        padding: "12px 16px",
        borderRadius: 999,
        background: s.card,
        border: `1px solid ${s.cardBorder}`,
        boxShadow: s.shadow,
        backdropFilter: "blur(14px)",
        transform: `translateY(${(1 - progress) * 18 + floatY}px)`,
        opacity: progress,
        fontFamily: FONTS.sans,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {/* Active pill indicator */}
      <div
        style={{
          position: "absolute",
          left: 16 + activeIndex * itemW * progress,
          width: itemW,
          height: 52,
          borderRadius: 999,
          background: ACTIVE_HERO.hex,
          zIndex: 0,
        }}
      />
      {values.map((v, i) => {
        const isActive = i === activeIndex;
        return (
          <div
            key={`${v}-${i}`}
            style={{
              width: itemW,
              textAlign: "center",
              fontSize: isActive ? 28 : 22,
              fontWeight: isActive ? 800 : 600,
              color: isActive ? "#0B0D12" : s.textMuted,
              zIndex: 1,
            }}
          >
            {v}
          </div>
        );
      })}
    </div>
  );
};
```

---

## 4. Checklist Card + Depth Blur (`2/3` Fokus 1 Baris Aktif)

Item yang belum/sudah dibahas dibuat blur tipis supaya penonton langsung mengunci baris aktif.

```tsx
import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ACTIVE_HERO, FONTS, SURFACES } from "../assets/theme";

export interface CheckItem {
  label: string;
  status: "checked" | "crossed" | "idle";
}

export const ChecklistBlurCard: React.FC<{
  ratioText?: string;
  items: CheckItem[];
  activeIdx: number;
  mode?: "dark" | "light";
  startFrame?: number;
}> = ({ ratioText, items, activeIdx, mode = "dark", startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - startFrame);
  const s = SURFACES[mode];
  const floatY = Math.sin((frame / fps) * 2.2) * 4;

  const enter = spring({ frame: local, fps, config: { damping: 200 } });

  return (
    <div
      style={{
        width: 720,
        padding: 36,
        borderRadius: 24,
        background: s.card,
        border: `1px solid ${s.cardBorder}`,
        boxShadow: s.shadow,
        backdropFilter: "blur(14px)",
        transform: `perspective(1000px) rotateX(6deg) rotateY(-6deg) translateY(${
          (1 - enter) * 32 + floatY
        }px) scale(${0.92 + enter * 0.08})`,
        opacity: enter,
        fontFamily: FONTS.sans,
      }}
    >
      {ratioText && (
        <div
          style={{
            fontSize: 64,
            fontWeight: 900,
            color: s.textPrimary,
            letterSpacing: "-0.04em",
            marginBottom: 20,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {ratioText}
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {items.map((item, idx) => {
          const isFocused = idx === activeIdx || item.status !== "idle";
          const rowEnter = spring({
            frame: Math.max(0, local - idx * 5),
            fps,
            config: { damping: 200 },
          });
          return (
            <div
              key={item.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                padding: "16px 20px",
                borderRadius: 14,
                background:
                  idx === activeIdx
                    ? `rgba(${ACTIVE_HERO.rgb}, ${mode === "dark" ? 0.14 : 0.12})`
                    : "transparent",
                border: `1px solid ${idx === activeIdx ? ACTIVE_HERO.hex : s.cardBorder}`,
                filter: isFocused ? "blur(0px)" : "blur(2.5px)",
                opacity: rowEnter * (isFocused ? 1 : 0.55),
                transform: `translateX(${(1 - rowEnter) * 18}px)`,
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 900,
                  fontSize: 20,
                  background:
                    item.status === "checked"
                      ? ACTIVE_HERO.hex
                      : item.status === "crossed"
                      ? "#FF3B30"
                      : "transparent",
                  color: item.status === "idle" ? s.textMuted : "#0B0D12",
                  border: item.status === "idle" ? `2px solid ${s.cardBorder}` : "none",
                }}
              >
                {item.status === "checked" ? "✓" : item.status === "crossed" ? "✕" : ""}
              </div>
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: s.textPrimary,
                  letterSpacing: "-0.02em",
                }}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
```

---

## 5. Mini Data Table + Highlight Row + 3D Stamp Badge

Cocok untuk laporan keuangan, angka bisnis, atau data *on-chain* (100% kode murni, nol foto uang asli).

```tsx
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ACTIVE_HERO, FONTS, SURFACES } from "../assets/theme";

export interface TableRowData {
  label: string;
  value: string;
  tag?: string;
  highlight?: boolean;
}

export const DataTableWithStamp: React.FC<{
  title: string;
  rows: TableRowData[];
  stampText?: string;
  stampFrame?: number;
  mode?: "dark" | "light";
  startFrame?: number;
}> = ({ title, rows, stampText, stampFrame = 18, mode = "dark", startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - startFrame);
  const s = SURFACES[mode];
  const floatY = Math.sin((frame / fps) * 2.1) * 4;

  const enter = spring({ frame: local, fps, config: { damping: 200 } });
  const sweepX = interpolate(local, [4, 16], [-120, 140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stampPop = spring({
    frame: Math.max(0, local - stampFrame),
    fps,
    config: { damping: 14, stiffness: 320, mass: 0.6 },
  });

  return (
    <div style={{ position: "relative", width: 880 }}>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          padding: 32,
          borderRadius: 20,
          background: s.card,
          border: `1px solid ${s.cardBorder}`,
          boxShadow: s.shadow,
          backdropFilter: "blur(14px)",
          transform: `perspective(1000px) rotateY(-6deg) rotateX(4deg) translateY(${
            (1 - enter) * 28 + floatY
          }px) scale(${0.93 + enter * 0.07})`,
          opacity: enter,
          fontFamily: FONTS.sans,
        }}
      >
        {/* Light sweep overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.22) 50%, transparent 80%)",
            transform: `translateX(${sweepX}%)`,
          }}
        />
        <div
          style={{
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: s.textMuted,
            marginBottom: 20,
            fontFamily: FONTS.mono,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {rows.map((r, i) => (
            <div
              key={`${r.label}-${i}`}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 18px",
                borderRadius: 12,
                background: r.highlight ? ACTIVE_HERO.hex : "transparent",
                color: r.highlight ? "#0B0D12" : s.textPrimary,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <span style={{ fontSize: 24, fontWeight: r.highlight ? 800 : 600 }}>{r.label}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ fontSize: 24, fontWeight: 800, fontFamily: FONTS.mono }}>
                  {r.value}
                </span>
                {r.tag && (
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      padding: "4px 10px",
                      borderRadius: 6,
                      background: r.highlight ? "#0B0D12" : s.cardBorder,
                      color: r.highlight ? ACTIVE_HERO.hex : s.textPrimary,
                    }}
                  >
                    {r.tag}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3D Stamp Badge */}
      {stampText && (
        <div
          style={{
            position: "absolute",
            top: -22,
            right: -18,
            padding: "14px 28px",
            borderRadius: 14,
            background: ACTIVE_HERO.hex,
            color: "#0B0D12",
            fontFamily: FONTS.sans,
            fontWeight: 900,
            fontSize: 38,
            letterSpacing: "-0.03em",
            boxShadow: `0 16px 36px rgba(${ACTIVE_HERO.rgb}, 0.45)`,
            opacity: stampPop,
            transform: `rotate(-8deg) scale(${1.4 - stampPop * 0.4})`,
          }}
        >
          {stampText}
        </div>
      )}
    </div>
  );
};
```

---

## 6. Transisi Vertical Wipe (Pergantian Gelap ↔ Terang)

Gunakan selama `10–12 frame` tepat di awal pergantian *beat* antara *talking head* dan B-roll editorial.

```tsx
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

export const VerticalWipeReveal: React.FC<{
  durationFrames?: number;
  direction?: "up" | "down";
  children: React.ReactNode;
}> = ({ durationFrames = 11, direction = "up", children }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, durationFrames], [0, 1], {
    easing: Easing.bezier(0.22, 1, 0.36, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const clipPath =
    direction === "up"
      ? `inset(${(1 - t) * 100}% 0% 0% 0%)`
      : `inset(0% 0% ${(1 - t) * 100}% 0%)`;

  return <AbsoluteFill style={{ clipPath }}>{children}</AbsoluteFill>;
};
```

---

## 7. Tipografi Mix (*Sans Bold* + *Serif Italic*)

Untuk memberi aksen editorial seperti majalah pada *headline* atau *punchline*.

```tsx
import React from "react";
import { FONTS, SURFACES } from "../assets/theme";

export const EditorialHeadline: React.FC<{
  lead: string;
  accent: string;
  mode?: "dark" | "light";
  size?: number;
}> = ({ lead, accent, mode = "dark", size = 76 }) => {
  const s = SURFACES[mode];
  return (
    <div style={{ color: s.textPrimary, lineHeight: 1.05, textAlign: "center" }}>
      <span
        style={{
          fontFamily: FONTS.sans,
          fontWeight: 800,
          fontSize: size,
          letterSpacing: "-0.035em",
        }}
      >
        {lead}{" "}
      </span>
      <span
        style={{
          fontFamily: FONTS.serifItalic,
          fontStyle: "italic",
          fontWeight: 400,
          fontSize: Math.round(size * 1.08),
          letterSpacing: "-0.01em",
        }}
      >
        {accent}
      </span>
    </div>
  );
};
```
