"use client";

import { things } from "@/lib/things/gamecore";
import { ensureThingsRegistered } from "@/lib/things/registry";
import { CONSTELLATION_UNLOCK_KEY, hashString } from "@/lib/things/storage";

export { hashString };

const SEED_GROUP = "seed";

/**
 * Cursor position tracked relative to the star field.
 * `inside` becomes false when the pointer leaves the wrapper element.
 */
export type CursorState = {
  x: number;
  y: number;
  inside: boolean;
};

/** 2D point used for cursor and star positions. */
export type Position = {
  x: number;
  y: number;
};

/**
 * Default interaction tuning shared by the glow surface and star components.
 * Keeping these values in one place prevents the field from drifting out of sync.
 */
export const DEFAULTS = {
  activationRadius: 48,
  size: 14,
  interactionMode: "gameState" as const,
  twinkleDuration: 2.7,
  twinkleDelay: 0,
  callbackSequence: 0,
  callbackTarget: null,
};

/** Measure the Euclidean distance between two points. */
export function distanceBetween(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Convert viewport coordinates into the star's local parent coordinates. */
export function getLocalCursorPosition(cursor: Position, starElement: HTMLSpanElement | null) {
  const offsetParent = starElement?.offsetParent instanceof HTMLElement ? starElement.offsetParent : starElement?.parentElement;

  if (!offsetParent) {
    return cursor;
  }

  const rect = offsetParent.getBoundingClientRect();
  return {
    x: cursor.x - rect.left,
    y: cursor.y - rect.top,
  };
}

/**
 * Track mounted seed stars and their collected state.
 * Completed seeds stay counted even if their component later unmounts.
 */
export function createCollector() {
  const seeds = new Set<string>();
  const collected = new Set<string>();

  return {
    register(id: string) {
      seeds.add(id);
    },
    unregister(id: string) {
      if (!collected.has(id)) {
        seeds.delete(id);
      }
    },
    markCollected(id: string) {
      if (!collected.has(id)) collected.add(id);
    },
    getSeedCount() {
      return seeds.size;
    },
    getCollectedCount() {
      return collected.size;
    },
    allCollected() {
      return seeds.size > 0 && seeds.size === collected.size;
    },
  };
}

/** The shared game snapshot that the surface, hook, and stars observe. */
type GameState = { active: boolean; total: number; collected: number; resetRevision: number };
type GameListener = (s: GameState) => void;

/**
 * Compatibility facade over the shared `things` store for star-game components.
 * Keeps existing hooks and Plasmic-registered components working unchanged while
 * new easter eggs register directly via `lib/things/registry.ts`.
 */
class StarGame {
  private state: GameState = { active: false, total: 0, collected: 0, resetRevision: 0 };
  private listeners = new Set<GameListener>();
  private unsubscribeStore: (() => void) | null = null;

  constructor() {
    ensureThingsRegistered();
  }

  private ensureStoreSubscription() {
    if (this.unsubscribeStore) return;

    this.unsubscribeStore = things.subscribe(() => {
      this.syncFromStore();
    });
  }

  private syncFromStore() {
    const active = things.isUnlocked(CONSTELLATION_UNLOCK_KEY);
    const { total, collected } = things.getGroupCounts(SEED_GROUP);
    const { resetRevision } = things.getSnapshot();

    if (
      this.state.active !== active ||
      this.state.total !== total ||
      this.state.collected !== collected ||
      this.state.resetRevision !== resetRevision
    ) {
      this.state = { active, total, collected, resetRevision };
      this.emit();
    }
  }

  private maybeStartGame() {
    const { total, collected } = things.getGroupCounts(SEED_GROUP);
    if (total > 0 && total === collected && !things.isUnlocked(CONSTELLATION_UNLOCK_KEY)) {
      this.start();
    }
  }

  hydrate() {
    ensureThingsRegistered();
    this.ensureStoreSubscription();
    things.hydrate();
    this.syncFromStore();
  }

  /** Register a seed star so it participates in the unlock check. */
  registerSeedStar(id: string) {
    this.ensureStoreSubscription();
    things.registerGroupItem(SEED_GROUP, id);
    this.maybeStartGame();
  }

  /** Remove a seed star from the unlock check unless it has already been collected. */
  unregisterSeedStar(id: string) {
    things.unregisterGroupItem(SEED_GROUP, id);
    this.maybeStartGame();
  }

  /** Mark a registered seed star as collected. */
  markSeedCollected(id: string) {
    this.ensureStoreSubscription();
    things.markCollected(id, SEED_GROUP);
    this.maybeStartGame();
  }

  /** Remember that a star has been collected on this device. */
  markCollected(id: string) {
    things.markCollected(id);
  }

  /** Read whether a star has already been collected on this device. */
  isCollected(id: string) {
    return things.isCollected(id);
  }

  /** Activate the field once the seed collection phase is complete. */
  start() {
    things.unlock(CONSTELLATION_UNLOCK_KEY);
  }

  /** Return the store to its inactive state without touching progress counters. */
  stop() {
    things.lock(CONSTELLATION_UNLOCK_KEY);
  }

  /** Reset both the lifecycle state and the progress counters. */
  reset() {
    things.reset();
  }

  /**
   * Keep the shared counters aligned for ad hoc consumers.
   */
  setCounts(total: number, collected: number) {
    if (this.state.total !== total || this.state.collected !== collected) {
      this.state = { ...this.state, total, collected };
      this.emit();
    }
  }

  /** Increment the collected counter directly for ad hoc consumers. */
  collect(n = 1) {
    this.state = { ...this.state, collected: this.state.collected + n };
    this.emit();
  }

  /** Read the current seed collection progress as a 0-1 ratio. */
  getSeedCollectionProgress() {
    return this.state.total > 0 ? this.state.collected / this.state.total : 0;
  }

  /** Read the current snapshot without subscribing. */
  getState() {
    return this.state;
  }

  /** Subscribe to updates. Returns cleanup function. */
  subscribe(listener: () => void) {
    this.ensureStoreSubscription();
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    for (const l of Array.from(this.listeners)) l(this.getState());
  }
}

/** Shared singleton used by the provider, hook, and star components. */
export const starGame = new StarGame();
