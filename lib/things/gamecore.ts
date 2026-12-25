"use client";

import { hashId, readPersistedState, writePersistedState } from "./storage";
import type { GroupCounts, ThingContext, ThingDefinition, ThingEvent, ThingsSnapshot } from "./types";

/**
 * Tracks live items inside a named group (e.g. "seed" stars on the current page).
 * Plaintext IDs stay in memory only—nothing in `GroupTracker` is ever persisted.
 */
type GroupTracker = {
  /** All currently mounted item IDs (plus any already-collected IDs so totals don't shrink). */
  registered: Set<string>;
  /** Subset of item IDs that have been collected. */
  collected: Set<string>;
};

/** Handle for an activated, lazily loaded module so it can clean up on lock/reset. */
type LoadedEntry = {
  cleanup?: () => void;
};

/**
 * Lightweight, event-driven store for hidden milestones ("things") and collectibles.
 *
 * Design overview:
 * - **Privacy / low footprint**: `unlocked` and `collected` store only compact base-36
 *   hashes (`hashId`) from `storage.ts`, so plaintext IDs never hit `localStorage`.
 * - **Lazy loading**: Definitions registered via `register()` stay dormant until
 *   `matches(event, ctx)` returns true (or the hashed ID is already unlocked on hydrate).
 *   Only then is `def.load()` called to download and activate the module.
 * - **React compatibility**: `subscribe()` + `getSnapshot()` follow the
 *   `useSyncExternalStore` contract—`snapshot` keeps a stable object reference until
 *   `notify()` builds a new one.
 */
class ThingsStore {
  /** Persisted set of hashed milestone/thing IDs that have been unlocked. */
  private unlocked = new Set<string>();
  /** Persisted set of hashed collectible item IDs that have been collected. */
  private collected = new Set<string>();
  /** In-memory trackers for mounted item groups, keyed by group name (e.g. "seed"). */
  private groups = new Map<string, GroupTracker>();
  /** Registered lazy-loadable definitions, keyed by plaintext ID. */
  private definitions = new Map<string, ThingDefinition>();
  /** Active modules whose `load()` resolved and ran `activate()`, keyed by hashed ID. */
  private loaded = new Map<string, LoadedEntry>();
  /** Hashed IDs with an in-flight `load()` promise, used to prevent duplicate imports. */
  private loading = new Set<string>();
  /** Store-change subscribers (typically React hooks using `useSyncExternalStore`). */
  private listeners = new Set<() => void>();
  /** Low-level runtime event subscribers registered via `onEvent()`. */
  private eventListeners = new Set<(event: ThingEvent) => void>();
  /** Guards `hydrate()` so `localStorage` is read once per page load. */
  private hydrated = false;
  /** Monotonic counter bumped on every `notify()` call. */
  private revision = 0;
  /** Bumped on `reset()` so React components can key/remount cleanly. */
  private resetRevision = 0;
  /** Cached immutable snapshot returned by `getSnapshot()`. */
  private snapshot: ThingsSnapshot = {
    unlockedCount: 0,
    collectedCount: 0,
    revision: 0,
    resetRevision: 0,
  };

  /**
   * Restricted capability object passed to `matches()` and `activate()`.
   * Keeps individual thing modules decoupled from the `ThingsStore` class itself.
   */
  readonly context: ThingContext = {
    isUnlocked: (id) => this.isUnlocked(id),
    unlock: (id) => this.unlock(id),
    lock: (id) => this.lock(id),
    isCollected: (id) => this.isCollected(id),
    areAllCollected: (ids) => this.areAllCollected(ids),
    collect: (id, group) => this.markCollected(id, group),
    getGroupCounts: (group) => this.getGroupCounts(group),
  };

  /**
   * Load persisted hashed state from `localStorage` (client-only, once).
   *
   * Because components may mount and call `registerGroupItem()` or `register()`
   * before hydration runs, this method also:
   * 1. Re-syncs any already-registered group items against persisted `collected` hashes.
   * 2. Lazily loads any definitions that were unlocked in a previous session.
   */
  hydrate(): void {
    if (this.hydrated) return;

    this.hydrated = true;

    const persisted = readPersistedState();
    if (!persisted) return;

    this.unlocked = new Set(persisted.u);
    this.collected = new Set(persisted.c);

    // Re-sync any items that registered before hydration ran.
    for (const tracker of this.groups.values()) {
      for (const id of tracker.registered) {
        if (this.isCollected(id)) {
          tracker.collected.add(id);
        }
      }
    }

    this.notify();

    // Lazily load definitions that were already unlocked on this device.
    for (const def of this.definitions.values()) {
      if (this.isUnlocked(def.id)) {
        this.loadDefinition(def);
      }
    }
  }

