import { Color, MeshStandardMaterial } from "three";

/** Reuse authored maps and their variation; recolour illumination in linear space.
 * No extra textures, materials, lights or per-frame shader recompilation.
 */
export function refineSpacecraftMaterial(material: MeshStandardMaterial) {
  material.roughness = 0.68;
  material.metalness = 1;
  material.envMapIntensity = 1.15;
  material.color.setRGB(0.34, 0.36, 0.39);
  const violet = new Color("#AC75F5").toArray().join(",");
  const gold = new Color("#FFD58A").toArray().join(",");
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
       if (diffuseColor.b > diffuseColor.r * 1.7 && diffuseColor.g > diffuseColor.r * 1.5 && diffuseColor.b > .035)
         diffuseColor.rgb = vec3(${violet}) * max(diffuseColor.g, diffuseColor.b);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
       float signalStrength = max(totalEmissiveRadiance.r, max(totalEmissiveRadiance.g, totalEmissiveRadiance.b));
       totalEmissiveRadiance = (totalEmissiveRadiance.b > totalEmissiveRadiance.r ? vec3(${violet}) : vec3(${gold})) * signalStrength * .75;`,
      );
  };
  material.customProgramCacheKey = () => "spacecraft-satin-violet-gold-v1";
  material.needsUpdate = true;
}
