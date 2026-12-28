"use client";

import { Html } from "@react-three/drei";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentProps,
  type MutableRefObject,
} from "react";
import { Box3, Vector3 } from "three";
import { useFrame } from "@react-three/fiber";
import { forwardSign, scale } from "@/lib/ship.config";
import { useStealthModel } from "./useStealthModel";
import { stealthFramingPoints } from "@/lib/stealthModel";
import { ENGINE_NOZZLES } from "@/lib/spacecraftLook";
import { createThrustState, updateThrust } from "@/lib/propulsion";
import { Propulsion } from "./Propulsion";

export function ShipModel({
  onClick,
  onLoad,
  onBounds,
  labels = true,
  labelPortal,
  enginePower,
}: {
  onClick?: () => void;
  onLoad?: () => void;
  onBounds?: (bounds: { nose: number; box: Box3; points: Vector3[] }) => void;
  labels?: boolean;
  labelPortal?: ComponentProps<typeof Html>["portal"];
  enginePower?: MutableRefObject<number>;
}) {
  const model = useStealthModel();
  const modelBounds = useMemo(() => new Box3().setFromObject(model), [model]);
  const points = useMemo(() => stealthFramingPoints(model), [model]);
  const thrust = useRef(createThrustState());
  const power = useRef(0.18),
    boost = useRef(0);
  const worldPosition = useMemo(() => new Vector3(), []);
  const defaultEnginePower = useRef(0.45);
  const sharedEnginePower = enginePower ?? defaultEnginePower;
  const modelRotation = forwardSign < 0 ? Math.PI : 0;
  useLayoutEffect(() => onLoad?.(), [onLoad]);
  useLayoutEffect(
    () =>
      onBounds?.({
        nose: Math.max(0, modelBounds.max.z),
        box: new Box3(
          modelBounds.min.clone().multiplyScalar(scale),
          modelBounds.max.clone().multiplyScalar(scale),
        ),
        points: points.map((point) => point.clone().multiplyScalar(scale)),
      }),
    [modelBounds, onBounds, points],
  );
  useFrame((_, delta) => {
    boost.current =
      Number(
        document.documentElement.style.getPropertyValue("--return-light"),
      ) || 0;
    model.getWorldPosition(worldPosition);
    power.current = updateThrust(
      thrust.current,
      worldPosition,
      delta,
      sharedEnginePower.current,
      boost.current,
    );
  });

  return (
    <group
      scale={scale}
      rotation={[0, modelRotation, 0]}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.();
      }}
    >
      <primitive object={model} dispose={null} />
      <Propulsion engines={ENGINE_NOZZLES} power={power} boost={boost} />
      {labels && (
        <Html
          portal={labelPortal}
          position={[0, 0, 1.15]}
          center
          distanceFactor={5}
        >
          <span className="ship-end-label">+Z</span>
        </Html>
      )}
      {labels && (
        <Html
          portal={labelPortal}
          position={[0, 0, -1.15]}
          center
          distanceFactor={5}
        >
          <span className="ship-end-label">-Z</span>
        </Html>
      )}
    </group>
  );
}