  /** Write the current hashed `unlocked` and `collected` sets to `localStorage`. */
  private persist(): void {
    writePersistedState({
      v: 1,
      u: Array.from(this.unlocked),
      c: Array.from(this.collected),
    });
  }

  /**
   * Publish a new immutable snapshot and alert all store subscribers.
   * Creating a fresh object only here guarantees `getSnapshot()` stays referentially
   * stable between changes (required by `useSyncExternalStore`).
   */
  private notify(): void {
    this.revision += 1;
    this.snapshot = {
      unlockedCount: this.unlocked.size,
      collectedCount: this.collected.size,
      revision: this.revision,
      resetRevision: this.resetRevision,
    };

    // Snapshot the listener set so subscribe/unsubscribe during iteration is safe.
    for (const listener of Array.from(this.listeners)) {
      listener();
    }
  }

  /** Fetch an existing group tracker by name, creating it on first use. */
  private getOrCreateGroup(group: string): GroupTracker {
    let tracker = this.groups.get(group);
    if (!tracker) {
      tracker = { registered: new Set<string>(), collected: new Set<string>() };
      this.groups.set(group, tracker);
    }
    return tracker;
  }

  /**
   * Dynamically import and activate a definition's module at most once.
   *
   * Guards against:
   * - Duplicate imports while a chunk is already loaded or in flight.
   * - Race conditions where `reset()` or `lock()` fires before the import resolves.
   * - Network/chunk errors (clears `loading` so a future unlock/hydrate can retry).
   */
  private loadDefinition(def: ThingDefinition): void {
    const token = hashId(def.id);
    if (this.loaded.has(token) || this.loading.has(token)) return;

    this.loading.add(token);

    void def
      .load()
      .then((mod) => {
        this.loading.delete(token);

        // Bail out if reset() or lock() ran while the chunk was downloading.
        if (!this.unlocked.has(token)) return;

        const cleanup = mod.activate?.(this.context);
        this.loaded.set(token, { cleanup: typeof cleanup === "function" ? cleanup : undefined });
      })
      .catch(() => {
        this.loading.delete(token);
      });
  }

  /** Remove a loaded module entry and invoke its optional cleanup callback. */
  private cleanupDefinition(token: string): void {
    const entry = this.loaded.get(token);
    if (!entry) return;

    this.loaded.delete(token);
    entry.cleanup?.();
  }

  /**
   * Run each locked definition's `matches()` predicate against an incoming event.
   * Unlocked definitions are skipped because they are already active.
   */
  private evaluateDefinitions(event: ThingEvent): void {
    for (const def of this.definitions.values()) {
      if (this.isUnlocked(def.id)) continue;

      if (def.matches(event, this.context)) {
        this.unlock(def.id);
      }
    }
  }

  /**
   * Register a lazy-loaded definition. Safe to call multiple times with the same ID.
   * If the store has already hydrated and this ID is unlocked, loading begins immediately.
   */
  register(def: ThingDefinition): void {
    if (this.definitions.has(def.id)) return;

    this.definitions.set(def.id, def);

    if (this.hydrated && this.isUnlocked(def.id)) {
      this.loadDefinition(def);
    }
  }

  /** Register multiple definitions at once. */
  registerAll(defs: ThingDefinition[]): void {
    for (const def of defs) {
      this.register(def);
    }
  }

  /**
   * Emit a generic runtime event to raw subscribers and locked definitions.
   * `"reset"` skips predicate evaluation so a reset can't immediately re-trigger unlocks.
   */
  emitEvent(event: ThingEvent): void {
    for (const listener of Array.from(this.eventListeners)) {
      listener(event);
    }

    if (event.type !== "reset") {
      this.evaluateDefinitions(event);
    }
  }

  /** Subscribe to raw runtime events. Returns an unsubscribe function. */
  onEvent(listener: (event: ThingEvent) => void): () => void {
    this.eventListeners.add(listener);
    return () => {
      this.eventListeners.delete(listener);
    };
  }

