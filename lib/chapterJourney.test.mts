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
  sampleReturnDeparture,
  stationApproach,
  sampleStationApproach,
  stationReturnAppearance,
  RETURN_LOOK,
  stationReturnStatus,
  RETURN_TIMING,
} from "./stationReturn.ts";
import {
  createCinematicPose,
} from "./cinematicFlight.ts";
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
  assert.equal(advanceStationReturn(s, RETURN_TIMING.departure - 1, false), "departing");
  assert.equal(advanceStationReturn(s, RETURN_TIMING.departure, false), "hyperspace");
  assert.equal(advanceStationReturn(s, cut, false), "preparing");
  assert.equal(advanceStationReturn(s, arrival - 1, true), "preparing");
  assert.equal(advanceStationReturn(s, arrival, true), "approach");
  assert.equal(advanceStationReturn(s, arrival + RETURN_TIMING.approach, true), "idle");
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
  assert.equal(departureEnd.scale, Math.max(from.scale, home.scale) * RETURN_LOOK.enlargement);
  assert.equal(departureEnd.position.x, 0);
  assert.equal(departureEnd.position.y, 0);
  assert.equal(departureEnd.position.z, home.position.z);
  assert.ok(departureEnd.scale > from.scale && departureEnd.scale > home.scale);
  assert.ok(departureEnd.quaternion.angleTo(home.quaternion) < 1e-6);
  const joinedPath = stationApproach(home, departureEnd);
  sampleStationApproach(joinedPath, 0, out);
  assert.ok(out.position.distanceTo(departureEnd.position) < 1e-9);
  assert.ok(out.quaternion.angleTo(departureEnd.quaternion) < 1e-6);
  assert.equal(out.scale, departureEnd.scale);
  for (const t of [0, .25, .5, .8, 1]) {
    sampleStationApproach(joinedPath, t, out);
    assert.equal(out.position.x, home.position.x);
    assert.ok(Math.abs(out.position.z - home.position.z) < 1e-9);
    assert.ok(out.quaternion.angleTo(home.quaternion) < 1e-6);
    if (t >= RETURN_LOOK.settleAt) {
      assert.ok(out.position.distanceTo(home.position) < 1e-9);
      assert.equal(out.scale, home.scale);
    }
  }
});

test("Contact recall starts at the staged pose and joins the unchanged Home approach", () => {
  for (const [width, height] of [[1024,800], [1280,800], [1440,900], [1920,1080]]) {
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

test("rush rotation stays longitudinal and brakes to whole turns with all effects settled", () => {
  const home = createHomeComposition(1280, 800).ship;
  const nose = new Vector3(0, 0, 1).applyQuaternion(home.quaternion);
  assert.equal(stationReturnAppearance("departing", RETURN_TIMING.departure).spin, stationReturnAppearance("hyperspace", 0).spin);
  assert.equal(stationReturnAppearance("hyperspace", RETURN_TIMING.hyperspace).spin, stationReturnAppearance("approach", 0).spin);
  assert.equal(stationReturnAppearance("preparing", 0).veil, 1);
  assert.equal(stationReturnAppearance("preparing", 0).stars, 0);
  let previousSpin = -Infinity, previousRise = Infinity;
  let previousSpeed = RETURN_LOOK.spinSpeed;
  for (let i = 0; i <= 100; i++) {
    const look = stationReturnAppearance("approach", RETURN_TIMING.approach * i / 100);
    assert.ok(look.spin >= previousSpin - 1e-9);
    assert.ok(look.stationRise <= previousRise);
    assert.ok(look.engine >= .55 && look.engine <= 1.3);
    if (i > 0) {
      const speed = (look.spin - previousSpin) / (RETURN_TIMING.approach / 100000);
      assert.ok(speed >= -1e-9 && speed <= previousSpeed + 1e-9, "arrival must only decelerate");
      assert.ok(speed <= 7 + 1e-9, "no corrective speed-up above the new peak");
      previousSpeed = speed;
    }
    const rotation = home.quaternion.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), look.spin));
    assert.ok(new Vector3(0, 0, 1).applyQuaternion(rotation).distanceTo(nose) < 1e-6);
    previousSpin = look.spin; previousRise = look.stationRise;
  }
  const settled = stationReturnAppearance("approach", RETURN_TIMING.approach);
  assert.equal(stationReturnAppearance("hyperspace", 0).engine, 1.3);
  assert.equal(stationReturnAppearance("approach", RETURN_TIMING.approach * RETURN_LOOK.settleAt).spin, settled.spin);
  assert.ok(Math.abs(settled.spin / (2 * Math.PI) - Math.round(settled.spin / (2 * Math.PI))) < 1e-9);
  assert.equal(settled.stationRise, 0);
  assert.equal(settled.engine, .55);
  assert.equal(settled.light, 0);
  assert.equal(settled.stars, 0);
  assert.equal(settled.veil, 0);
});
test("Home levitation and attitude stay bounded without continuous idle rotation", () => {
  const state = createShipIdle(), home = createHomeComposition(1280, 800).ship;
  const out = createCinematicPose(), q = new Quaternion(), previous = home.quaternion.clone();
  let maxHeight = 0;
  for (let i = 0; i < 44 * 60; i++) {
    out.position.copy(home.position); out.quaternion.copy(home.quaternion);
    applyShipIdle(state, 0, 1 / 60, out, q);
    maxHeight = Math.max(maxHeight, Math.abs(out.position.y - home.position.y));
    assert.ok(Math.abs(out.position.y - home.position.y) <= .055 + 1e-9);
    assert.ok(out.quaternion.angleTo(home.quaternion) < .025);
    assert.ok(out.quaternion.angleTo(previous) < .002);
    previous.copy(out.quaternion);
  }
  assert.ok(maxHeight > .04);
  assert.ok(Math.abs(state.angle) <= .009);
});
