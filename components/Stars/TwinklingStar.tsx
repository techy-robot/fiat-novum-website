"use client";

import React from "react";
import { motion, useAnimation } from "framer-motion";
import { IconStarFilled } from "@tabler/icons-react";
import { things } from "@/lib/things/gamecore";
import { DEFAULTS, distanceBetween, getLocalCursorPosition, type Position } from "@/lib/things/geometry";
import { CONSTELLATION_SEED_GROUP } from "@/lib/things/items/constellation";
import { ensureThingsRegistered } from "@/lib/things/registry";
import { hashString } from "@/lib/things/storage";
import { useGlobalCursor } from "@/hooks/useGlobalCursor";
import { useGameState } from "@/hooks/useGameState";
import styles from "./star-game.module.css";

/**
 * Internal spring tuning for the cursor-chasing motion.
 * Kept private so Plasmic only exposes layout and visual knobs.
 */
const STAR_DRIFT_SPEED = 0.085;

/**
 * Render one animated star in the play surface.
 * Seed stars participate in the activation phase, while regular stars become collectable once the game is live.
 */
export interface TwinklingStarProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "style"> {
  /** Horizontal position inside the field. */
  x: React.CSSProperties["left"];
  /** Vertical position inside the field. */
  y: React.CSSProperties["top"];
  /** Stable identifier used to persist collection state on the device. */
  collectionId?: string;
  /** Optional inline styles layered on top of the built-in positioning. */
  style?: React.CSSProperties;
  /** Visual size of the star glyph in pixels. */
  size?: number;
  /** Controls how the star reacts to interaction. */
  interactionMode?: "seed" | "gameState" | "callback" | "fixed";
  /** Override for the radius where the star starts moving. */
  activationRadius?: number;
  /** Optional hover target in viewport coordinates; callback stars zoom close to it and spring back when cleared. */
  hoverTarget?: Position | null;
  /** Cursor or click target, provided in viewport coordinates. */
  callbackTarget?: Position | null;
  /** Bump the callback trigger so the star can react to repeated clicks at the same point. */
  callbackSequence?: number;
  /** Notified after the callback-triggered zoom finishes. */
  onCallbackComplete?: () => void;
  /** Duration of the idle twinkle loop in seconds. */
  twinkleDuration?: number;
  /** Delay before the twinkle loop starts. */
  twinkleDelay?: number;
  /** Optional icon color override; defaults to inheriting the current text color. */
  color?: string;
  /** Internal flag used by StarLink to keep callback stars dormant until activated. */
  isActive?: boolean;
}

type TwinklingStarMotionState = {
  controls: ReturnType<typeof useAnimation>;
  starRef: React.MutableRefObject<HTMLSpanElement | null>;
  position: Position;
  basePositionRef: React.MutableRefObject<Position | null>;
};
type TwinklingStarCollectionState = {
  isCollected: boolean;
  isGone: boolean;
  isReady: boolean;
  setIsCollected: React.Dispatch<React.SetStateAction<boolean>>;
};

type TwinklingStarShellProps = TwinklingStarProps & {
  controls?: ReturnType<typeof useAnimation>;
  starRef?: React.MutableRefObject<HTMLSpanElement | null>;
  isCollected?: boolean;
  isGone?: boolean;
  isReady?: boolean;
  isCollectable?: boolean;
  isDormant?: boolean;
};

function joinClasses(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function getStarShellStyle(x: React.CSSProperties["left"], y: React.CSSProperties["top"], size: number, style?: React.CSSProperties) {
  return {
    width: size,
    height: size,
    left: x,
    top: y,
    ...style,
  } as React.CSSProperties;
}

function getStarGlyphStyle(size: number) {
  return {
    width: size,
    height: size,
    position: "absolute" as const,
    inset: 0,
  };
}

function useResolvedStarPosition(
  starRef: React.MutableRefObject<HTMLSpanElement | null>,
  basePositionRef: React.MutableRefObject<Position | null>
) {
  const [position, setPosition] = React.useState<Position>({ x: 0, y: 0 });

  useIsomorphicLayoutEffect(() => {
    const updatePosition = () => {
      const starElement = starRef.current;
      const offsetParent = starElement?.offsetParent instanceof HTMLElement ? starElement.offsetParent : starElement?.parentElement;

      if (!offsetParent || !starElement) {
        setPosition({ x: 0, y: 0 });
        return;
      }

      const parentRect = offsetParent.getBoundingClientRect();
      const starRect = starElement.getBoundingClientRect();
      const resolvedPosition = {
        x: starRect.left - parentRect.left + starRect.width / 2,
        y: starRect.top - parentRect.top + starRect.height / 2,
      };

      setPosition(resolvedPosition);

      if (!basePositionRef.current) {
        basePositionRef.current = resolvedPosition;
      }
    };

    updatePosition();

    const observedElement = starRef.current?.offsetParent instanceof HTMLElement ? starRef.current.offsetParent : starRef.current?.parentElement;
    if (!observedElement) return;

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updatePosition);
      return () => window.removeEventListener("resize", updatePosition);
    }

    const observer = new ResizeObserver(updatePosition);
    observer.observe(observedElement);

    return () => observer.disconnect();
  }, [basePositionRef, starRef]);

  return position;
}