  /**
   * Track a mounted item inside a named group (e.g. "seed").
   * Immediately marks it collected if its hash is already in persisted storage.
   */
  registerGroupItem(group: string, id: string): void {
    const tracker = this.getOrCreateGroup(group);
    tracker.registered.add(id);

    if (this.isCollected(id)) {
      tracker.collected.add(id);
    }

    this.notify();
    this.emitEvent({ type: "item:registered", id, group });
  }

  /**
   * Remove a mounted item from a group unless it has already been collected.
   * Keeping collected items registered preserves accurate progress totals across unmounts.
   */
  unregisterGroupItem(group: string, id: string): void {
    const tracker = this.groups.get(group);
    if (!tracker) return;

    if (!tracker.collected.has(id)) {
      tracker.registered.delete(id);
      this.notify();
    }

    this.emitEvent({ type: "item:unregistered", id, group });
  }

  /** Read mounted/collected counts for a named group. */
  getGroupCounts(group: string): GroupCounts {
    const tracker = this.groups.get(group);
    if (!tracker) {
      return { total: 0, collected: 0 };
    }

    return {
      total: tracker.registered.size,
      collected: tracker.collected.size,
    };
  }

  /**
   * Mark an item as collected, persist its hash, and optionally update a group tracker.
   * Only notifies subscribers and emits `"item:collected"` when state actually changes.
   */
  markCollected(id: string, group?: string): void {
    const token = hashId(id);
    let changed = false;

    if (!this.collected.has(token)) {
      this.collected.add(token);
      this.persist();
      changed = true;
    }

    if (group) {
      const tracker = this.getOrCreateGroup(group);
      if (!tracker.collected.has(id)) {
        tracker.collected.add(id);
        changed = true;
      }
    }

    if (changed) {
      this.notify();
      this.emitEvent({ type: "item:collected", id, group });
    }
  }

  /** Check whether an item has been collected on this device. */
  isCollected(id: string): boolean {
    return this.collected.has(hashId(id));
  }

  /**
   * Check whether every ID in an explicit manifest has been collected on this device.
   * Reads directly from persisted hashes so multi-page puzzles work regardless of what is mounted.
   */
  areAllCollected(ids: readonly string[]): boolean {
    return ids.length > 0 && ids.every((id) => this.isCollected(id));
  }

  /**
   * Unlock a milestone/thing, persist its hash, and lazily load its module if registered.
   * Notifies subscribers before emitting `"milestone:unlocked"` so listeners see updated state.
   */
  unlock(id: string): void {
    const token = hashId(id);
    if (this.unlocked.has(token)) return;

    this.unlocked.add(token);
    this.persist();
    this.notify();

    const def = this.definitions.get(id);
    if (def) {
      this.loadDefinition(def);
    }

    this.emitEvent({ type: "milestone:unlocked", id });
  }

  /** Lock a milestone/thing, run its cleanup if loaded, and persist the change. */
  lock(id: string): void {
    const token = hashId(id);
    if (!this.unlocked.has(token)) return;

    this.unlocked.delete(token);
    this.cleanupDefinition(token);
    this.persist();
    this.notify();
    this.emitEvent({ type: "milestone:locked", id });
  }

  /** Check whether a milestone/thing is unlocked on this device. */
  isUnlocked(id: string): boolean {
    return this.unlocked.has(hashId(id));
  }

  /**
   * Reset all milestones, collected items, groups, and loaded modules.
   * Keeps `hydrated = true` so subsequent calls don't re-read stale storage,
   * and increments `resetRevision` so mounted UI can reinitialize cleanly.
   */
  reset(): void {
    for (const token of Array.from(this.loaded.keys())) {
      this.cleanupDefinition(token);
    }

    this.unlocked.clear();
    this.collected.clear();
    this.groups.clear();
    this.loading.clear();
    this.hydrated = true;
    this.resetRevision += 1;
    this.persist();
    this.notify();
    this.emitEvent({ type: "reset" });
  }

  /** Read the current cached snapshot without subscribing. */
  getSnapshot(): ThingsSnapshot {
    return this.snapshot;
  }

  /** Subscribe to store updates (compatible with `useSyncExternalStore`). */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

/** Shared singleton backing the registry and compatibility facades. */
export const things = new ThingsStore();

