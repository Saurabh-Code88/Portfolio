import test from "node:test";
import assert from "node:assert/strict";
import { arrivalExpansion, chapterContentStyle, fluidRevealStyle, JOURNEY_SCROLL_FACTOR, smoothJourneyPosition } from "./journeyMotion.ts";
import { createScrollOrbitSample, sampleScrollOrbit } from "./scrollOrbit.ts";

test("chapter fades leave a clear flight interval and stationary content", () => {
  const offsets = [0, 1000, 2300, 3500];
  for (let i = 0; i < offsets.length - 1; i++) {
    const start = offsets[i], gap = offsets[i + 1] - start;
    assert.equal(chapterContentStyle(start, offsets, i).opacity, 1);
    assert.equal(chapterContentStyle(start + gap, offsets, i + 1).opacity, 1);
    for (const t of [0, .05, .10]) {
      const x = start + gap * t;
      assert.equal(chapterContentStyle(x, offsets, i).opacity, 1);
      assert.equal(chapterContentStyle(x, offsets, i + 1).opacity, 0);
    }
    for (const t of [.90, .95, 1]) {
      const x = start + gap * t;
      assert.equal(chapterContentStyle(x, offsets, i).opacity, 0);
      assert.equal(chapterContentStyle(x, offsets, i + 1).opacity, 1);
    }
    for (const t of [.32, .47, .62]) {
      const x = start + gap * t;
      assert.ok(chapterContentStyle(x, offsets, i).opacity < 1e-12);
      assert.ok(chapterContentStyle(x, offsets, i + 1).opacity < 1e-12);
    }
    assert.ok(Math.abs(chapterContentStyle(start + gap * .21, offsets, i).opacity - .5) < 1e-12);
    assert.ok(Math.abs(chapterContentStyle(start + gap * .76, offsets, i + 1).opacity - .5) < 1e-12);
    const forward = [];
    for (let step = 0; step <= 100; step++) {
      const x = start + gap * step / 100;
      const values = offsets.map((offset, index) => {
        const style = chapterContentStyle(x, offsets, index);
        assert.equal(offset - x + style.x, 0);
        assert.ok(Math.abs(style.y) <= 12);
        return style.opacity;
      });
      assert.ok(values.filter(opacity => opacity > 1e-12).length <= 1);
      if (step > 0) {
        assert.ok(values[i] <= forward[step - 1][i]);
        assert.ok(values[i + 1] >= forward[step - 1][i + 1]);
      }
      forward.push(values);
    }
    for (let step = 100; step >= 0; step--) {
      const x = start + gap * step / 100;
      assert.deepEqual(offsets.map((_, index) => chapterContentStyle(x, offsets, index).opacity), forward[step]);
    }
  }
});

test("desktop pacing reduces distance per wheel input; easing is bounded and reversible", () => {
  assert.ok(JOURNEY_SCROLL_FACTOR >= 2.5);
  let x = 0;
  for (let i = 0; i < 240; i++) {
    const next = smoothJourneyPosition(x, 1280, 1 / 60);
    assert.ok(next >= x && next <= 1280);
    x = next;
  }
  assert.equal(x, 1280);
  assert.ok(smoothJourneyPosition(x, 0, 1 / 60) < x);
  assert.equal(smoothJourneyPosition(300, 300, .05), 300);
  assert.equal(smoothJourneyPosition(0, 100, 0), 0);
});
test("journey damping is stable across frame rates", () => {
  let slow = 0, fast = 0;
  for (let i = 0; i < 30; i++) slow = smoothJourneyPosition(slow, 1280, 1 / 60);
  for (let i = 0; i < 60; i++) fast = smoothJourneyPosition(fast, 1280, 1 / 120);
  assert.ok(Math.abs(slow - fast) < 1e-9);
});
test("content unfolds only after the full orbit, then reaches a readable endpoint", () => {
  assert.equal(arrivalExpansion(.82), 0);
  assert.equal(arrivalExpansion(1), 1);
  const bounds = { left: .05, right: .8, centerX: .425, centerY: .5, radiusX: .38, radiusY: .32 };
  const sample = createScrollOrbitSample();
  for (let local = 0; local <= 1; local += .001) {
    sampleScrollOrbit(local, bounds, .9, .5, .58, .9, .5, sample);
    if (sample.phase === "orbit" || sample.phase === "travel") assert.equal(sample.arrival, 0);
    assert.ok(sample.arrival >= 0 && sample.arrival <= 1);
  }
  for (let index = 0; index < 10; index++) {
    assert.deepEqual(fluidRevealStyle(1, index), { opacity: 1, x: 1, y: 1, skew: 0 });
    assert.equal(fluidRevealStyle(0, index).opacity, 0);
  }
  assert.ok(fluidRevealStyle(.4, 0).x > fluidRevealStyle(.4, 4).x);
});