function useTwinklingStarMotion(): TwinklingStarMotionState {
  const controls = useAnimation();
  const starRef = React.useRef<HTMLSpanElement | null>(null);
  const basePositionRef = React.useRef<Position | null>(null);
  const position = useResolvedStarPosition(starRef, basePositionRef);

  React.useEffect(() => {
    controls.set({ x: 0, y: 0, scale: 1, opacity: 1 });
  }, [controls]);

  return { controls, starRef, position, basePositionRef };
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

function useStableStarId(
  collectionId: string | undefined,
  x: React.CSSProperties["left"],
  y: React.CSSProperties["top"]
): string {
  const generatedCollectionId = React.useId();
  return React.useMemo(() => {
    if (collectionId) return collectionId;
    const cleanX = String(x ?? "").trim().replace(/\s+/g, "");
    const cleanY = String(y ?? "").trim().replace(/\s+/g, "");
    if (!cleanX && !cleanY) return generatedCollectionId;
    return `star-pos-${cleanX}-${cleanY}`;
  }, [collectionId, x, y, generatedCollectionId]);
}

function useTwinklingStarCollection(collectionId?: string): TwinklingStarCollectionState {
  const [isCollected, setIsCollected] = React.useState(false);
  const [isGone, setIsGone] = React.useState(false);
  const [isReady, setIsReady] = React.useState(() => !collectionId);

  useIsomorphicLayoutEffect(() => {
    if (!collectionId) return;

    ensureThingsRegistered();
    things.hydrate();
    const persisted = things.isCollected(collectionId);
    setIsCollected(persisted);
    setIsGone(persisted);
    setIsReady(true);
  }, [collectionId]);

  React.useEffect(() => {
    if (!isCollected) return;

    const timeout = window.setTimeout(() => setIsGone(true), 220);
    return () => window.clearTimeout(timeout);
  }, [isCollected]);

  return { isCollected, isGone, isReady, setIsCollected };
}

function TwinklingStarGlyph({
  size = DEFAULTS.size,
  twinkleDuration = DEFAULTS.twinkleDuration,
  twinkleDelay = DEFAULTS.twinkleDelay,
  shimmerDuration = 3,
  shimmerDelay = 0,
  color = "currentColor",
  isCollected,
  isCollectable = false,
  isDormant = false,
}: Pick<TwinklingStarShellProps, "size" | "twinkleDuration" | "twinkleDelay" | "color" | "isCollected" | "isCollectable" | "isDormant"> & {
  shimmerDuration?: number;
  shimmerDelay?: number;
}) {
  const icon = <IconStarFilled className={styles.twinklingStarIcon} size={size} color={color} aria-hidden="true" />;
  const shouldShimmer = isCollectable && !isCollected && !isDormant;

  return (
    <span
      className={joinClasses(
        styles.twinklingStarPulse,
        isDormant && !isCollected && styles.twinklingStarPulseDormant,
        isCollected && styles.twinklingStarPulseCollected
      )}
      style={isDormant && !isCollected ? undefined : { animationDuration: `${twinkleDuration}s`, animationDelay: `${twinkleDelay}s` }}
    >
      {shouldShimmer ? (
        <span
          className={styles.twinklingStarShimmer}
          style={{ animationDuration: `${shimmerDuration}s`, animationDelay: `${shimmerDelay}s` }}
        >
          {icon}
        </span>
      ) : (
        icon
      )}
    </span>
  );
}

/* eslint-disable @typescript-eslint/no-unused-vars */
function TwinklingStarShell({
  x,
  y,
  size = DEFAULTS.size,
  className,
  style,
  collectionId,
  isReady = true,
  twinkleDuration = DEFAULTS.twinkleDuration,
  twinkleDelay = DEFAULTS.twinkleDelay,
  color = "currentColor",
  controls,
  starRef,
  isCollected,
  isGone,
  isCollectable = false,
  isDormant = false,
  // Custom props destructured to prevent them from leaking into ...rest
  interactionMode,
  activationRadius,
  callbackTarget,
  callbackSequence,
  hoverTarget,
  onCallbackComplete,
  isActive,
  ...rest
}: TwinklingStarShellProps) {
/* eslint-enable @typescript-eslint/no-unused-vars */
  const starId = useStableStarId(collectionId, x, y);
  const motionSeed = React.useMemo(() => hashString(starId), [starId]);

  if (isGone) return null;

  // Desynchronize star animations deterministically using the star's unique ID:
  //
  // 1. Motion Seed:
  //    - Derived from `hashString(starId)`. Guarantees identical parameters across re-renders
  //      without client-only Math.random() (avoiding SSR hydration mismatches).
  //
  // 2. Duration Variance (Tempo):
  //    - Bit-shift `(motionSeed >>> 3)` extracts bits independent of the phase modulo below.
  //    - `% 41 - 20` creates a symmetric integer spread [-20, +20].
  //    - Dividing by 50 produces an offset range of [-0.40s, +0.40s] applied to the base duration (~2.7s),
  //      giving each star a natural breathing speed clamped safely at Math.max(1.8s).
  //
  // 3. Phase Stagger (Negative Delay):
  //    - Modulo with prime 97 yields a uniform fractional cycle position `phaseFraction` in [0, 1).
  //    - Multiplying by cycle duration and applying a negative delay (`-phaseFraction * resolvedDuration`)
  //      shifts the CSS animation start time into the past. Every star appears already mid-twinkle
  //      on first render with zero pop-in delay or synchronized pulsing.
  const durationVariance = (((motionSeed >>> 3) % 41) - 20) / 50;
  const resolvedDuration = Math.max(1.8, Number(((twinkleDuration ?? DEFAULTS.twinkleDuration) + durationVariance).toFixed(2)));
  const phaseFraction = (motionSeed % 97) / 97;
  const resolvedDelay = Number(((twinkleDelay ?? 0) - phaseFraction * resolvedDuration).toFixed(2));

  // Independent deterministic shimmer cadence (2s–3s) so collectable stars shimmer out of phase.
  const shimmerDuration = Number((2 + ((motionSeed >>> 7) % 15) / 10).toFixed(2));
  const shimmerPhase = ((motionSeed >>> 11) % 89) / 89;
  const shimmerDelay = Number((-shimmerPhase * shimmerDuration).toFixed(2));

  const inlineStyle = getStarShellStyle(x, y, size, style);
  const collectionVisibility = starId && !isReady ? "hidden" : "visible";
  const animationProps = controls ? { animate: controls } : {};

  return (
    <motion.span
      ref={starRef}
      className={joinClasses(styles.twinklingStar, className)}
      style={{ ...inlineStyle, visibility: collectionVisibility }}
      aria-hidden="true"
      initial={false}
      {...animationProps}
      {...(rest as React.ComponentPropsWithoutRef<typeof motion.span>)}
    >
      <span className={styles.twinklingStarGlyph} style={getStarGlyphStyle(size)}>
        <TwinklingStarGlyph
          size={size}
          twinkleDuration={resolvedDuration}
          twinkleDelay={resolvedDelay}
          shimmerDuration={shimmerDuration}
          shimmerDelay={shimmerDelay}
          color={color}
          isCollected={isCollected}
          isCollectable={isCollectable}
          isDormant={isDormant}
        />
      </span>
    </motion.span>
  );
}

function CallbackTwinklingStar({
  x,
  y,
  collectionId,
  hoverTarget,
  callbackTarget,
  callbackSequence,
  onCallbackComplete,
  isActive = true,
  ...rest
}: TwinklingStarProps) {
  const { controls, starRef, basePositionRef } = useTwinklingStarMotion();
  const starId = useStableStarId(collectionId, x, y);
  const { isCollected, isGone, isReady, setIsCollected } = useTwinklingStarCollection(starId);
  const hasHoveredRef = React.useRef(false);

  React.useEffect(() => {
    if (!isReady || isCollected || isGone || callbackTarget) return;

    if (!isActive || !hoverTarget) {
      if (hasHoveredRef.current) {
        hasHoveredRef.current = false;
        void controls.start(
          { x: 0, y: 0, scale: 1 },
          { type: "spring", stiffness: 220, damping: 18 }
        );
      }
      return;
    }

    hasHoveredRef.current = true;
    const target = getLocalCursorPosition(hoverTarget, starRef.current);
    const basePosition = basePositionRef.current ?? { x: 0, y: 0 };
    const dx = target.x - basePosition.x;
    const dy = target.y - basePosition.y;
    const dist = Math.hypot(dx, dy);

    // Stop just short of the cursor so stars cluster closely around it instead of stacking.
    const hoverGap = 14;
    const pullRatio = dist > hoverGap ? (dist - hoverGap) / dist : 0;

    void controls.start(
      { x: dx * pullRatio, y: dy * pullRatio, scale: 1.08 },
      { type: "spring", stiffness: 320, damping: 20, mass: 0.65 }
    );
  }, [basePositionRef, callbackTarget, controls, hoverTarget, isActive, isCollected, isGone, isReady, starRef]);

  React.useEffect(() => {
    if (!isReady || !callbackTarget || isCollected || isGone) return;

    const target = getLocalCursorPosition(callbackTarget, starRef.current);
    setIsCollected(true);

    if (starId) {
      things.markCollected(starId);
    }

    const basePosition = basePositionRef.current ?? { x: 0, y: 0 };

    void controls.start(
      { x: target.x - basePosition.x, y: target.y - basePosition.y, scale: 1.9, opacity: 0 },
      { duration: 0.18, ease: "easeOut" }
    ).then(() => {
      onCallbackComplete?.();
    });
  }, [basePositionRef, callbackSequence, callbackTarget, starId, controls, isCollected, isGone, isReady, onCallbackComplete, setIsCollected, starRef]);

  return (
    <TwinklingStarShell
      x={x}
      y={y}
      {...rest}
      collectionId={starId}
      isReady={isReady}
      controls={controls}
      starRef={starRef}
      isCollected={isCollected}
      isGone={isGone}
      isCollectable={isActive}
      isDormant={!isActive}
    />
  );
}

function ProximityTwinklingStar({
  x,
  y,
  collectionId,
  interactionMode = DEFAULTS.interactionMode,
  activationRadius = DEFAULTS.activationRadius,
  ...rest
}: TwinklingStarProps) {
  const global = useGameState();
  const { controls, starRef, position, basePositionRef } = useTwinklingStarMotion();
  const starId = useStableStarId(collectionId, x, y);
  const { isCollected, isGone, isReady, setIsCollected } = useTwinklingStarCollection(starId);
  const isDormant = interactionMode === "gameState" && !global.active;
  const canChase =
    isReady &&
    !isGone &&
    !isCollected &&
    (interactionMode === "seed" || (interactionMode === "gameState" && global.active));
  const viewportCursor = useGlobalCursor(canChase);
  const motionVariation = hashString(starId);
  const driftScale = 0.82 + ((motionVariation % 24) / 100);
  const radiusOffset = (motionVariation % 7) - 3;
  const positionRef = React.useRef<Position>(position);
  const isCommittedRef = React.useRef(false);
  const committedTargetRef = React.useRef<Position | null>(null);
  const lastHandledDownSeqRef = React.useRef(viewportCursor.downSequence ?? 0);

  React.useEffect(() => {
    isCommittedRef.current = false;
    committedTargetRef.current = null;
  }, [interactionMode, position]);

  React.useEffect(() => {
    if (!isReady || interactionMode !== "seed" || !starId) return;

    ensureThingsRegistered();
    things.registerGroupItem(CONSTELLATION_SEED_GROUP, starId);
    return () => {
      things.unregisterGroupItem(CONSTELLATION_SEED_GROUP, starId);
    };
  }, [starId, interactionMode, isReady]);

  React.useEffect(() => {
    positionRef.current = position;
  }, [position]);

  React.useEffect(() => {
    if (!isReady || isGone || isCollected) return;

    const canChase = interactionMode === "seed" || (interactionMode === "gameState" && global.active);
    if (!canChase) return;

    const cursor = getLocalCursorPosition(viewportCursor, starRef.current);
    const movementRadius = activationRadius + radiusOffset;
    const collectionRadius = movementRadius * 0.34;
    const basePosition = basePositionRef.current ?? positionRef.current;
    const currentPosition = positionRef.current;
    const cursorPosition = { x: cursor.x, y: cursor.y };
    const distanceToBase = distanceBetween(basePosition, cursorPosition);
    const distanceToCursor = distanceBetween(currentPosition, cursorPosition);
    const isTouch = viewportCursor.pointerType === "touch";
    const currentDownSeq = viewportCursor.downSequence ?? 0;
    const isNewPress = currentDownSeq !== lastHandledDownSeqRef.current && currentDownSeq > 0;

    const collectAt = (targetPoint?: Position) => {
      setIsCollected(true);
      isCommittedRef.current = false;
      committedTargetRef.current = null;
      if (starId) {
        if (interactionMode === "seed") {
          things.markCollected(starId, CONSTELLATION_SEED_GROUP);
        } else {
          things.markCollected(starId);
        }
      }

      if (targetPoint) {
        controls.start(
          { x: targetPoint.x - basePosition.x, y: targetPoint.y - basePosition.y, scale: 0, opacity: 0 },
          { duration: 0.22, ease: "easeOut" }
        );
      } else {
        controls.start({ scale: 0, opacity: 0 }, { duration: 0.22 });
      }
    };

    // Any direct click or tap (touch, mouse, or pen) within the star's radius collects it immediately.
    if (isNewPress) {
      lastHandledDownSeqRef.current = currentDownSeq;
      if (viewportCursor.inside && (distanceToBase <= movementRadius || distanceToCursor <= movementRadius)) {
        collectAt(cursorPosition);
        return;
      }
    }

    // Ignore synthesized/drag touch moves without a new tap inside the radius.
    if (isTouch) return;

    if (!isCommittedRef.current) {
      if (!viewportCursor.inside || distanceToBase > movementRadius) return;

      isCommittedRef.current = true;
    }

    committedTargetRef.current = cursorPosition;
    const target = committedTargetRef.current;
    const distanceToTarget = distanceBetween(currentPosition, target);

    if (distanceToTarget <= collectionRadius) {
      collectAt();
      return;
    }

    positionRef.current = target;

    const intensity = 1 - Math.min(distanceToTarget / movementRadius, 1);
    const easedIntensity = intensity * intensity;
    const committedBoost = isCommittedRef.current ? 1.35 : 1;

    controls.start(
      { x: target.x - basePosition.x, y: target.y - basePosition.y },
      {
        type: "spring",
        stiffness: (110 * driftScale * (1 + STAR_DRIFT_SPEED) + 140 * easedIntensity) * committedBoost,
        damping: (isCommittedRef.current ? 15 : 18) - Math.min(isCommittedRef.current ? 5 : 4, easedIntensity * (isCommittedRef.current ? 5 : 4)),
      }
    );
  }, [
    activationRadius,
    controls,
    driftScale,
    starId,
    global.active,
    interactionMode,
    isCollected,
    isGone,
    isReady,
    radiusOffset,
    setIsCollected,
    basePositionRef,
    starRef,
    viewportCursor,
    viewportCursor.downSequence,
    viewportCursor.inside,
    viewportCursor.pointerType,
    viewportCursor.x,
    viewportCursor.y,
  ]);

  return (
    <TwinklingStarShell
      x={x}
      y={y}
      {...rest}
      collectionId={starId}
      isReady={isReady}
      controls={controls}
      starRef={starRef}
      isCollected={isCollected}
      isGone={isGone}
      isCollectable={canChase}
      isDormant={isDormant}
    />
  );
}

export default function TwinklingStar(props: TwinklingStarProps) {
  const { resetRevision } = useGameState();
  const interactionMode = props.interactionMode ?? DEFAULTS.interactionMode;
  const resolvedProps: TwinklingStarProps = {
    ...props,
    interactionMode,
  };

  switch (interactionMode) {
    case "callback":
      return <CallbackTwinklingStar key={resetRevision} {...resolvedProps} />;
    case "seed":
      return <ProximityTwinklingStar key={resetRevision} {...resolvedProps} />;
    case "fixed":
      return <TwinklingStarShell key={resetRevision} {...resolvedProps} isCollected={false} isCollectable={false} isDormant={false} />;
    case "gameState":
    default:
      return <ProximityTwinklingStar key={resetRevision} {...resolvedProps} />;
  }
}
