"use client";

import { useSyncExternalStore } from "react";
import type { CursorState } from "@/lib/things/geometry";

let cursorState: CursorState = { x: 0, y: 0, inside: false, pointerType: undefined, downSequence: 0 };
let downSequence = 0;
const listeners = new Set<() => void>();
let listenersAttached = false;

function emit() {
  for (const listener of Array.from(listeners)) {
    listener();
  }
}

function updateCursor(nextCursor: CursorState) {
  if (
    cursorState.x === nextCursor.x &&
    cursorState.y === nextCursor.y &&
    cursorState.inside === nextCursor.inside &&
    cursorState.pointerType === nextCursor.pointerType &&
    cursorState.downSequence === nextCursor.downSequence
  ) {
    return;
  }

  cursorState = nextCursor;
  emit();
}

function clearCursor() {
  updateCursor({ ...cursorState, inside: false });
}

function ensureListeners() {
  if (listenersAttached || typeof window === "undefined") {
    return;
  }

  const handlePointerMove = (event: PointerEvent) => {
    updateCursor({
      x: event.clientX,
      y: event.clientY,
      inside: true,
      pointerType: event.pointerType,
      downSequence,
    });
  };

  const handlePointerDown = (event: PointerEvent) => {
    downSequence += 1;
    updateCursor({
      x: event.clientX,
      y: event.clientY,
      inside: true,
      pointerType: event.pointerType,
      downSequence,
    });
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState !== "visible") {
      clearCursor();
    }
  };

  const handlePointerOut = (event: MouseEvent) => {
    if (!event.relatedTarget) {
      clearCursor();
    }
  };

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("pointerdown", handlePointerDown, { passive: true });
  window.addEventListener("blur", clearCursor);
  window.addEventListener("mouseout", handlePointerOut);
  document.addEventListener("visibilitychange", handleVisibilityChange);

  listenersAttached = true;
}

function subscribe(listener: () => void) {
  ensureListeners();
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return cursorState;
}

const SERVER_SNAPSHOT: CursorState = { x: 0, y: 0, inside: false, pointerType: undefined, downSequence: 0 };
function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

function noopSubscribe() {
  return () => {};
}

/**
 * Track the pointer across the viewport using useSyncExternalStore.
 * Pass `enabled = false` to avoid attaching listeners or re-rendering while dormant.
 */
export function useGlobalCursor(enabled = true) {
  return useSyncExternalStore(
    enabled ? subscribe : noopSubscribe,
    enabled ? getSnapshot : getServerSnapshot,
    getServerSnapshot
  );
}
