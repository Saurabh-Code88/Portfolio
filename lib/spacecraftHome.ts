import { Box3, Euler, Quaternion, Vector3 } from "three";
import { HOME_COMPOSITION, projectedBounds } from "./homeComposition.ts";
import { HERO_PROJECTED_ENLARGEMENT, HERO_ROTATION } from "./spacecraftLook.ts";

/** Fit the canonical front pose to the existing artwork column. Depth slices
 * preserve the narrow nose instead of projecting the rear wings at nose depth.
 * Interactive rotation is fitted too, without creating another model or camera.
 */
export function createSpacecraftHome(
  width: number,
  height: number,
  hull: Box3,
  points?: readonly Vector3[],
  userRotation = new Quaternion(),
) {
  const depth = HOME_COMPOSITION.depth;
  const halfHeight = depth * Math.tan((48 * Math.PI) / 360);
  const desktop = width >= 1024;
  const centerX = desktop ? 0.5 : 0.76;
  const position = new Vector3(
    ((centerX - 0.5) * 2 * halfHeight * width) / height,
    0,
    8 - depth,
  );
  const legacyRotation = new Quaternion().setFromEuler(
    new Euler(HOME_COMPOSITION.stationPitch, HOME_COMPOSITION.stationYaw, 0),
  );
  const quaternion = new Quaternion().setFromEuler(new Euler(...HERO_ROTATION));
  const fit = (
    shape: Box3 | readonly Vector3[],
    rotation: Quaternion,
    maxSpan = Infinity,
    padding = 0,
  ) => {
    let low = 0.01,
      high = 6;
    for (let i = 0; i < 24; i++) {
      const scale = (low + high) / 2;
      const b = projectedBounds(
        shape,
        { position, quaternion: rotation, scale },
        width,
        height,
      );
      const fits =
        b.left >= width * (desktop ? 0.35 : 0.55) + padding &&
        b.right <= width * (desktop ? 0.65 : 0.97) - padding &&
        b.top >= HOME_COMPOSITION.top + padding &&
        b.bottom <= height - HOME_COMPOSITION.bottom - padding &&
        Math.max(b.width, b.height) <= maxSpan;
      if (fits) low = scale;
      else high = scale;
    }
    return low;
  };
  const radius = Math.hypot(
    ...(["x", "y", "z"] as const).map((axis) =>
      Math.max(Math.abs(hull.min[axis]), Math.abs(hull.max[axis])),
    ),
  );
  const envelope = new Box3(
    new Vector3(-radius, -radius, -radius),
    new Vector3(radius, radius, radius),
  );
  const oldScale = fit(envelope, legacyRotation);
  const oldBounds = projectedBounds(
    points ?? hull,
    { position, quaternion: legacyRotation, scale: oldScale },
    width,
    height,
  );
  const desiredSpan =
    Math.max(oldBounds.width, oldBounds.height) * HERO_PROJECTED_ENLARGEMENT;
  const framingRotation = quaternion.clone().multiply(userRotation);
  const scale = fit(points ?? hull, framingRotation, desiredSpan, 12);
  const pose = { position, quaternion, scale };
  return {
    pose,
    bounds: projectedBounds(
      points ?? hull,
      { ...pose, quaternion: framingRotation },
      width,
      height,
    ),
  };
}
