"use client";

import { CONSTELLATION_UNLOCK_KEY } from "../storage";
import type { ThingDefinition } from "../types";

/** Group name used by seed stars that participate in unlocking the constellation state. */
export const CONSTELLATION_SEED_GROUP = "seed";

/**
 * First registered easter-egg trigger.
 * Only this tiny predicate ships in the initial bundle; the unlocked module is
 * dynamically imported once every mounted seed star has been collected.
 */
export const constellationDefinition: ThingDefinition = {
  id: CONSTELLATION_UNLOCK_KEY,
  matches(event, ctx) {
    if (
      event.type !== "item:registered" &&
      event.type !== "item:unregistered" &&
      event.type !== "item:collected"
    ) {
      return false;
    }

    if (event.group !== CONSTELLATION_SEED_GROUP) {
      return false;
    }

    const { total, collected } = ctx.getGroupCounts(CONSTELLATION_SEED_GROUP);
    return total > 0 && total === collected;
  },
  load: () => import("./constellation-module"),
};

