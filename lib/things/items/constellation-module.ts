"use client";

import type { ThingContext } from "../types";

/**
 * Lazily loaded module activated only after the constellation milestone unlocks.
 * Keep post-unlock effects, audio, or reveal logic here so dormant visitors never download them.
 */
export function activate(_ctx: ThingContext): () => void {
  void _ctx;

  // Cleanup hook returned for lock()/reset().
  return () => {
    // No side effects attached yet.
  };
}
