import type { EngineNozzle } from "./propulsion.ts";

export const HERO_ROTATION: readonly [number, number, number] = [
  (12.5 * Math.PI) / 180,
  0,
  0,
];
export const HERO_PROJECTED_ENLARGEMENT = 1.3;
export const HERO_LEVITATION = 0.055;
export const HERO_IDLE_PITCH = 0.012;
export const HERO_IDLE_ROLL = 0.009;

/** Five actual circular rear outlets, measured on the raw GLB after 2-unit
 * normalization. Cylinder-wall fits locate the axes; cap normals give direction.
 * Origins sit 0.004 units outside their lips, not at two estimated hull clusters.
 */
export const ENGINE_NOZZLES: readonly EngineNozzle[] = [
  {
    id: "main-positive",
    position: [0.149702, -0.16793, -0.961309],
    direction: [0.013787, 0.009629, -0.999859],
    radius: 0.04,
  },
  {
    id: "main-negative",
    position: [-0.150294, -0.167682, -0.961151],
    direction: [-0.005206, -0.003848, -0.999979],
    radius: 0.04,
  },
  {
    id: "upper-positive",
    position: [0.132381, -0.052985, -0.917529],
    direction: [-0.017973, -0.01155, -0.999772],
    radius: 0.026,
  },
  {
    id: "upper-negative",
    position: [-0.132606, -0.052994, -0.917698],
    direction: [-0.019656, -0.003955, -0.999799],
    radius: 0.026,
  },
  {
    id: "center",
    position: [0.000298, -0.125221, -0.904781],
    direction: [-0.000585, -0.031716, -0.999497],
    radius: 0.017,
  },
];
