/**
 * Core types for the event-driven `things` registry.
 * Kept generic so new easter eggs can be added without modifying shared UI components.
 */

export type ThingEvent =
  | { type: "item:collected"; id: string; group?: string }
  | { type: "item:registered"; id: string; group?: string }
  | { type: "item:unregistered"; id: string; group?: string }
  | { type: "link:activated"; id: string }
  | { type: "sequence:input"; value: string }
  | { type: "route:visited"; path: string }
  | { type: "milestone:unlocked"; id: string }
  | { type: "milestone:locked"; id: string }
  | { type: "reset" };

export type GroupCounts = {
  total: number;
  collected: number;
};

export type ThingContext = {
  isUnlocked(id: string): boolean;
  unlock(id: string): void;
  lock(id: string): void;
  isCollected(id: string): boolean;
  /** Return true when every ID in a manifest has been collected (works across pages). */
  areAllCollected(ids: readonly string[]): boolean;
  collect(id: string, group?: string): void;
  getGroupCounts(group: string): GroupCounts;
};

export type ThingModule = {
  /** Called once when the module finishes loading after unlock. May return a cleanup function. */
  activate?: (ctx: ThingContext) => void | (() => void);
};

export type ThingDefinition = {
  /** Identifier for the milestone/thing; hashed before hitting storage. */
  id: string;
  /** Predicate checked against incoming events while this thing is locked. */
  matches: (event: ThingEvent, ctx: ThingContext) => boolean;
  /** Dynamically import the implementation only after it unlocks. */
  load: () => Promise<ThingModule>;
};

export type ThingsSnapshot = {
  unlockedCount: number;
  collectedCount: number;
  revision: number;
  resetRevision: number;
};

