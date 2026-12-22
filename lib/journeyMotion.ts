export const JOURNEY_SCROLL_FACTOR = 3;
export const JOURNEY_RESPONSE = 10;
export const CHAPTER_DEPARTURE_START = .10;
export const CHAPTER_DEPARTURE_END = .32;
export const CHAPTER_ARRIVAL_START = .62;
export const CHAPTER_ARRIVAL_END = .90;

/** Position-only choreography: reversing scroll retraces exactly the same fade. */
export function chapterContentStyle(x: number, offsets: readonly number[], index: number) {
  const offset = offsets[index];
  const before = x < offset;
  const neighbor = offsets[index + (before ? -1 : 1)];
  const distance = Math.abs(x - offset) / Math.max(1, Math.abs((neighbor ?? offset) - offset));
  const hold = before ? 1 - CHAPTER_ARRIVAL_END : CHAPTER_DEPARTURE_START;
  const end = before ? 1 - CHAPTER_ARRIVAL_START : CHAPTER_DEPARTURE_END;
  const t = Math.max(0, Math.min(1, (distance - hold) / (end - hold)));
  const opacity = 1 - t * t * (3 - 2 * t);
  return { opacity, x: x - offset, y: (before ? 1 : -1) * 12 * (1 - opacity) };
}
export function smoothJourneyPosition(current: number, target: number, seconds: number) {
  const next = current + (target - current) * (1 - Math.exp(-JOURNEY_RESPONSE * Math.max(0, Math.min(.1, seconds))));
  return Math.abs(target - next) < .1 ? target : next;
}
export function arrivalExpansion(progress: number) {
  const t = Math.max(0, Math.min(1, (progress - .82) / .18));
  return t * t * (3 - 2 * t);
}
export function fluidRevealStyle(progress: number, index: number) {
  const delay = Math.min(index, 5) * .025;
  const t = Math.max(0, Math.min(1, (progress - delay) / (1 - delay)));
  const eased = t * t * (3 - 2 * t);
  return { opacity: eased, x: .06 + .94 * eased,
    y: .018 + .982 * eased ** 1.35, skew: Math.sin(Math.PI * t) * (1 - t) * 7 };
}
