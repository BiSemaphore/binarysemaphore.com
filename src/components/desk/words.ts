const WORDS = [
  "no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
];

/** A count written as a word inside a sentence (principle 8); digits past twenty. */
export function countWord(n: number) {
  return WORDS[n] ?? String(n);
}

/** The same count, capitalised, for the start of a heading ("Nine threads"). */
export function CountWord(n: number) {
  const w = countWord(n);
  return w.charAt(0).toUpperCase() + w.slice(1);
}
