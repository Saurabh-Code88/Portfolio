import { Vector3 } from "three";
import { HOME_COMPOSITION } from "./homeComposition.ts";
import {
  createCinematicSegment,
  sampleCinematicSegment,
  type CinematicPose,
} from "./cinematicFlight.ts";
import type { ReturnPhase } from "./stationReturnStatus.ts";
import { easeCinematic } from "./cinematicTimeline.ts";
export { stationReturnStatus } from "./stationReturnStatus.ts";
export const RETURN_TIMING = {
  departure: 1200,
  hyperspace: 1500,
  minimumPrepare: 250,
  maximumPrepare: 2200,
  approach: 2300,
};
export const RETURN_LOOK = { enlargement: 1.2, spinSpeed: 7, enginePeak: 1.3, stationRise: 2.4, settleAt: .8 };
/** Pure samples of the existing phase clock, not a second animation owner. */
export function stationReturnAppearance(phase: ReturnPhase, elapsed: number) {
  const t = Math.max(0, Math.min(1, elapsed / (phase === "departing" ? RETURN_TIMING.departure : phase === "hyperspace" ? RETURN_TIMING.hyperspace : RETURN_TIMING.approach)));
  const recallSpin = RETURN_LOOK.spinSpeed * RETURN_TIMING.departure / 2000;
  const rushSpin = recallSpin + RETURN_LOOK.spinSpeed * RETURN_TIMING.hyperspace / 1000;
  const arrival = Math.min(1, t / RETURN_LOOK.settleAt);
  const eased = easeCinematic(arrival);
  const finalSpin = Math.round((rushSpin + RETURN_LOOK.spinSpeed * RETURN_TIMING.approach * RETURN_LOOK.settleAt / 2000) / (2 * Math.PI)) * 2 * Math.PI;
  // Power-law braking matches rush speed, only decelerates, and lands on a whole turn.
  const brakingPower = RETURN_LOOK.spinSpeed * RETURN_TIMING.approach * RETURN_LOOK.settleAt / 1000 / (finalSpin - rushSpin);
  const spin = rushSpin + (finalSpin - rushSpin) * (1 - (1 - arrival) ** brakingPower);
  const engineBoost = RETURN_LOOK.enginePeak - .55;
  if (phase === "departing") return { veil: .94 * easeCinematic(t), reveal: 0, stars: .7 * easeCinematic(t), light: easeCinematic(t), engine: .55 + engineBoost * easeCinematic(t), spin: recallSpin * t * t, stationRise: 0 };
  if (phase === "hyperspace") return { veil: .94, reveal: 0, stars: 1, light: 1, engine: RETURN_LOOK.enginePeak, spin: recallSpin + RETURN_LOOK.spinSpeed * Math.max(0, elapsed) / 1000, stationRise: 0 };
  if (phase === "preparing") return { veil: 1, reveal: 0, stars: 0, light: 1, engine: RETURN_LOOK.enginePeak, spin: rushSpin, stationRise: RETURN_LOOK.stationRise };
  if (phase === "approach") return { veil: 1 - easeCinematic(Math.min(1, t / .35)), reveal: easeCinematic(Math.min(1, t / .35)), stars: 1 - easeCinematic(Math.min(1, t / .45)), light: 1 - eased, engine: .55 + engineBoost * (1 - eased), spin, stationRise: RETURN_LOOK.stationRise * (1 - eased) };
  return { veil: 0, reveal: 0, stars: 0, light: 0, engine: .55, spin: 0, stationRise: 0 };
}
export const createStationReturn = () => ({
  phase: "idle" as ReturnPhase,
  started: 0,
  reset: false,
});
export function cancelStationReturn(
  state: ReturnType<typeof createStationReturn>,
) {
  Object.assign(state, createStationReturn());
}
export function canStartStationReturn(phase: ReturnPhase, section: string) {
  return phase === "idle" && section === "contact";
}
export function advanceStationReturn(
  state: ReturnType<typeof createStationReturn>,
  now: number,
  ready: boolean,
) {
  const elapsed = now - state.started;
  const duration =
    state.phase === "departing"
      ? RETURN_TIMING.departure
      : state.phase === "hyperspace"
        ? RETURN_TIMING.hyperspace
        : state.phase === "approach"
          ? RETURN_TIMING.approach
          : Infinity;
  if (
    elapsed >= duration ||
    (state.phase === "preparing" &&
      elapsed >= RETURN_TIMING.minimumPrepare &&
      (ready || elapsed >= RETURN_TIMING.maximumPrepare))
  ) {
    state.phase =
      state.phase === "departing"
        ? "hyperspace"
        : state.phase === "hyperspace"
          ? "preparing"
          : state.phase === "preparing"
            ? "approach"
            : "idle";
    state.started = now;
  }
  return state.phase;
}
export function returnDeparture(from: CinematicPose, home: CinematicPose) {
  const to = {
    position: new Vector3(0, 0, home.position.z),
    quaternion: home.quaternion.clone(),
    scale: Math.max(from.scale, home.scale / HOME_COMPOSITION.shipScale) * RETURN_LOOK.enlargement,
  };
  return {
    ...createCinematicSegment(from, to, from.position.clone().lerp(to.position, .25), from.position.clone().lerp(to.position, .75), 0),
    fromRotation: from.quaternion.clone(), toRotation: to.quaternion.clone(),
  };
}
export function sampleReturnDeparture(path: ReturnType<typeof returnDeparture>, progress: number, out: CinematicPose) {
  sampleCinematicSegment(path, progress, out);
  out.quaternion.slerpQuaternions(path.fromRotation, path.toRotation, easeCinematic(progress));
  return out;
}
/** Straight vertical arrival; the stored Home pose is never adjusted. */
export function stationApproach(home: CinematicPose, from?: CinematicPose) {
  const start = { position: new Vector3(home.position.x, 0, home.position.z), quaternion: home.quaternion.clone(), scale: from?.scale ?? home.scale * RETURN_LOOK.enlargement };
  return { ...createCinematicSegment(start, home, start.position.clone().lerp(home.position, 1 / 3), start.position.clone().lerp(home.position, 2 / 3), 0), rotation: home.quaternion.clone() };
}
export function sampleStationApproach(
  path: ReturnType<typeof stationApproach>,
  progress: number,
  out: CinematicPose,
) {
  sampleCinematicSegment(path, Math.min(1, Math.max(0, progress) / RETURN_LOOK.settleAt), out);
  out.quaternion.copy(path.rotation);
  return out;
}
