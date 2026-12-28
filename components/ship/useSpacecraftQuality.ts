"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { StationRenderQuality } from "@/components/station/StationModel";

/** Retain the previous adaptive-quality policy without mounting another model. */
export function useSpacecraftQuality(onChange: (quality: StationRenderQuality) => void) {
  const sample = useRef({ elapsed: 0, count: 0, low: 0, recovery: 0, changed: -Infinity, started: 0, simulate: false, quality: "normal" as StationRenderQuality });
  useEffect(() => {
    sample.current.started = performance.now() / 1000;
    sample.current.simulate = process.env.NODE_ENV === "development" && new URLSearchParams(location.search).get("stationFpsTest") === "1";
  }, []);
  useFrame((_, delta) => {
    const s = sample.current;
    const now = performance.now() / 1000;
    if (document.visibilityState !== "visible" && !s.simulate) {
      s.elapsed = s.count = s.low = s.recovery = 0;
      return;
    }
    if (now - s.started < 2) return;
    s.elapsed += delta; s.count++;
    if (s.elapsed < 1.5) return;
    const fps = s.simulate ? (now - s.started < 8 ? 20 : 60) : s.count / s.elapsed;
    s.low = fps < 30 ? s.low + 1 : 0;
    s.recovery = fps >= 45 ? s.recovery + 1 : 0;
    if (now - s.changed >= 3) {
      const next = s.quality === "normal" && s.low >= 2 ? "reduced"
        : s.quality === "reduced" && s.recovery >= 3 ? "normal" : s.quality;
      if (next !== s.quality) {
        s.quality = next; s.changed = now; s.low = s.recovery = 0;
        onChange(next);
      }
    }
    s.elapsed = s.count = 0;
  });
}
