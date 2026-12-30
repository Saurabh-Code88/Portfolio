import { test } from "node:test";
import assert from "node:assert/strict";
import { Box3, BoxGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { prepareStealthModel, stealthFramingPoints } from "./stealthModel.ts";

test("stealth instances center and normalize while sharing loader-owned GPU resources", () => {
  const source = new Group();
  const mesh = new Mesh(new BoxGeometry(4, 2, 10), new MeshStandardMaterial());
  mesh.position.set(3, 5, 8);
  source.add(mesh);
  const normalized = prepareStealthModel(source);
  assert.equal(prepareStealthModel(source), normalized);
  const a = normalized.clone(true), b = normalized.clone(true);
  const size = new Box3().setFromObject(a).getSize(new Vector3());
  assert.ok(Math.abs(size.z - 2) < 1e-6);
  assert.ok(new Box3().setFromObject(a).getCenter(new Vector3()).length() < 1e-6);
  const meshes: Mesh[] = [];
  a.traverse(object => { if (object instanceof Mesh) meshes.push(object); });
  assert.equal(meshes[0].geometry, mesh.geometry);
  assert.equal(meshes[0].material, mesh.material);
  a.position.x = 42;
  assert.equal(b.position.x, 0);
  assert.equal(mesh.position.x, 3);
});

test("compact framing slices preserve the full normalized hull envelope", () => {
  const source = new Group();
  source.add(new Mesh(new BoxGeometry(4, 2, 10), new MeshStandardMaterial()));
  const model = prepareStealthModel(source).clone(true);
  const points = stealthFramingPoints(model);
  assert.ok(points.length <= 256 && points.length > 0);
  const bounds = new Box3().setFromPoints(points), original = new Box3().setFromObject(model);
  assert.ok(bounds.min.distanceTo(original.min) < 1e-8);
  assert.ok(bounds.max.distanceTo(original.max) < 1e-8);
  assert.ok(points.every(p => p.toArray().every(Number.isFinite)));
});
