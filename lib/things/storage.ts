/**
 * Persistence helpers for hidden client-side state.
 * Uses a neutral storage key, short field names, and hashed identifiers
 * so nothing descriptive is exposed in DevTools application storage.
 */

export const STORAGE_KEY = "fn_ui_prefs";

export type PersistedThingsState = {
  /** Schema version. */
  v: 1;
  /** Hashed unlocked milestone IDs. */
  u: string[];
  /** Hashed collected item IDs. */
  c: string[];
};

/**
 * Turn a string into a deterministic unsigned 32-bit hash.
 * Used both for stable motion/layout variation and compact storage tokens.
 *
 * Algorithm Breakdown:
 * 1. Polynomial Rolling Hash (DJB2 / Java `String.hashCode` 31x multiplier):
 *    - Iterates character-by-character: `hash = (hash * 31 + charCode) >>> 0`.
 *    - Produces a fast, deterministic base integer from arbitrary string keys (coordinates,
 *      collection IDs, etc.).
 *
 * 2. Avalanche Mixing Step (MurmurHash3 / SplitMix32 `fmix32` bit mixer):
 *    - Problem: Sequential IDs like "star-0", "star-1", or nearby grid coordinates
 *      differ by only 1-2 bits in their ASCII values. Plain polynomial hashes on such inputs
 *      produce clustered or monotonically incrementing values, which causes visible grouping
 *      or synchronous animations when taking small modulo operations (e.g., `hash % 97`).
 *    - Solution: Two rounds of XOR-shift folding (`^ (hash >>> 16)`, `^ (hash >>> 13)`) combined
 *      with 32-bit integer multiplications (`Math.imul`) using large odd prime constants
 *      (0x85ebca6b, 0xc2b2ae35). This diffuses single-bit input differences across the entire
 *      32-bit integer space (avalanche effect).
 *    - The final unsigned zero-fill right shift (`>>> 0`) guarantees a positive 32-bit uint [0, 2^32 - 1].
 */
export function hashString(value: string): number {
  let hash = 0;

  // Step 1: Accumulate characters into a 32-bit integer with 31x prime multiplier
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }

  // Step 2: MurmurHash3 fmix32 finalizer to avalanche bits and eliminate clustering for sequential IDs
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return (hash ^ (hash >>> 16)) >>> 0;
}

/** Convert an arbitrary string ID into a compact base-36 token for storage. */
export function hashId(id: string): string {
  return hashString(id).toString(36);
}

/** Hashed token used to represent the unlocked constellation state. */
export const CONSTELLATION_UNLOCK_KEY = "constellation:active";
export const CONSTELLATION_UNLOCK_TOKEN = hashId(CONSTELLATION_UNLOCK_KEY);

function canUseLocalStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function uniqueStrings(values: unknown): string[] {
  if (!Array.isArray(values)) return [];

  return Array.from(new Set(values.filter((value): value is string => typeof value === "string")));
}

/** Read persisted state from localStorage. */
export function readPersistedState(): PersistedThingsState | null {
  if (!canUseLocalStorage()) return null;

  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY);
    if (!rawValue) return null;

    const parsed = JSON.parse(rawValue) as Partial<PersistedThingsState>;
    if (parsed.v !== 1) {
      return null;
    }

    return {
      v: 1,
      u: uniqueStrings(parsed.u),
      c: uniqueStrings(parsed.c),
    };
  } catch {
    return null;
  }
}

/** Persist compact, hashed state to localStorage. */
export function writePersistedState(state: PersistedThingsState): void {
  if (!canUseLocalStorage()) return;

  try {
    const normalized: PersistedThingsState = {
      v: 1,
      u: uniqueStrings(state.u),
      c: uniqueStrings(state.c),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage failures so the UI keeps working in restricted contexts.
  }
}

/** Remove persisted state from localStorage. */
export function clearPersistedState(): void {
  if (!canUseLocalStorage()) return;

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures so the UI keeps working in restricted contexts.
  }
}

