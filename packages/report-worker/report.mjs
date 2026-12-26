// The worker receives only the approved input. It doesn't decide who can read the result.
export function total(cents) {
  return { totalCents: cents.reduce((sum, value) => sum + value, 0) };
}
