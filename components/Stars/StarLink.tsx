"use client";

import Link from "next/link";
import React from "react";
import { useRouter } from "next/navigation";
import TwinklingStar from "./TwinklingStar";
import { useGameState } from "@/hooks/useGameState";
import styles from "./star-game.module.css";
import { things } from "@/lib/things/gamecore";

export interface StarLinkProps extends Omit<React.ComponentPropsWithoutRef<typeof Link>, "children" | "href"> {
  href?: string;
  ariaLabel?: string;
  ariaDescribedby?: string;
  ariaHidden?: boolean;
  ariaLabelledby?: string;
  children: React.ReactNode;
}

const STAR_POSITIONS = [
  { className: styles.starLinkStarTopLeft, delay: 0.02, size: 11, x: -14, y: -12 },
  { className: styles.starLinkStarTopRight, delay: 0.07, size: 10, x: 66, y: -18 },
  { className: styles.starLinkStarBottom, delay: 0.12, size: 12, x: 28, y: 22 },
] as const;

function getStarLinkCollectionId(href: string, index: number) {
  return `star-link:${href}:${index}`;
}

function getStarLinkCollectedCount(href: string) {
  return STAR_POSITIONS.reduce((count, _, index) => {
    return count + (things.isCollected(getStarLinkCollectionId(href, index)) ? 1 : 0);
  }, 0);
}

export default function StarLink({
  href,
  ariaLabel,
  ariaDescribedby,
  ariaHidden,
  ariaLabelledby,
  children,
  className,
  onClick,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  target,
  ...rest
}: StarLinkProps) {
  const router = useRouter();
  const global = useGameState();
  const [isCollecting, setIsCollecting] = React.useState(false);
  const [hoverTarget, setHoverTarget] = React.useState<{ x: number; y: number } | null>(null);
  const [callbackTarget, setCallbackTarget] = React.useState<{ x: number; y: number } | null>(null);
  const [callbackSequence, setCallbackSequence] = React.useState(0);
  const [completedCount, setCompletedCount] = React.useState(0);
  const destination = href ?? "/";

  const updateHoverTarget = React.useCallback(
    (event: React.PointerEvent<HTMLAnchorElement>) => {
      if (event.pointerType === "touch" || !global.active || isCollecting) return;
      setHoverTarget({ x: event.clientX, y: event.clientY });
    },
    [global.active, isCollecting]
  );

  const handlePointerEnter = React.useCallback(
    (event: React.PointerEvent<HTMLAnchorElement>) => {
      onPointerEnter?.(event);
      updateHoverTarget(event);
    },
    [onPointerEnter, updateHoverTarget]
  );

  const handlePointerMove = React.useCallback(
    (event: React.PointerEvent<HTMLAnchorElement>) => {
      onPointerMove?.(event);
      updateHoverTarget(event);
    },
    [onPointerMove, updateHoverTarget]
  );

  const handlePointerLeave = React.useCallback(
    (event: React.PointerEvent<HTMLAnchorElement>) => {
      onPointerLeave?.(event);
      setHoverTarget(null);
    },
    [onPointerLeave]
  );

  React.useEffect(() => {
    if (!isCollecting) return;
    if (completedCount < STAR_POSITIONS.length) return;

    router.push(destination);
  }, [completedCount, destination, isCollecting, router]);

  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      onClick?.(event);

      if (event.defaultPrevented) return;
      if (event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey || target === "_blank") {
        return;
      }

      if (isCollecting) {
        event.preventDefault();
        return;
      }

      if (!global.active) {
        return;
      }

      const linkRect = event.currentTarget.getBoundingClientRect();
      const hasPointerCoordinates = event.clientX !== 0 || event.clientY !== 0;
      const clickX = hasPointerCoordinates ? event.clientX - linkRect.left : linkRect.width / 2;
      const clickY = hasPointerCoordinates ? event.clientY - linkRect.top : linkRect.height / 2;

      event.preventDefault();

      const initialCompletedCount = getStarLinkCollectedCount(destination);
      setIsCollecting(true);
      setCompletedCount(initialCompletedCount);
      setCallbackTarget({ x: event.clientX || linkRect.left + clickX, y: event.clientY || linkRect.top + clickY });
      setCallbackSequence((value) => value + 1);
    },
    [destination, global.active, isCollecting, onClick, target]
  );

  return (
    <Link
      href={destination}
      onClick={handleClick}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedby}
      aria-hidden={ariaHidden}
      aria-labelledby={ariaLabelledby}
      className={[
        "plasmic_default_styles",
        "plasmic_tokens",
        styles.starLink,
        isCollecting ? styles.starLinkCollecting : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      target={target}
      {...rest}
    >
      <span
        className={[
          styles.starLinkStars,
          global.active ? styles.starLinkStarsActive : styles.starLinkStarsDormant,
        ].join(" ")}
        aria-hidden="true"
      >
        {STAR_POSITIONS.map((star, index) => (
          <TwinklingStar
            key={star.className}
            className={[styles.starLinkStar, star.className].join(" ")}
            x={star.x}
            y={star.y}
            size={star.size}
            twinkleDuration={2.1}
            twinkleDelay={star.delay}
            interactionMode="callback"
            isActive={global.active}
            collectionId={getStarLinkCollectionId(destination, index)}
            hoverTarget={hoverTarget}
            callbackTarget={callbackTarget}
            callbackSequence={callbackSequence}
            onCallbackComplete={() => setCompletedCount((value) => value + 1)}
          />
        ))}
      </span>
      <span className={styles.starLinkLabel}>{children}</span>
    </Link>
  );
}