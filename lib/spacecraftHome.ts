import { Box3, Euler, Quaternion, Vector3 } from "three";
import { HOME_COMPOSITION, projectedBounds } from "./homeComposition.ts";

/** One home anchor for the same object that travels. A rotation-safe envelope
 * reserves the existing central artwork column without involving a second model.
 */
export function createSpacecraftHome(width: number, height: number, hull: Box3) {
  const radius = Math.hypot(...(["x", "y", "z"] as const).map(axis => Math.max(Math.abs(hull.min[axis]), Math.abs(hull.max[axis]))));
  const envelope = new Box3(new Vector3(-radius, -radius, -radius), new Vector3(radius, radius, radius));
  const depth = HOME_COMPOSITION.depth;
  const halfHeight = depth * Math.tan(48 * Math.PI / 360);
  const desktop = width >= 1024;
  const centerX = desktop ? 0.5 : 0.76;
  const pose = {
    position: new Vector3((centerX - .5) * 2 * halfHeight * width / height, 0, 8 - depth),
    quaternion: new Quaternion().setFromEuler(new Euler(HOME_COMPOSITION.stationPitch, HOME_COMPOSITION.stationYaw, 0)),
    scale: 1,
  };
  let low = .01, high = 4;
  for (let i = 0; i < 20; i++) {
    pose.scale = (low + high) / 2;
    const bounds = projectedBounds(envelope, pose, width, height);
    const fits = bounds.left >= width * (desktop ? .35 : .55)
      && bounds.right <= width * (desktop ? .65 : .97)
      && bounds.top >= HOME_COMPOSITION.top
      && bounds.bottom <= height - HOME_COMPOSITION.bottom;
    if (fits) low = pose.scale; else high = pose.scale;
  }
  pose.scale = low;
  return { pose, bounds: projectedBounds(hull, pose, width, height) };
}
