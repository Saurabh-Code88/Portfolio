import test from "node:test";
import assert from "node:assert/strict";
import { Quaternion, Vector3 } from "three";
import { chapters, engineeringGroups } from "../content/expedition.ts";
import { toolkitCopy } from "../content/toolkit.ts";
import { chapterNeighbors, cinematicChapters } from "./chapterNavigation.ts";
import {
  advanceStationReturn,
  cancelStationReturn,
  canStartStationReturn,
  createStationReturn,
  returnDeparture,
  sampleReturnCruise,
  CHASE_ROTATION,
  sampleReturnDeparture,
  stationApproach,
  sampleStationApproach,
  stationReturnAppearance,
  RETURN_LOOK,
  stationReturnStatus,
  RETURN_TIMING,
} from "./stationReturn.ts";
import { createCinematicPose } from "./cinematicFlight.ts";
import { createShipIdle, applyShipIdle, restingPose } from "./shipStaging.ts";
import { createHomeComposition } from "./homeComposition.ts";
test("chapter neighbors preserve real section order and supported technologies", () => {
  assert.deepEqual(
    chapters.map((c) => c.id),
    ["hero", "toolkit", "projects", "research", "experience", "contact"],
  );
  chapters.forEach((c, i) => {
    const n = chapterNeighbors(c.id);
    assert.equal(n.previous?.id, chapters[i - 1]?.id);
    assert.equal(n.next?.id, chapters[i + 1]?.id);
  });
  const supported = new Set(toolkitCopy.groups.flatMap((g) => [...g.tools]));
  for (const group of engineeringGroups)
    for (const tool of group.tools) assert.ok(supported.has(tool));
});
test("chapter introduction and cinematic return share a desktop-only capability gate", () => {
  assert.equal(cinematicChapters(1280, false, true, true), true);
  for (const args of [
    [768, false, true, true],
    [375, false, true, true],
    [1280, true, true, true],
    [1280, false, false, true],
    [1280, false, true, false],
  ] as const)
    assert.equal(cinematicChapters(args[0], args[1], args[2], args[3]), false);
});
test("return phases conceal reset, wait for readiness and use a bounded timeout", () => {
  const s = createStationReturn();
  s.phase = "departing";
  const cut = RETURN_TIMING.departure + RETURN_TIMING.hyperspace;
  const arrival = cut + RETURN_TIMING.minimumPrepare;
  assert.equal(
    advanceStationReturn(s, RETURN_TIMING.departure - 1, false),
    "departing",
  );
  assert.equal(
    advanceStationReturn(s, RETURN_TIMING.departure, false),
    "hyperspace",
  );
  assert.equal(advanceStationReturn(s, cut, false), "preparing");
  assert.equal(advanceStationReturn(s, arrival - 1, true), "preparing");
  assert.equal(advanceStationReturn(s, arrival, true), "approach");
  assert.equal(
    advanceStationReturn(s, arrival + RETURN_TIMING.approach, true),
    "idle",
  );
  s.phase = "preparing";
  s.started = 0;
  assert.equal(
    advanceStationReturn(s, RETURN_TIMING.maximumPrepare - 1, false),
    "preparing",
  );
  assert.equal(
    advanceStationReturn(s, RETURN_TIMING.maximumPrepare, false),
    "approach",
  );
});
test("return repeated requests, interruption, skip and phase cleanup are deterministic", () => {
  const s = createStationReturn();
  assert.ok(canStartStationReturn(s.phase, "contact"));
  for (const phase of [
    "departing",
    "hyperspace",
    "preparing",
    "approach",
  ] as const) {
    s.phase = phase;
    s.reset = true;
    assert.equal(canStartStationReturn(s.phase, "contact"), false);
    cancelStationReturn(s);
    assert.deepEqual(s, createStationReturn());
  }
  let edges = 0;
  const stop = stationReturnStatus.subscribe(() => edges++);
  stationReturnStatus.publish("departing");
  stationReturnStatus.publish("departing");
  stationReturnStatus.publish("idle");
  stop();
  assert.equal(edges, 2);
});
test("recall centers and enlarges the ship, then arrives vertically at the unchanged Home pose", () => {
  const home = createHomeComposition(1280, 800).ship,
    from = {
      position: new Vector3(-2, 0, -1),
      quaternion: new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), 2.7),
      scale: 1.37,
    },
    out = createCinematicPose();
  const recall = returnDeparture(from, home);
  sampleReturnDeparture(recall, 0, out);
  assert.ok(out.quaternion.angleTo(from.quaternion) < 1e-6);
  assert.ok(out.position.equals(from.position));
  const departureEnd = sampleReturnDeparture(recall, 1, createCinematicPose());
  assert.equal(
    departureEnd.scale,
    Math.max(from.scale, home.scale) * RETURN_LOOK.enlargement,
  );
  assert.equal(departureEnd.position.x, 0);
  assert.equal(departureEnd.position.y, 0);
  assert.equal(departureEnd.position.z, home.position.z);
  assert.ok(departureEnd.scale > from.scale && departureEnd.scale > home.scale);
  assert.ok(departureEnd.quaternion.angleTo(CHASE_ROTATION) < 1e-6);
  const joinedPath = stationApproach(home, departureEnd);
  sampleStationApproach(joinedPath, 0, out);
  assert.ok(out.position.distanceTo(departureEnd.position) < 1e-9);
  assert.ok(out.quaternion.angleTo(departureEnd.quaternion) < 1e-6);
  assert.equal(out.scale, departureEnd.scale);
  for (const t of [0, 0.25, 0.5, 0.8, 1]) {
    sampleStationApproach(joinedPath, t, out);
    assert.equal(out.position.x, home.position.x);
    assert.ok(Math.abs(out.position.z - home.position.z) < 1e-9);
    if (t >= RETURN_LOOK.settleAt)
      assert.ok(out.quaternion.angleTo(home.quaternion) < 1e-6);
    if (t >= RETURN_LOOK.settleAt) {
      assert.ok(out.position.distanceTo(home.position) < 1e-9);
      assert.equal(out.scale, home.scale);
    }
  }
});

