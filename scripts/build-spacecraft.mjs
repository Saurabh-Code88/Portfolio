import fs from "node:fs/promises";
import { NodeIO } from "@gltf-transform/core";
import {
  ALL_EXTENSIONS,
  KHRMaterialsEmissiveStrength,
} from "@gltf-transform/extensions";
import { weld, simplify, meshopt } from "@gltf-transform/functions";
import {
  MeshoptEncoder,
  MeshoptDecoder,
  MeshoptSimplifier,
} from "meshoptimizer";
import sharp from "sharp";
import { Box3, Vector3, Matrix4 } from "three";

const [input, output = "public/models/stealth-web.glb"] = process.argv.slice(2);
if (!input)
  throw new Error(
    "Usage: node scripts/build-spacecraft.mjs <original.glb> [output.glb]",
  );
await Promise.all([
  MeshoptEncoder.ready,
  MeshoptDecoder.ready,
  MeshoptSimplifier.ready,
]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    "meshopt.encoder": MeshoptEncoder,
    "meshopt.decoder": MeshoptDecoder,
  });
const doc = await io.read(input);
const root = doc.getRoot();
const triangles = () =>
  root
    .listMeshes()
    .reduce(
      (sum, m) =>
        sum +
        m
          .listPrimitives()
          .reduce(
            (n, p) =>
              n +
              (p.getIndices()?.getCount() ??
                p.getAttribute("POSITION").getCount()) /
                3,
            0,
          ),
      0,
    );
const before = triangles();
// Bake a compact envelope from the authoritative source before simplification.
const sourcePoints = [],
  point = new Vector3(),
  sourceBox = new Box3();
for (const node of root.listNodes()) {
  const matrix = new Matrix4().fromArray(node.getWorldMatrix());
  for (const primitive of node.getMesh()?.listPrimitives() ?? []) {
    const positions = primitive.getAttribute("POSITION");
    for (let i = 0; i < positions.getCount(); i++) {
      const values = [];
      positions.getElement(i, values);
      point.fromArray(values).applyMatrix4(matrix);
      sourceBox.expandByPoint(point);
      sourcePoints.push(point.clone());
    }
  }
}
const center = sourceBox.getCenter(new Vector3()),
  unit = 2 / Math.max(...sourceBox.getSize(new Vector3()).toArray());
const slices = Array.from({ length: 32 }, () => new Box3());
for (const point of sourcePoints) {
  point.sub(center).multiplyScalar(unit);
  slices[
    Math.min(31, Math.max(0, Math.floor((point.z + 1) * 16)))
  ].expandByPoint(point);
}
const framing = slices
  .filter((box) => !box.isEmpty())
  .flatMap((box) =>
    [box.min.x, box.max.x].flatMap((x) =>
      [box.min.y, box.max.y].flatMap((y) =>
        [box.min.z, box.max.z].map((z) => [x, y, z]),
      ),
    ),
  );
root
  .listScenes()[0]
  .setExtras({
    ...root.listScenes()[0].getExtras(),
    spacecraftFraming: framing,
  });
sourcePoints.length = 0;

// Error bounded to 0.1% of mesh radius; preserve borders/UV seams, not a blind size target.
await doc.transform(
  weld(),
  simplify({
    simplifier: MeshoptSimplifier,
    ratio: 0.22,
    error: 0.001,
    lockBorder: true,
  }),
);
const material = root.listMaterials()[0];
const albedo = material.getBaseColorTexture();
const source = await sharp(albedo.getImage())
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const mask = Buffer.alloc(source.data.length);
let cyan = 0,
  red = 0;
for (let i = 0; i < source.data.length; i += 4) {
  const r = source.data[i],
    g = source.data[i + 1],
    b = source.data[i + 2];
  const cyanPixel = b > 105 && g > 85 && b > r * 1.7 && g > r * 1.5;
  const redPixel = r > 140 && r > g * 2.3 && r > b * 1.8;
  if (cyanPixel || redPixel) {
    const gain = cyanPixel ? 1 : 0.28;
    mask[i] = r * gain;
    mask[i + 1] = g * gain;
    mask[i + 2] = b * gain;
    if (cyanPixel) cyan++;
    else red++;
  }
  mask[i + 3] = 255;
}
const emissive = doc
  .createTexture("cockpit-and-red-accent-emissive-mask")
  .setMimeType("image/webp")
  .setImage(
    await sharp(mask, {
      raw: {
        width: source.info.width,
        height: source.info.height,
        channels: 4,
      },
    })
      .resize(2048, 2048)
      .webp({ lossless: true, effort: 6 })
      .toBuffer(),
  );
material.setEmissiveTexture(emissive).setEmissiveFactor([1, 1, 1]);
material.setExtension(
  "KHR_materials_emissive_strength",
  doc
    .createExtension(KHRMaterialsEmissiveStrength)
    .createEmissiveStrength()
    .setEmissiveStrength(1.8),
);
// Preserve all authored PBR maps and their spatial roughness/metallic variation.
material
  .setBaseColorFactor([0.28, 0.31, 0.36, 1])
  .setMetallicFactor(1)
  .setRoughnessFactor(0.95);
material
  .getExtension("KHR_materials_specular")
  ?.setSpecularColorFactor([1, 1, 1]);
const normal = material.getNormalTexture();
const orm = material.getMetallicRoughnessTexture();
for (const texture of root.listTextures()) {
  if (texture === emissive) continue;
  let image = sharp(texture.getImage());
  if (texture === orm)
    image = image.resize(2048, 2048, {
      fit: "inside",
      withoutEnlargement: true,
    });
  const encoded =
    texture === normal || texture === orm
      ? await image.webp({ lossless: true, effort: 6 }).toBuffer()
      : await image.webp({ quality: 96, effort: 6 }).toBuffer();
  texture.setImage(encoded).setMimeType("image/webp");
}
await doc.transform(
  meshopt({
    encoder: MeshoptEncoder,
    level: "high",
    quantizePosition: 16,
    quantizeNormal: 12,
    quantizeTexcoord: 16,
  }),
);
const textures = [];
for (const texture of root.listTextures()) {
  const info = await sharp(texture.getImage()).metadata();
  textures.push({
    name: texture.getName(),
    width: info.width,
    height: info.height,
  });
}
root
  .listScenes()[0]
  .setExtras({
    ...root.listScenes()[0].getExtras(),
    spacecraftAsset: {
      sourceTriangles: before,
      triangles: triangles(),
      textures,
    },
  });
await io.write(output, doc);
console.log(
  JSON.stringify({
    inputTriangles: before,
    outputTriangles: triangles(),
    bytes: (await fs.stat(output)).size,
    cyanMaskPixels: cyan,
    redMaskPixels: red,
    textures,
  }),
);
