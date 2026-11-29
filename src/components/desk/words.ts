const WORDS = [
  "no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
];

/** A count written as a word inside a sentence (principle 8); digits past twenty. */
export function countWord(n: number) {
  return WORDS[n] ?? String(n);
}
