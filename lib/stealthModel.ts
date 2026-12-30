import { Box3, Group, Mesh, Object3D, Vector3 } from "three";

import { MeshStandardMaterial } from "three";
import { refineSpacecraftMaterial } from "./spacecraftMaterial.ts";
const prepared = new WeakMap<Object3D, Group>();

/** Clone transforms only. Loader-owned geometry, materials and WebP textures stay shared.
 * The supplied asset's node rotation already points its nose along +Z.
 */
export function prepareStealthModel(source: Object3D) {
  const cached = prepared.get(source);
  if (cached) return cached;
  const root = new Group();
  root.userData = { ...source.userData };
  const model = source.clone(true);
  const materials = new Set<MeshStandardMaterial>();
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    for (const material of Array.isArray(object.material)
      ? object.material
      : [object.material]) {
      if (
        material instanceof MeshStandardMaterial &&
        !materials.has(material)
      ) {
        materials.add(material);
        refineSpacecraftMaterial(material);
      }
    }
  });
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

/** Compact depth-sliced envelope, retaining the narrow nose and wide wings.
 * Unlike a whole-model box this does not pair the nose depth with rear wing width.
 */
export function stealthFramingPoints(model: Object3D) {
  const baked = model.userData.spacecraftFraming as number[][] | undefined;
  if (
    baked?.length &&
    baked.length <= 256 &&
    baked.every((point) => point.length === 3 && point.every(Number.isFinite))
  ) {
    return baked.map(
      (point) => new Vector3(...(point as [number, number, number])),
    );
  }
  model.updateWorldMatrix(true, true);
  const bounds = new Box3().setFromObject(model);
  const depth = Math.max(0.001, bounds.max.z - bounds.min.z);
  const slices = Array.from({ length: 32 }, () => new Box3());
  const point = new Vector3();
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const positions = object.geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      point.fromBufferAttribute(positions, i).applyMatrix4(object.matrixWorld);
      const index = Math.min(
        31,
        Math.max(0, Math.floor(((point.z - bounds.min.z) / depth) * 32)),
      );
      slices[index].expandByPoint(point);
    }
  });
  return slices
    .filter((box) => !box.isEmpty())
    .flatMap((box) =>
      [box.min.x, box.max.x].flatMap((x) =>
        [box.min.y, box.max.y].flatMap((y) =>
          [box.min.z, box.max.z].map((z) => new Vector3(x, y, z)),
        ),
      ),
    );
}
