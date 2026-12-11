/**
 * Format the backend job number for display, e.g. 1 -> "JOB-001".
 * Returns null when the backend has not supplied a number so callers can
 * render their own empty state.
 */
export function formatJobNumber(
  jobNumber: number | null | undefined
): string | null {
  if (
    typeof jobNumber !== "number" ||
    !Number.isInteger(jobNumber) ||
    jobNumber < 1
  ) {
    return null;
  }

  return `JOB-${String(jobNumber).padStart(3, "0")}`;
}
