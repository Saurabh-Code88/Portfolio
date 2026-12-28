import { Color, MeshStandardMaterial } from "three";

/** Reuse authored maps and their variation; recolour illumination in linear space.
 * No extra textures, materials, lights or per-frame shader recompilation.
 */
export function refineSpacecraftMaterial(material: MeshStandardMaterial) {
  material.roughness = 0.49;
  material.metalness = 1;
  material.envMapIntensity = 1.65;
  material.color.setRGB(0.34, 0.36, 0.39);
  const amber = new Color("#FF852E").toArray().join(",");
  const burnt = new Color("#E64B18").toArray().join(",");
  const core = new Color("#FFBA65").toArray().join(",");
  const ember = new Color("#C42B20").toArray().join(",");
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
       if (diffuseColor.b > diffuseColor.r * 1.7 && diffuseColor.g > diffuseColor.r * 1.5 && diffuseColor.b > .035)
         diffuseColor.rgb = vec3(${amber}) * max(diffuseColor.g, diffuseColor.b);`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
       roughnessFactor += .055 * smoothstep(.15,.4,roughnessFactor);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
       float signalStrength = max(totalEmissiveRadiance.r, max(totalEmissiveRadiance.g, totalEmissiveRadiance.b));
       totalEmissiveRadiance = (totalEmissiveRadiance.b > totalEmissiveRadiance.r ? mix(vec3(${burnt}),mix(vec3(${amber}),vec3(${core}),smoothstep(.65,1.6,signalStrength)),smoothstep(.02,.5,signalStrength)) : vec3(${ember})) * signalStrength * .60;`,
      );
  };
  material.customProgramCacheKey = () => "spacecraft-titanium-molten-amber-v3";
  material.needsUpdate = true;
}
