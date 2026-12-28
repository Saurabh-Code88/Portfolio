import {
  DESTINATION_STAGES,
  restingPose,
  stageWorldPoint,
} from "./shipStaging.ts";
import { CubicBezierCurve3, Matrix4, Quaternion, Vector3 } from "three";
import { clamp01, easeCinematic } from "./cinematicTimeline.ts";
export type CinematicPose = {
  position: Vector3;
  quaternion: Quaternion;
  scale: number;
};
export const createCinematicPose = (): CinematicPose => ({
  position: new Vector3(),
  quaternion: new Quaternion(),
  scale: 0.78,
});
const forward = new Vector3(0, 0, 1),
  up = new Vector3(0, 1, 0),
  right = new Vector3(1, 0, 0),
  origin = new Vector3();
/** Curve geometry and orientation samples are constructed only on layout/navigation changes. */
export function createCinematicSegment(
  from: CinematicPose,
  to: CinematicPose,
  control1: Vector3,
  control2: Vector3,
  bank: number,
) {
  const curve = new CubicBezierCurve3(
    from.position.clone(),
    control1.clone(),
    control2.clone(),
    to.position.clone(),
  );
  const rotations: Quaternion[] = [];
  const matrix = new Matrix4(),
    tangent = new Vector3(),
    before = new Vector3(),
    after = new Vector3();
  const roll = new Quaternion(),
    pitch = new Quaternion();
  const frame = new Quaternion(),
    previousTangent = new Vector3();
  for (let i = 0; i <= 128; i++) {
    const t = i / 128,
      travel = easeCinematic(t);
    curve.getTangentAt(travel, tangent);
    curve.getTangentAt(Math.max(0, travel - 0.008), before);
    curve.getTangentAt(Math.min(1, travel + 0.025), after);
    const curvature = Math.max(
      -1,
      Math.min(1, before.cross(after).dot(up) * 3),
    );
    const banking =
      Math.max(-0.14, Math.min(0.14, bank * 0.35 + curvature * 0.14)) *
      Math.sin(Math.PI * t) ** 2;
    // The immutable rig is +Z forward/+Y dorsal. Bound path pitch so world-up
    // remains well-defined; accumulated transport roll must not invert the hull.
    if (Math.hypot(tangent.x, tangent.z) < 0.0001) {
      tangent.x = previousTangent.x || 0;
      tangent.z = previousTangent.z || 1;
    }
    const span = Math.max(0.0001, Math.hypot(tangent.x, tangent.z));
    tangent.y = Math.max(-span * 0.75, Math.min(span * 0.75, tangent.y));
    tangent.normalize();
    frame.setFromRotationMatrix(matrix.lookAt(tangent, origin, up));
    previousTangent.copy(tangent);
    const orientation = frame
      .clone()
      .multiply(roll.setFromAxisAngle(forward, banking))
      .multiply(
        pitch.setFromAxisAngle(right, -0.025 * Math.sin(2 * Math.PI * t)),
      );
    // Take the current visible attitude into departure, then follow the real
    // curve tangent. Deceleration has a longer, eased resting-pose handoff.
    const leaving = easeCinematic(Math.min(1, t / 0.22));
    orientation.slerp(from.quaternion, 1 - leaving);
    const arriving = easeCinematic(Math.max(0, (t - 0.68) / 0.32));
    orientation.slerp(to.quaternion, arriving).normalize();
    if (
      rotations.length &&
      rotations[rotations.length - 1].dot(orientation) < 0
    ) {
      orientation.set(
        -orientation.x,
        -orientation.y,
        -orientation.z,
        -orientation.w,
      );
    }
    rotations.push(orientation);
  }
  // Arc-length sampling traverses tight bends faster in parameter space. Spread
  // angular acceleration across neighbouring samples without changing the route.
  const previous = rotations.map((q) => q.clone()),
    midpoint = new Quaternion();
  for (let pass = 0; pass < 24; pass++) {
    previous.forEach((q, i) => q.copy(rotations[i]));
    for (let i = 1; i < rotations.length - 1; i++) {
      midpoint.copy(previous[i - 1]).slerp(previous[i + 1], 0.5);
      rotations[i].copy(previous[i]).slerp(midpoint, 0.5);
    }
  }
  // Symmetric projection bounds angular travel while preserving exact endpoints.
  // No extra clock or frame-rate-dependent rotation owner is introduced.
  for (let pass = 0; pass < 32; pass++) {
    for (let i = 1; i < 128; i++) {
      const angle = rotations[i - 1].angleTo(rotations[i]);
      if (angle > 0.16) rotations[i].slerp(rotations[i - 1], 1 - 0.16 / angle);
    }
    for (let i = 127; i > 0; i--) {
      const angle = rotations[i + 1].angleTo(rotations[i]);
      if (angle > 0.16) rotations[i].slerp(rotations[i + 1], 1 - 0.16 / angle);
    }
  }
  return { curve, rotations, fromScale: from.scale, toScale: to.scale };
}
export type CinematicSegment = ReturnType<typeof createCinematicSegment>;
export function sampleCinematicSegment(
  segment: CinematicSegment,
  local: number,
  out: CinematicPose,
) {
  const t = clamp01(local),
    sample = t * 128,
    index = Math.min(127, Math.floor(sample));
  if (t < 1e-6) out.position.copy(segment.curve.v0);
  else if (t > 1 - 1e-6) out.position.copy(segment.curve.v3);
  else segment.curve.getPointAt(easeCinematic(t), out.position);
  out.quaternion.slerpQuaternions(
    segment.rotations[index],
    segment.rotations[index + 1],
    sample - index,
  );
  out.scale =
    t === 0
      ? segment.fromScale
      : t === 1
        ? segment.toScale
        : segment.fromScale +
          (segment.toScale - segment.fromScale) * easeCinematic(t);
  return out;
}
/** Fixed existing perspective camera; screen-safe anchor composition, actual world-space Z. */
export function createCinematicFlight(
  aspect: number,
  fov: number,
  home: CinematicPose,
) {
  const anchors = DESTINATION_STAGES.map((_, i) =>
    i === 0
      ? {
          position: home.position.clone(),
          quaternion: home.quaternion.clone(),
          scale: home.scale,
        }
      : restingPose(i, aspect, fov),
  );
  const segments = DESTINATION_STAGES.slice(1).map((stage, i) =>
    createCinematicSegment(
      anchors[i],
      anchors[i + 1],
      stageWorldPoint(DESTINATION_STAGES[i].departure, aspect, fov),
      stageWorldPoint(stage.entry, aspect, fov),
      stage.bank,
    ),
  );
  return { anchors, segments };
}
export function sampleCinematicFlight(
  path: ReturnType<typeof createCinematicFlight>,
  coordinate: number,
  out: CinematicPose,
) {
  const c = Math.max(0, Math.min(path.segments.length, coordinate));
  const i = Math.min(path.segments.length - 1, Math.floor(c));
  return sampleCinematicSegment(path.segments[i], c - i, out);
}
export function createCinematicTransit(
  from: CinematicPose,
  to: CinematicPose,
  entry?: Vector3,
  bank = 0.15,
) {
  const a = from.position.clone().lerp(to.position, 0.3),
    b = from.position.clone().lerp(to.position, 0.76);
  const depth = Math.min(from.position.z, to.position.z) - 5;
  a.z = depth;
  b.z = depth;
  if (entry) b.copy(entry);
  a.y += 0.7;
  b.y += 0.25;
  return createCinematicSegment(from, to, a, b, bank);
}
/** Progress-based handoff holds on interruption; no timed catch-up while stationary. */
export function blendCinematicHandoff(
  from: CinematicPose,
  to: CinematicPose,
  weight: number,
  out: CinematicPose,
) {
  const t = easeCinematic(weight);
  out.position.lerpVectors(from.position, to.position, t);
  if (out === to) out.quaternion.slerp(from.quaternion, 1 - t);
  else out.quaternion.slerpQuaternions(from.quaternion, to.quaternion, t);
  out.scale = from.scale + (to.scale - from.scale) * t;
  return out;
}
