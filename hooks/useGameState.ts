"use client";

import { useEffect, useSyncExternalStore } from "react";
import { things } from "@/lib/things/gamecore";
import { CONSTELLATION_SEED_COUNT, CONSTELLATION_SEED_GROUP } from "@/lib/things/items/constellation";
import { ensureThingsRegistered } from "@/lib/things/registry";
import { CONSTELLATION_UNLOCK_KEY } from "@/lib/things/storage";

export type GameSnapshot = {
  active: boolean;
  total: number;
  collected: number;
  resetRevision: number;
};

const SERVER_SNAPSHOT: GameSnapshot = { active: false, total: 0, collected: 0, resetRevision: 0 };
let cachedSnapshot: GameSnapshot = SERVER_SNAPSHOT;

function subscribe(onStoreChange: () => void) {
  ensureThingsRegistered();
  return things.subscribe(onStoreChange);
}

function getSnapshot(): GameSnapshot {
  const active = things.isUnlocked(CONSTELLATION_UNLOCK_KEY);
  const groupCounts = things.getGroupCounts(CONSTELLATION_SEED_GROUP);
  const total = Math.max(groupCounts.total, CONSTELLATION_SEED_COUNT);
  const collected = groupCounts.collected;
  const { resetRevision } = things.getSnapshot();

  if (
    cachedSnapshot.active !== active ||
    cachedSnapshot.total !== total ||
    cachedSnapshot.collected !== collected ||
    cachedSnapshot.resetRevision !== resetRevision
  ) {
    cachedSnapshot = { active, total, collected, resetRevision };
  }

  return cachedSnapshot;
}

function getServerSnapshot(): GameSnapshot {
  return SERVER_SNAPSHOT;
}

/**
 * Subscribe to the constellation state derived from the shared `things` store.
 * Caches the snapshot object so `useSyncExternalStore` stays referentially stable.
 */
export function useGameState(): GameSnapshot {
  useEffect(() => {
    ensureThingsRegistered();
    things.hydrate();
  }, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
