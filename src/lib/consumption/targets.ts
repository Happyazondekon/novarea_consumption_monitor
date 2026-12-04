/**
 * Daily consumption targets set by the client (2026-12-04). Any day above its
 * target is flagged in red: chart bars, consumption logs, Excel and PDF exports.
 *
 * Single source of truth: change a target here and every screen and export
 * follows.
 */
export const DAILY_TARGET: Record<"POWER" | "WATER", number> = {
  POWER: 900, // kWh per day
  WATER: 1.5, // m³ per day
};

/** Colour used for anything over target (bars, rows, labels, target line). */
export const OVER_TARGET_COLOR = "#EF4444";

export function dailyTargetFor(resource: string): number {
  return DAILY_TARGET[resource as keyof typeof DAILY_TARGET] ?? 0;
}

/** True when a day's consumption is strictly above its daily target. */
export function isOverDailyTarget(resource: string, consumption: number): boolean {
  const target = dailyTargetFor(resource);
  return target > 0 && consumption > target;
}
