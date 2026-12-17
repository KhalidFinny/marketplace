const STOP_WORDS = new Set([
  "for",
  "with",
  "and",
  "the",
  "two",
  "size",
  "inch",
  "in",
  "a",
  "an",
  "of",
  "to",
  "on",
  "pro",
  "over",
  "sale",
  "orange",
  "green",
  "black",
  "cream",
  "wireless",
  "acoustic",
  "velvet",
  "running",
  "office",
  "floor",
  "accent",
  "set",
  "gig",
  "bag",
]);

export function extractKeywords(titles: string[]): string[] {
  const counts = new Map<string, number>();
  for (const title of titles) {
    for (const raw of title.toLowerCase().split(/[^a-z0-9-]+/)) {
      const word = raw.replace(/^-+|-+$/g, "");
      if (word.length < 3 || STOP_WORDS.has(word) || /^[0-9]/.test(word)) continue;
      counts.set(word, (counts.get(word) ?? 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([word]) => word);
}
