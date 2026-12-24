/**
 * Shared 2D pointer and layout geometry helpers for interactive UI components.
 * Kept neutral and independent of any specific easter egg.
 */

/**
 * Cursor position tracked relative to a surface or viewport.
 * `inside` becomes false when the pointer leaves the tracked region.
 */
export type CursorState = {
  x: number;
  y: number;
  inside: boolean;
  /** Pointer source from the most recent event (e.g. "mouse", "touch", "pen"). */
  pointerType?: string;
  /** Monotonically increasing counter bumped on pointerdown so repeated taps trigger updates. */
  downSequence?: number;
};

/** 2D point used for cursor and element positions. */
export type Position = {
  x: number;
  y: number;
};

/**
 * Default interaction tuning shared by star components.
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
export function distanceBetween(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Convert viewport coordinates into an element's local offset-parent coordinates. */
export function getLocalCursorPosition(cursor: Position, element: HTMLElement | null): Position {
  const offsetParent =
    element?.offsetParent instanceof HTMLElement ? element.offsetParent : element?.parentElement;

  if (!offsetParent) {
    return cursor;
  }

  const rect = offsetParent.getBoundingClientRect();
  return {
    x: cursor.x - rect.left,
    y: cursor.y - rect.top,
  };
}

