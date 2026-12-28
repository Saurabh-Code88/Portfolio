import { Box3, Group, Mesh, Object3D, Vector3 } from "three";

const prepared = new WeakMap<Object3D, Group>();

/** Clone transforms only. Loader-owned geometry, materials and WebP textures stay shared.
 * The supplied asset's node rotation already points its nose along +Z.
 */
export function prepareStealthModel(source: Object3D) {
  const cached = prepared.get(source);
  if (cached) return cached;
  const root = new Group();
  const model = source.clone(true);
  const bounds = new Box3().setFromObject(model);
  const center = bounds.getCenter(new Vector3());
  const size = bounds.getSize(new Vector3());
  model.position.sub(center);
  root.add(model);
  root.scale.setScalar(2 / Math.max(size.x, size.y, size.z, 0.001));
  root.updateMatrixWorld(true);
  prepared.set(source, root);
  return root;
}

/** Measure the two rear hull clusters in normalized model space, not old-ship offsets. */
export function stealthNozzles(model: Object3D): readonly (readonly [number, number, number])[] {
  model.updateMatrixWorld(true);
  const bounds = new Box3().setFromObject(model);
  const center = bounds.getCenter(new Vector3());
  const rearDepth = bounds.getSize(new Vector3()).z * 0.04;
  const clusters = [new Box3(), new Box3()];
  const point = new Vector3();
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const positions = object.geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      point.fromBufferAttribute(positions, i).applyMatrix4(object.matrixWorld);
      if (point.z <= bounds.min.z + rearDepth) clusters[point.x < center.x ? 0 : 1].expandByPoint(point);
    }
  });
  return clusters.filter(box => !box.isEmpty()).map(box => {
    const nozzle = box.getCenter(new Vector3());
    return [nozzle.x, nozzle.y, bounds.min.z] as const;
  });
}

