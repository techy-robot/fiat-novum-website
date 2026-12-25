"use client";

import { CONSTELLATION_UNLOCK_KEY } from "../storage";
import type { ThingDefinition } from "../types";

/** Group name used by seed stars that participate in unlocking the constellation state. */
export const CONSTELLATION_SEED_GROUP = "seed";

/**
 * Explicit minimum number of seeds required to unlock the constellation.
 * Declaring this here prevents partial mounts/unmounts across route transitions
 * from falsely shrinking the denominator.
 *
 * For future multi-page puzzles with explicit IDs, prefer `ctx.areAllCollected(REQUIRED_IDS)`
 * so progress is checked directly against persisted hashes regardless of what is mounted.
 */
export const CONSTELLATION_SEED_COUNT = 3;

/**
 * First registered easter-egg trigger.
 * Only this tiny predicate ships in the initial bundle; the unlocked module is
 * dynamically imported once all required seed stars have been collected.
 */
export const constellationDefinition: ThingDefinition = {
  id: CONSTELLATION_UNLOCK_KEY,
  matches(event, ctx) {
    if (event.type !== "item:collected") {
      return false;
    }

    if (event.group !== CONSTELLATION_SEED_GROUP) {
      return false;
    }

    const { total, collected } = ctx.getGroupCounts(CONSTELLATION_SEED_GROUP);
    const required = Math.max(CONSTELLATION_SEED_COUNT, total);
    return required > 0 && collected >= required;
  },
  load: () => import("./constellation-module"),
};

