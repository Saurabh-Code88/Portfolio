import { MathUtils, Vector3 } from "three";

export type EngineNozzle = {
  id: string;
  position: readonly [number, number, number];
  direction: readonly [number, number, number];
  radius: number;
};

export const createThrustState = () => ({
  position: new Vector3(),
  initialized: false,
  speed: 0,
  power: 0.18,
});

/** FX only: measure the existing transform owner's movement, never alter its path. */
export function updateThrust(
  state: ReturnType<typeof createThrustState>,
  position: Vector3,
  delta: number,
  intent: number,
  hyperspace: number,
) {
  const dt = MathUtils.clamp(delta, 0.001, 0.25);
  if (!state.initialized || delta > 0.25) {
    state.position.copy(position);
    state.initialized = true;
    state.speed = 0;
  }
  const velocity = state.position.distanceTo(position) / dt;
  const previousSpeed = state.speed;
  state.speed = MathUtils.damp(state.speed, velocity, 7, dt);
  const acceleration = Math.max(0, (state.speed - previousSpeed) / dt);
  const target =
    0.17 +
    0.68 * Math.min(1, state.speed / 4) +
    0.23 * Math.min(1, acceleration / 12) +
    0.15 * Math.max(0, intent - 0.45) +
    MathUtils.clamp(hyperspace, 0, 1);
  state.power = MathUtils.damp(state.power, Math.min(2, target), 6, dt);
  state.position.copy(position);
  return state.power;
}
