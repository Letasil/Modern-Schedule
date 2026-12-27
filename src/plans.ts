/** Keep the same natural name order in the card and the dashboard editor. */
export function sortedPlans<T extends { name: string }>(plans: T[], language: string) {
  const names = new Intl.Collator(language, { numeric: true, sensitivity: "base" });
  return [...plans].sort((a, b) => names.compare(a.name, b.name));
}
