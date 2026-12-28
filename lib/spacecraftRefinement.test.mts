import { test } from "node:test";
import assert from "node:assert/strict";
import { Box3, Vector3 } from "three";
import { ENGINE_NOZZLES, HERO_ROTATION } from "./spacecraftLook.ts";
import { createThrustState, updateThrust } from "./propulsion.ts";
import { createSpacecraftHome } from "./spacecraftHome.ts";
import {
  createCinematicFlight,
  createCinematicPose,
  sampleCinematicSegment,
} from "./cinematicFlight.ts";
import { easeCinematic } from "./cinematicTimeline.ts";
import { restingPose } from "./shipStaging.ts";

test("all five calibrated nozzles are rear-facing, finite and inside the normalized rear assembly", () => {
  assert.equal(ENGINE_NOZZLES.length, 5);
  assert.equal(new Set(ENGINE_NOZZLES.map((engine) => engine.id)).size, 5);
  for (const engine of ENGINE_NOZZLES) {
    assert.ok(
      [...engine.position, ...engine.direction, engine.radius].every(
        Number.isFinite,
      ),
    );
    assert.ok(
      Math.abs(engine.position[0]) < 0.2 &&
        engine.position[2] > -1.01 &&
        engine.position[2] < -0.85,
    );
    assert.ok(engine.radius > 0.01 && engine.radius < 0.06);
    assert.ok(new Vector3(...engine.direction).normalize().z < -0.995);
  }
  assert.ok(
    Math.abs(ENGINE_NOZZLES[0].position[0] + ENGINE_NOZZLES[1].position[0]) <
      0.003,
  );
});

test("hero and all chapter resting poses face the visitor without vertical or rear-facing noses", () => {
  const hull = new Box3(
    new Vector3(-0.48, -0.265, -1),
    new Vector3(0.48, 0.265, 1),
  );
  const { pose } = createSpacecraftHome(1280, 800, hull);
  const forward = new Vector3(0, 0, 1).applyQuaternion(pose.quaternion);
  assert.ok(Math.abs(Math.asin(-forward.y) - HERO_ROTATION[0]) < 1e-8);
  assert.ok(forward.z > 0.97 && Math.abs(forward.x) < 1e-8);
  for (let i = 1; i <= 5; i++) {
    const resting = restingPose(i, 1.6, 48);
    const facing = new Vector3(0, 0, 1).applyQuaternion(resting.quaternion);
    const visitor = new Vector3(0, 0, 8).sub(resting.position).normalize();
    assert.ok(facing.dot(visitor) > 0.75);
    assert.ok(Math.abs(facing.y) < 0.3);
  }
});

test("cruise orientation follows the actual spline tangent while endpoint poses remain exact", () => {
  const hull = new Box3(
    new Vector3(-0.48, -0.265, -1),
    new Vector3(0.48, 0.265, 1),
  );
  const home = createSpacecraftHome(1280, 800, hull).pose;
  const path = createCinematicFlight(1.6, 48, home),
    pose = createCinematicPose();
  for (const segment of path.segments) {
    for (const t of [0.25, 0.35, 0.5, 0.6]) {
      sampleCinematicSegment(segment, t, pose);
      const forward = new Vector3(0, 0, 1).applyQuaternion(pose.quaternion);
      const tangent = segment.curve.getTangentAt(easeCinematic(t));
      assert.ok(forward.dot(tangent) > 0.45);
    }
  }
});

test("propulsion reacts smoothly to movement, deceleration and hyperspace", () => {
  const state = createThrustState(),
    position = new Vector3();
  for (let i = 0; i < 180; i++) updateThrust(state, position, 1 / 60, 0.45, 0);
  const idle = state.power;
  assert.ok(idle > 0.15 && idle < 0.22);
  for (let i = 0; i < 240; i++) {
    position.x += 0.08;
    const previous = state.power;
    updateThrust(state, position, 1 / 60, 0.85, 0);
    assert.ok(Math.abs(state.power - previous) < 0.15);
  }
  assert.ok(state.power > idle * 3);
  const cruising = state.power;
  updateThrust(state, position, 1 / 60, 0.45, 0);
  assert.ok(state.power > idle && state.power <= cruising + 0.01);
  for (let i = 0; i < 240; i++) updateThrust(state, position, 1 / 60, 0.45, 0);
  assert.ok(state.power < idle + 0.02);
  for (let i = 0; i < 120; i++) updateThrust(state, position, 1 / 60, 1.3, 1);
  assert.ok(state.power > 1);
});

test("every chapter curve, especially Projects to Research, keeps the dorsal hull upright", () => {
  const home = createSpacecraftHome(
    1280,
    800,
    new Box3(new Vector3(-0.48, -0.265, -1), new Vector3(0.48, 0.265, 1)),
  ).pose;
  const path = createCinematicFlight(1.6, 48, home),
    pose = createCinematicPose(),
    previousPose = createCinematicPose();
  for (const segment of path.segments)
    for (let i = 0; i <= 500; i++) {
      sampleCinematicSegment(segment, i / 500, pose);
      if (i)
        assert.ok(
          pose.quaternion.angleTo(previousPose.quaternion) < 0.045,
          "angular travel must remain bounded through turns",
        );
      previousPose.quaternion.copy(pose.quaternion);
      assert.ok(
        new Vector3(0, 1, 0).applyQuaternion(pose.quaternion).y > 0.5,
        "dorsal axis must never invert",
      );
      assert.ok(
        Math.abs(new Vector3(0, 0, 1).applyQuaternion(pose.quaternion).y) <
          0.75,
        "no vertical rocket attitude",
      );
    }
});
