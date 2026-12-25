"use client";

import { things } from "./gamecore";
import { constellationDefinition } from "./items/constellation";
import type { ThingDefinition } from "./types";

/**
 * Central list of lazy-loaded definitions.
 * Add new entries here without modifying core UI components or the store.
 */
export const THINGS_REGISTRY: ThingDefinition[] = [constellationDefinition];

let registered = false;

/** Idempotently register all known definitions with the shared store. */
export function ensureThingsRegistered(): void {
  if (registered) return;

  registered = true;
  things.registerAll(THINGS_REGISTRY);
}

