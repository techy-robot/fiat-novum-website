"use client";

import React from "react";
import { usePathname } from "next/navigation";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { useGameState } from "@/hooks/useGameState";
import ResetStarGameButton from "./ResetStarGameButton";
import styles from "./FloatingWidget.module.css";

export interface FloatingWidgetProps {
  /** Diameter of the circular orb container in pixels. */
  size?: number;
  /** Label shown on the reset game button below the orb. */
  resetText?: string;
  /** Force the component to stay visible (useful for Plasmic Studio previews). */
  alwaysVisible?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Floating bottom-right orb displaying trapped star energy once stars
 * have been collected, paired with a reset button below it.
 *
 * Uses a lightweight physics loop via Framer Motion so the glowing core
 * darts inside the circular boundary, bounces off the wall, and briefly
 * nudges the container on each impact.
 */
export default function FloatingWidget({
  size = 64,
  resetText = "Reset",
  alwaysVisible = false,
  className,
  style,
}: FloatingWidgetProps) {
  const pathname = usePathname();
  const gameState = useGameState();
  const prefersReducedMotion = useReducedMotion();

  const isStudioOrCms =
    !alwaysVisible &&
    (pathname === "/plasmic-host" || pathname.startsWith("/keystatic"));

  const isVisible =
    alwaysVisible ||
    gameState.active ||
    gameState.collected >= 1;

  // Motion values updated directly inside useAnimationFrame (no React re-renders).
  const glowX = useMotionValue(0);
  const glowY = useMotionValue(0);
  const glowScale = useMotionValue(1);
  const glowOpacity = useMotionValue(0.88);
  const orbX = useMotionValue(0);
  const orbY = useMotionValue(0);
  const orbShadow = useMotionValue(
    "0 8px 26px rgba(0, 0, 0, 0.48), 0 0 20px color-mix(in srgb, var(--plasmic-token-brand-brand) 42%, transparent)"
  );

  // State machine kept in a ref across frames:
  // - "idle": hovers restlessly near the center between attempts.
  // - "lunge": darts straight toward a randomly chosen point on the rim.
  // - "recover": springs back toward center after hitting the wall.
  const physicsRef = React.useRef({
    phase: "idle" as "idle" | "lunge" | "recover",
    timer: 1.4,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    targetAngle: 0,
    nudgeX: 0,
    nudgeY: 0,
    impact: 0,
  });

  useAnimationFrame((time, deltaMs) => {
    if (!isVisible || isStudioOrCms || prefersReducedMotion) {
      return;
    }

    // Clamp delta to avoid huge jumps after tab switches.
    const dt = Math.min(deltaMs, 40) / 1000;
    const t = time / 1000;
    const p = physicsRef.current;

    const maxRadius = size * 0.28;
    const lungeSpeed = size * 2.4;

    p.timer -= dt;

    if (p.phase === "idle") {
      // Gentle restless drift near the center while waiting to try another wall.
      const restX = Math.sin(t * 2.1) * (size * 0.05) + Math.sin(t * 3.7) * (size * 0.025);
      const restY = Math.cos(t * 1.7) * (size * 0.05) + Math.cos(t * 3.1) * (size * 0.025);

      const springK = 10;
      const damping = 5.5;
      p.vx += ((restX - p.x) * springK - p.vx * damping) * dt;
      p.vy += ((restY - p.y) * springK - p.vy * damping) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.timer <= 0) {
        p.phase = "lunge";
        p.targetAngle = Math.random() * Math.PI * 2;
        p.vx = Math.cos(p.targetAngle) * lungeSpeed;
        p.vy = Math.sin(p.targetAngle) * lungeSpeed;
        p.timer = 0.6; // safety cap in case of frame drops
      }
    } else if (p.phase === "lunge") {
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const dist = Math.hypot(p.x, p.y);
      if (dist >= maxRadius || p.timer <= 0) {
        const nx = dist > 0 ? p.x / dist : Math.cos(p.targetAngle);
        const ny = dist > 0 ? p.y / dist : Math.sin(p.targetAngle);

        p.x = nx * maxRadius;
        p.y = ny * maxRadius;

        // Slam the container outward along the impact direction.
        p.nudgeX += nx * 3.5;
        p.nudgeY += ny * 3.5;
        p.impact = 1;

        // Rebound inward toward the center to recover.
        p.vx = -nx * (size * 0.45);
        p.vy = -ny * (size * 0.45);
        p.phase = "recover";
        p.timer = 0.45;
      }
    } else if (p.phase === "recover") {
      // Pull smoothly back toward the center after hitting the wall.
      const springK = 18;
      const damping = 6.2;
      p.vx += (-p.x * springK - p.vx * damping) * dt;
      p.vy += (-p.y * springK - p.vy * damping) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.timer <= 0) {
        p.phase = "idle";
        p.timer = 1.4 + Math.random() * 2.6;
      }
    }

    // Spring the container nudge and impact flare back to rest.
    const decay = Math.exp(-9 * dt);
    p.nudgeX *= decay;
    p.nudgeY *= decay;
    p.impact *= Math.exp(-4.5 * dt);

    // Subtle vertical float layered under the impact nudge.
    const floatY = Math.sin(t * 1.8) * 3.5;

    glowX.set(p.x);
    glowY.set(p.y);
    glowScale.set(0.95 + p.impact * 0.28 + Math.sin(t * 4.2) * 0.04);
    glowOpacity.set(0.76 + p.impact * 0.24);

    orbX.set(p.nudgeX);
    orbY.set(floatY + p.nudgeY);

    // Shift outer rim glow toward the energy's live offset.
    const sx = (p.x / maxRadius) * (3 + p.impact * 5);
    const sy = (p.y / maxRadius) * (3 + p.impact * 5);
    const blur = 20 + p.impact * 16;
    const glowAlpha = Math.round(42 + p.impact * 46);
    orbShadow.set(
      `0 8px 26px rgba(0, 0, 0, 0.48), ${sx.toFixed(1)}px ${sy.toFixed(1)}px ${blur.toFixed(0)}px color-mix(in srgb, var(--plasmic-token-brand-brand) ${glowAlpha}%, transparent)`
    );
  });

  if (isStudioOrCms) {
    return null;
  }

  const rootStyle = {
    ...style,
    "--orb-size": `${size}px`,
  } as React.CSSProperties;

  return (
    <motion.aside
      aria-label="Star collection status"
      aria-hidden={!isVisible}
      initial={false}
      animate={
        isVisible
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 16, scale: 0.88 }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 260, damping: 24 }
      }
      className={[
        styles.container,
        isVisible ? styles.containerVisible : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={rootStyle}
    >
      <motion.div
        className={styles.orbWrapper}
        style={prefersReducedMotion ? undefined : { x: orbX, y: orbY }}
      >
        <motion.div
          className={styles.orbCircle}
          style={prefersReducedMotion ? undefined : { boxShadow: orbShadow }}
          role="img"
          aria-label="Glowing collected star orb"
        >
          <motion.span
            className={styles.orbGlow}
            aria-hidden="true"
            style={
              prefersReducedMotion
                ? undefined
                : {
                    x: glowX,
                    y: glowY,
                    scale: glowScale,
                    opacity: glowOpacity,
                  }
            }
          />
        </motion.div>
      </motion.div>

      <div className={styles.resetButtonWrap}>
        <ResetStarGameButton
          text={resetText}
          size="small"
          disabled={!isVisible}
        />
      </div>
    </motion.aside>
  );
}
