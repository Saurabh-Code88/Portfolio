import { Quaternion, Vector3 } from "three";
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
export const RETURN_LOOK = {
  enlargement: 1.2,
  spinSpeed: 0,
  enginePeak: 1.3,
  stationRise: 0,
  settleAt: 0.8,
};
export const CHASE_ROTATION = new Quaternion().setFromAxisAngle(
  new Vector3(0, 1, 0),
  Math.PI,
);
/** Existing phase clock, stable rear-facing ship; depth and FOV carry acceleration. */
export function stationReturnAppearance(phase: ReturnPhase, elapsed: number) {
  const duration =
    phase === "departing"
      ? RETURN_TIMING.departure
      : phase === "hyperspace"
        ? RETURN_TIMING.hyperspace
        : RETURN_TIMING.approach;
  const t = easeCinematic(Math.max(0, Math.min(1, elapsed / duration)));
  const arrival = easeCinematic(
    Math.min(1, elapsed / (RETURN_TIMING.approach * RETURN_LOOK.settleAt)),
  );
  if (phase === "departing")
    return {
      veil: 0.28 * t,
      reveal: 0,
      stars: 0.7 * t,
      light: t,
      engine: 0.55 + 0.75 * t,
      spin: 0,
      stationRise: 0,
    };
  if (phase === "hyperspace" || phase === "preparing")
    return {
      veil: 0.28,
      reveal: 0,
      stars: 1,
      light: 1,
      engine: 1.3,
      spin: 0,
      stationRise: 0,
    };
  if (phase === "approach")
    return {
      veil: 0.28 * (1 - arrival),
      reveal: arrival,
      stars: 1 - arrival,
      light: 1 - arrival,
      engine: 0.55 + 0.75 * (1 - arrival),
      spin: 0,
      stationRise: 0,
    };
  return {
    veil: 0,
    reveal: 0,
    stars: 0,
    light: 0,
    engine: 0.55,
    spin: 0,
    stationRise: 0,
  };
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
    quaternion: CHASE_ROTATION.clone(),
    scale: Math.max(from.scale, home.scale) * RETURN_LOOK.enlargement,
  };
  return {
    ...createCinematicSegment(
      from,
      to,
      from.position.clone().lerp(to.position, 0.25),
      from.position.clone().lerp(to.position, 0.75),
      0,
    ),
    fromRotation: from.quaternion.clone(),
    toRotation: to.quaternion.clone(),
  };
}
export function sampleReturnDeparture(
  path: ReturnType<typeof returnDeparture>,
  progress: number,
  out: CinematicPose,
) {
  sampleCinematicSegment(path, progress, out);
  out.quaternion.slerpQuaternions(
    path.fromRotation,
    path.toRotation,
    easeCinematic(progress),
  );
  return out;
}
/** Same persistent transform moves away from the fixed chase camera. */
export function sampleReturnCruise(
  path: ReturnType<typeof returnDeparture>,
  progress: number,
  out: CinematicPose,
) {
  sampleReturnDeparture(path, 1, out);
  const t = easeCinematic(Math.max(0, Math.min(1, progress)));
  out.position.z -= 2 * t;
  out.scale *= 1 - 0.12 * t;
  return out;
}
export function stationApproach(home: CinematicPose, from?: CinematicPose) {
  const start = from ?? {
    position: new Vector3(home.position.x, 0, home.position.z - 2),
    quaternion: CHASE_ROTATION.clone(),
    scale: home.scale * RETURN_LOOK.enlargement * 0.88,
  };
  return {
    ...createCinematicSegment(
      start,
      home,
      start.position.clone().lerp(home.position, 1 / 3),
      start.position.clone().lerp(home.position, 2 / 3),
      0,
    ),
    fromRotation: start.quaternion.clone(),
    rotation: home.quaternion.clone(),
  };
}
export function sampleStationApproach(
  path: ReturnType<typeof stationApproach>,
  progress: number,
  out: CinematicPose,
) {
  const t = Math.min(1, Math.max(0, progress) / RETURN_LOOK.settleAt);
  sampleCinematicSegment(path, t, out);
  out.quaternion.slerpQuaternions(
    path.fromRotation,
    path.rotation,
    easeCinematic(t),
  );
  return out;
}
