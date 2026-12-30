import { test } from "node:test";
import assert from "node:assert/strict";
import { Box3, Euler, Quaternion, Vector3 } from "three";
import { createSpacecraftHome } from "./spacecraftHome.ts";
import { createCinematicFlight, createCinematicPose, sampleCinematicFlight, createCinematicTransit, sampleCinematicSegment } from "./cinematicFlight.ts";
import { projectedBounds } from "./homeComposition.ts";
import { returnDeparture, sampleReturnDeparture, stationApproach, sampleStationApproach } from "./stationReturn.ts";
import { spacecraftState } from "./spacecraftMotion.ts";
import { applyShipIdle, createShipIdle, restingPose } from "./shipStaging.ts";

const hull = new Box3(new Vector3(-.48, -.265, -1), new Vector3(.48, .265, 1));
test("one home pose fits the former station column through arbitrary user rotation", () => {
  for (const [width, height] of [[1280, 800], [1024, 768], [768, 1024], [1920, 1080]]) {
    for (let step = 0; step < 40; step++) {
      const rotation = new Quaternion().setFromEuler(new Euler(step * .31, step * .67, step * .19));
      const { pose } = createSpacecraftHome(width, height, hull, undefined, rotation);
      assert.ok(pose.scale > 0);
      const bounds = projectedBounds(hull, { ...pose, quaternion: pose.quaternion.clone().multiply(rotation) }, width, height);
      assert.ok(bounds.left >= width * (width >= 1024 ? .35 : .55) - .01);
      assert.ok(bounds.right <= width * (width >= 1024 ? .65 : .97) + .01);
      assert.ok(bounds.top >= 96 - .01);
      assert.ok(bounds.bottom <= height - 68 + .01);
    }
  }
});

test("departure and hyperspace return use the identical home pose; destinations stay unchanged", () => {
  const home = createSpacecraftHome(1280, 800, hull).pose;
  const path = createCinematicFlight(1.6, 48, home);
  const pose = createCinematicPose();
  sampleCinematicFlight(path, 0, pose);
  assert.ok(pose.position.distanceTo(home.position) < 1e-9);
  assert.ok(pose.quaternion.angleTo(home.quaternion) < 1e-7);
  for (let i = 1; i <= 5; i++) {
    sampleCinematicFlight(path, i, pose);
    assert.ok(pose.position.distanceTo(restingPose(i, 1.6, 48).position) < 1e-9);
  }
  const departure = returnDeparture(pose, home);
  sampleReturnDeparture(departure, 1, pose);
  const from = pose.position.clone();
  const approach = stationApproach(home, pose);
  sampleStationApproach(approach, 0, pose);
  assert.ok(pose.position.distanceTo(from) < 1e-9);
  sampleStationApproach(approach, 1, pose);
  assert.ok(pose.position.distanceTo(home.position) < 1e-9);
  assert.ok(pose.quaternion.angleTo(home.quaternion) < 1e-7);
  assert.equal(pose.scale, home.scale);
});

test("navigation departure starts from the visible levitating home pose, without a pose swap", () => {
  const home = createSpacecraftHome(1280, 800, hull).pose;
  const idle = createShipIdle();
  for (let i = 0; i < 240; i++) {
    home.quaternion.copy(createSpacecraftHome(1280, 800, hull).pose.quaternion);
    applyShipIdle(idle, 0, 1 / 60, home, new Quaternion());
  }
  const target = restingPose(1, 1.6, 48);
  const transit = createCinematicTransit(home, target, target.position);
  const pose = sampleCinematicSegment(transit, 0, createCinematicPose());
  assert.ok(pose.position.distanceTo(home.position) < 1e-9);
  assert.ok(pose.quaternion.angleTo(home.quaternion) < 1e-7);
  assert.equal(pose.scale, home.scale);
});

test("unified state readout follows existing flight and return clocks", () => {
  assert.equal(spacecraftState("idle", true, true, "idle"), "idle");
  assert.equal(spacecraftState("undock", false, false, "idle"), "departure");
  assert.equal(spacecraftState("travel", false, false, "idle"), "flight");
  assert.equal(spacecraftState("orbit", false, false, "idle"), "orbit");
  assert.equal(spacecraftState("settle", false, false, "idle"), "arrival");
  assert.equal(spacecraftState("idle", true, false, "idle"), "parked");
  assert.equal(spacecraftState("idle", true, true, "hyperspace"), "hyperspace");
  assert.equal(spacecraftState("idle", true, true, "approach"), "return");
});
