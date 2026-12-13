export const days = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];
export const names = [
  "Montag",
  "Dienstag",
  "Mittwoch",
  "Donnerstag",
  "Freitag",
  "Samstag",
  "Sonntag",
];
export function minutes(time) {
  const [h, m, s = 0] = time.split(":").map(Number);
  return h * 60 + m + s / 60;
}
export function clock(n) {
  return [Math.floor(n / 60), Math.floor(n % 60)]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
}
export function changeDay(blocks, index, block) {
  const next = blocks.filter((_, i) => i !== index);
  if (block) {
    const start = minutes(block.from),
      end = minutes(block.to);
    if (!(start >= 0 && end > start && end <= 1440))
      throw Error("Das Ende muss nach dem Beginn am selben Tag liegen.");
    if (next.some((b) => minutes(b.from) < end && minutes(b.to) > start))
      throw Error("Dieser Zeitraum ist bereits belegt.");
    next.push(block);
  }
  return next.sort((a, b) => minutes(a.from) - minutes(b.from));
}
export function dragRange(mode, start, end, origin, now) {
  const delta = now - origin,
    limit = (v, min, max) => Math.max(min, Math.min(max, v));
  if (mode === "move") {
    const x = limit(start + delta, 0, 1440 - (end - start));
    return [x, x + end - start];
  }
  if (mode === "start") return [limit(start + delta, 0, end - 15), end];
  if (mode === "end") return [start, limit(end + delta, start + 15, 1440)];
  const x = Math.min(origin, now, 1425);
  return [x, Math.min(1440, Math.max(origin, now, x + 15))];
}
