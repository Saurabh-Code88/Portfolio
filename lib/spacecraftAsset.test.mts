import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Box3, Euler, Quaternion, Vector3 } from "three";
import { projectedBounds } from "./homeComposition.ts";
import { createSpacecraftHome } from "./spacecraftHome.ts";
import { DESTINATION_STAGES, restingPose } from "./shipStaging.ts";

const binary = readFileSync(
  new URL("../public/models/stealth-web.glb", import.meta.url),
);
const gltf = JSON.parse(
  binary.subarray(20, 20 + binary.readUInt32LE(12)).toString(),
);
const metadata = gltf.scenes[0].extras;
const points: Vector3[] = metadata.spacecraftFraming.map(
  (point: [number, number, number]) => new Vector3(...point),
);

test("shipped asset retains higher-detail geometry, authored 4K maps and a separate emissive mask", () => {
  const triangles =
    gltf.accessors[gltf.meshes[0].primitives[0].indices].count / 3;
  assert.ok(triangles >= 250000 && triangles <= 400000);
  assert.equal(triangles, metadata.spacecraftAsset.triangles);
  assert.equal(metadata.spacecraftAsset.sourceTriangles, 1499924);
  assert.ok(gltf.extensionsRequired.includes("EXT_meshopt_compression"));
  assert.ok(binary.length < 25000000);
  const normal = metadata.spacecraftAsset.textures.find((t: { name: string }) =>
    t.name.endsWith("_normal"),
  );
  assert.equal(normal.width, 4096);
  assert.equal(normal.height, 4096);
  const material = gltf.materials[0];
  assert.notEqual(
    material.emissiveTexture.index,
    material.pbrMetallicRoughness.baseColorTexture.index,
  );
  assert.ok(material.pbrMetallicRoughness.baseColorFactor[0] < 0.4);
});

test("actual raw-model envelope clears the viewport and HUD in every bounded chapter pose", () => {
  for (const [width, height] of [
    [1024, 768],
    [1280, 800],
    [1920, 1080],
  ]) {
    for (let index = 1; index <= 5; index++) {
      const pose = restingPose(index, width / height, 48);
      for (const angle of [-0.015, 0, 0.015]) {
        const rotation = new Quaternion().setFromEuler(
          new Euler(angle, 0, -angle * 0.75),
        );
        for (const bob of [-1, 1]) {
          const position = pose.position.clone();
          position.y += DESTINATION_STAGES[index].levitation * bob;
          const bounds = projectedBounds(
            points,
            {
              ...pose,
              position,
              quaternion: pose.quaternion.clone().multiply(rotation),
            },
            width,
            height,
          );
          assert.ok(
            bounds.left >= width * 0.025 && bounds.right <= width * 0.975,
            `horizontal ${width} ${index}`,
          );
          assert.ok(
            bounds.top >= height * 0.12 && bounds.bottom <= height * 0.92,
            `vertical ${width} ${index}: ${bounds.top}..${bounds.bottom}`,
          );
        }
      }
    }
  }
});

test("canonical hero is prominent while its actual hull stays in the reserved artwork column", () => {
  const box = new Box3().setFromPoints(points);
  const home = createSpacecraftHome(1280, 800, box, points);
  assert.ok(
    home.bounds.left >= 1280 * 0.35 && home.bounds.right <= 1280 * 0.65,
  );
  assert.ok(Math.max(home.bounds.width, home.bounds.height) >= 300);
});
