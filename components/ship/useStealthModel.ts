"use client";

import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import { prepareStealthModel } from "@/lib/stealthModel";

export const STEALTH_MODEL_URL = "/models/stealth-web.glb";

export function useStealthModel() {
  const { scene } = useGLTF(STEALTH_MODEL_URL, true, true);
  return useMemo(() => prepareStealthModel(scene).clone(true), [scene]);
}

useGLTF.preload(STEALTH_MODEL_URL);
