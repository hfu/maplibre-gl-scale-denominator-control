const ROUND_STEPS = [1, 2, 2.5, 5];

/** The nearest round scale denominator, in log space: 1, 2, 2.5, 5 times a power of ten. */
export function nearestRoundDenominator(value: number) {
  if (!Number.isFinite(value) || value < 1) throw new RangeError("Invalid denominator");
  const decade = 10 ** Math.floor(Math.log10(value));
  const candidates = [...ROUND_STEPS.map(step => step * decade), 10 * decade];
  return candidates.reduce((best, candidate) =>
    Math.abs(Math.log(candidate / value)) < Math.abs(Math.log(best / value)) ? candidate : best);
}
