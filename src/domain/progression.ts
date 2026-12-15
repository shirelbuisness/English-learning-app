import type { Unit } from '../content/types.ts';

/** A unit opens once every prerequisite unit has been completed at least once. */
export function isUnitUnlocked(unit: Unit, completedUnitIds: ReadonlySet<string>): boolean {
  return unit.prerequisiteUnitIds.every((id) => completedUnitIds.has(id));
}