test("Contact recall starts at the staged pose and joins the unchanged Home approach", () => {
  for (const [width, height] of [
    [1024, 800],
    [1280, 800],
    [1440, 900],
    [1920, 1080],
  ]) {
    const from = restingPose(5, width / height, 48);
    const home = createHomeComposition(width, height).ship;
    const path = returnDeparture(from, home);
    const start = sampleReturnDeparture(path, 0, createCinematicPose());
    assert.ok(start.position.distanceTo(from.position) < 1e-9);
    assert.ok(start.quaternion.angleTo(from.quaternion) < 1e-6);
    assert.equal(start.scale, from.scale);
    const end = sampleReturnDeparture(path, 1, createCinematicPose());
    const approach = stationApproach(home, end);
    const join = sampleStationApproach(approach, 0, createCinematicPose());
    assert.ok(join.position.distanceTo(end.position) < 1e-9);
    assert.ok(join.quaternion.angleTo(end.quaternion) < 1e-6);
    assert.equal(join.scale, end.scale);
    const dock = sampleStationApproach(approach, 1, createCinematicPose());
    assert.ok(dock.position.distanceTo(home.position) < 1e-9);
    assert.ok(dock.quaternion.angleTo(home.quaternion) < 1e-6);
    assert.equal(dock.scale, home.scale);
  }
});

test("rear-facing hyperspace is stable, moves away, and joins arrival without a pose swap", () => {
  const home = createHomeComposition(1280, 800).ship,
    departure = returnDeparture(restingPose(5, 1.6, 48), home);
  let previousZ = Infinity;
  for (let i = 0; i <= 100; i++) {
    const pose = sampleReturnCruise(departure, i / 100, createCinematicPose());
    assert.ok(pose.quaternion.angleTo(CHASE_ROTATION) < 1e-6);
    assert.ok(new Vector3(0, 1, 0).applyQuaternion(pose.quaternion).y > 0.99);
    assert.ok(new Vector3(0, 0, 1).applyQuaternion(pose.quaternion).z < -0.99);
    assert.ok(pose.position.z <= previousZ);
    previousZ = pose.position.z;
    for (const phase of [
      "departing",
      "hyperspace",
      "preparing",
      "approach",
    ] as const)
      assert.equal(stationReturnAppearance(phase, i * 30).spin, 0);
  }
  const end = sampleReturnCruise(departure, 1, createCinematicPose()),
    arrival = stationApproach(home, end);
  const join = sampleStationApproach(arrival, 0, createCinematicPose());
  assert.ok(join.position.distanceTo(end.position) < 1e-9);
  assert.ok(join.quaternion.angleTo(end.quaternion) < 1e-6);
  assert.equal(join.scale, end.scale);
  const dock = sampleStationApproach(arrival, 1, createCinematicPose());
  assert.ok(dock.position.distanceTo(home.position) < 1e-9);
  assert.ok(dock.quaternion.angleTo(home.quaternion) < 1e-6);
  assert.equal(dock.scale, home.scale);
  assert.ok(stationReturnAppearance("preparing", 0).veil < 0.5);
});

test("Home levitation and attitude stay bounded without continuous idle rotation", () => {
  const state = createShipIdle(),
    home = createHomeComposition(1280, 800).ship;
  const out = createCinematicPose(),
    q = new Quaternion(),
    previous = home.quaternion.clone();
  let maxHeight = 0;
  for (let i = 0; i < 44 * 60; i++) {
    out.position.copy(home.position);
    out.quaternion.copy(home.quaternion);
    applyShipIdle(state, 0, 1 / 60, out, q);
    maxHeight = Math.max(maxHeight, Math.abs(out.position.y - home.position.y));
    assert.ok(Math.abs(out.position.y - home.position.y) <= 0.055 + 1e-9);
    assert.ok(out.quaternion.angleTo(home.quaternion) < 0.025);
    assert.ok(out.quaternion.angleTo(previous) < 0.002);
    previous.copy(out.quaternion);
  }
  assert.ok(maxHeight > 0.04);
  assert.ok(Math.abs(state.angle) <= 0.009);
});
