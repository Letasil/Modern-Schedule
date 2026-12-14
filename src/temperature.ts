export const temperatureStep = 0.5;

export function formatTemperature(value: number, language: string) {
  return new Intl.NumberFormat(language, {
    minimumFractionDigits: 1,
    // Preserve the precision of values already saved by older versions.
    maximumFractionDigits: 20,
    useGrouping: false,
  }).format(value);
}

export function readTemperature(value: unknown): number {
  const number = typeof value === "number" ? value
    : typeof value === "string" && /^-?\d+(?:[,.]\d)?$/.test(value.trim())
      ? Number(value.replace(",", "."))
      : NaN;
  if (!Number.isFinite(number)) throw Error("Ungültige Temperatur / Invalid temperature");
  return number;
}

export function adjustTemperature(value: number, direction: number, min: number, max: number) {
  const tenths = Math.round(value * 10) + direction * temperatureStep * 10;
  return Math.min(Math.floor(max * 10), Math.max(Math.ceil(min * 10), tenths)) / 10;
}
