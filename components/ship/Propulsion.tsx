"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, type MutableRefObject } from "react";
import {
  AdditiveBlending,
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Quaternion,
  ShaderMaterial,
  PointLight,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
} from "three";
import type { EngineNozzle } from "@/lib/propulsion";

const vertexShader = `
attribute float engineSeed;
uniform float uTime, uPower, uBoost;
varying float vAxial, vSeed;
varying vec3 vViewNormal, vViewDirection;
void main() {
  float t = uv.y;
  vec3 p = position;
  float turbulence = sin(t * 32.0 - uTime * 9.0 + engineSeed) * sin(t * 13.0 + uTime * 3.0);
  p.xz *= (1.0 + .10 * turbulence * t) * (1.0 + .28 * sin(3.141593 * t));
  p.y = (p.y + .5) * (.7 + 7.0 * max(0.0, uPower - .15) + 9.0 * uBoost);
  vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
  vViewNormal = normalize(normalMatrix * mat3(instanceMatrix) * normal);
  vViewDirection = -mv.xyz;
  vAxial = t; vSeed = engineSeed;
  gl_Position = projectionMatrix * mv;
}`;

const fragmentShader = `
uniform float uTime, uPower, uBoost, uCore;
varying float vAxial, vSeed;
varying vec3 vViewNormal, vViewDirection;
void main() {
  // Perspective interpolation can overshoot the tip UV by a few ulps.
  // A fractional power of a negative fade poisons bloom with NaNs from behind.
  float t = clamp(vAxial, 0.0, 1.0);
  float density = pow(abs(dot(normalize(vViewNormal), normalize(vViewDirection))), 1.8);
  float ripple = .88 + .12 * sin(t * 37.0 - uTime * 12.0 + vSeed);
  float fade = smoothstep(0.0, .035, t) * pow(max(0.0, 1.0 - t), 2.4);
  vec3 yellow = mix(vec3(1.0, .55, .055), vec3(1.0, .94, .69), uCore);
  vec3 color = mix(yellow, vec3(1.0, .075, .008), smoothstep(.12, 1.0, t));
  color *= mix(.9, 1.8, uCore) * (.65 + .45 * uPower + .65 * uBoost);
  gl_FragColor = vec4(color, density * ripple * fade * (.85 + .15 * sin(t * 63.0 - uTime * 15.0 + vSeed)) * mix(.19, .40, uCore));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Two instanced translucent shells share geometry/materials across every nozzle.
 * Smooth view-dependent density, an inner core and billboards avoid solid cone flames.
 */
export function Propulsion({
  engines,
  power,
  boost,
}: {
  engines: readonly EngineNozzle[];
  power: MutableRefObject<number>;
  boost: MutableRefObject<number>;
}) {
  const outer = useRef<InstancedMesh>(null),
    inner = useRef<InstancedMesh>(null);
  const lights = useRef<(PointLight | null)[]>([]);
  const cleanupTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resources = useMemo(() => {
    const geometry = new CylinderGeometry(0.018, 1, 1, 32, 16, true);
    geometry.setAttribute(
      "engineSeed",
      new InstancedBufferAttribute(
        new Float32Array(engines.map((_, i) => i * 2.399)),
        1,
      ),
    );
    const common = {
      uTime: { value: 0 },
      uPower: { value: 0.18 },
      uBoost: { value: 0 },
    };
    const material = (core: number) =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { ...common, uCore: { value: core } },
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
        side: DoubleSide,
      });
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const context = canvas.getContext("2d");
    if (context) {
      const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
      gradient.addColorStop(0, "rgba(255,251,216,1)");
      gradient.addColorStop(0.18, "rgba(255,204,78,.85)");
      gradient.addColorStop(0.48, "rgba(255,86,12,.25)");
      gradient.addColorStop(1, "rgba(180,26,0,0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, 128, 128);
    }
    const glow = new CanvasTexture(canvas);
    glow.colorSpace = SRGBColorSpace;
    const glowMaterial = new SpriteMaterial({
      map: glow,
      color: "#ffdf9b",
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    return {
      geometry,
      common,
      outer: material(0),
      inner: material(1),
      glow,
      glowMaterial,
    };
  }, [engines]);
  useLayoutEffect(() => {
    if (cleanupTimer.current) clearTimeout(cleanupTimer.current);
    const up = new Vector3(0, 1, 0),
      direction = new Vector3(),
      rotation = new Quaternion();
    const matrix = new Matrix4(),
      scale = new Vector3();
    engines.forEach((engine, index) => {
      rotation.setFromUnitVectors(
        up,
        direction.set(...engine.direction).normalize(),
      );
      matrix.compose(
        new Vector3(...engine.position),
        rotation,
        scale.setScalar(engine.radius),
      );
      outer.current?.setMatrixAt(index, matrix);
      matrix.compose(
        new Vector3(...engine.position),
        rotation,
        scale.set(
          engine.radius * 0.42,
          engine.radius * 0.72,
          engine.radius * 0.42,
        ),
      );
      inner.current?.setMatrixAt(index, matrix);
    });
    if (outer.current) outer.current.instanceMatrix.needsUpdate = true;
    if (inner.current) inner.current.instanceMatrix.needsUpdate = true;
    return () => {
      cleanupTimer.current = setTimeout(() => {
        resources.geometry.dispose();
        resources.outer.dispose();
        resources.inner.dispose();
        resources.glow.dispose();
        resources.glowMaterial.dispose();
      }, 0);
    };
  }, [engines, resources]);
  useFrame(({ clock }) => {
    lights.current.forEach((light) => {
      if (light)
        light.intensity = 0.2 + power.current * 0.8 + boost.current * 1.1;
    });
    resources.common.uTime.value = clock.elapsedTime;
    resources.common.uPower.value = power.current;
    resources.common.uBoost.value = boost.current;
    resources.glowMaterial.opacity = Math.min(
      0.9,
      0.22 + power.current * 0.45 + boost.current * 0.2,
    );
  });
  return (
    <group
      name="spacecraft-propulsion"
      userData={{ nozzleCount: engines.length }}
    >
      <instancedMesh
        ref={outer}
        args={[resources.geometry, resources.outer, engines.length]}
        frustumCulled={false}
        dispose={null}
        raycast={() => null}
      />
      <instancedMesh
        ref={inner}
        args={[resources.geometry, resources.inner, engines.length]}
        frustumCulled={false}
        dispose={null}
        raycast={() => null}
      />
      {engines.map((engine, index) => (
        <group
          key={engine.id}
          position={[...engine.position]}
          name={`engine-${engine.id}`}
        >
          <sprite
            material={resources.glowMaterial}
            scale={[engine.radius * 5, engine.radius * 5, 1]}
            dispose={null}
            raycast={() => null}
          />
          {engine.radius > 0.035 && (
            <pointLight
              ref={(light) => {
                lights.current[index] = light;
              }}
              color="#ff8c2c"
              intensity={0.65}
              distance={0.75}
              decay={2}
            />
          )}
        </group>
      ))}
    </group>
  );
}
