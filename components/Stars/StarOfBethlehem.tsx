"use client";

import React from "react";
import { IconX } from "@tabler/icons-react";
import PlasmicUiPopover from "@/components/plasmic/fiat_novum/PlasmicUiPopover";
import UiButton from "@/components/UI/UiButton";
import styles from "./StarOfBethlehem.module.css";

export interface StarOfBethlehemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "style"> {
  /** Horizontal position inside the star field. */
  x?: React.CSSProperties["left"];
  /** Vertical position inside the star field. */
  y?: React.CSSProperties["top"];
  /** Visual size of the star glyph in pixels. */
  size?: number;
  /** Star color override; defaults to a warm golden glow. */
  color?: string;
  /** Duration of the idle twinkle loop in seconds. */
  twinkleDuration?: number;
  /** Delay before the twinkle loop starts in seconds. */
  twinkleDelay?: number;
  /** Force the star to render outside Dec 24–25 (useful for previews). */
  alwaysVisible?: boolean;
  /** Optional inline styles layered on top of the built-in positioning. */
  style?: React.CSSProperties;
}

const LUKE_2_VERSES = [
  {
    number: 9,
    text: "And an angel of the Lord appeared to them, and the glory of the Lord shone around them, and they were filled with great fear.",
  },
  {
    number: 10,
    text: "And the angel said to them, \u201cFear not, for behold, I bring you good news of great joy that will be for all the people.",
  },
  {
    number: 11,
    text: "For unto you is born this day in the city of David a Savior, who is Christ the Lord.",
  },
  {
    number: 12,
    text: "And this will be a sign for you: you will find a baby wrapped in swaddling cloths and lying in a manger.\u201d",
  },
] as const;

function isChristmasEveOrDay(date: Date): boolean {
  const month = date.getMonth(); // 0-indexed; 11 === December
  const day = date.getDate();
  return month === 11 && (day === 24 || day === 25);
}

function BethlehemStarGlyph({ size, color }: { size: number; color: string }) {
  return (
    <svg
      className={styles.starSvg}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      {/* Subtle diagonal secondary rays */}
      <path
        d="M32 32 L18 18 L32 28 L46 18 L32 32 L46 46 L32 36 L18 46 Z"
        fill={color}
        fillOpacity="0.45"
      />
      {/* Classic 4-point Star of Bethlehem with elongated southern ray */}
      <path
        d="M32 4 L36 27 L58 30 L36 33 L32 62 L28 33 L6 30 L28 27 Z"
        fill={color}
      />
      {/* Bright inner core */}
      <circle cx="32" cy="30" r="4.5" fill="#ffffff" fillOpacity="0.92" />
    </svg>
  );
}

/**
 * Seasonal Star of Bethlehem that appears in the star field only on December 24 and 25.
 * Clicking it opens the themed Plasmic UI popover dialog displaying Luke 2:9–12.
 */
export default function StarOfBethlehem({
  x = "78%",
  y = "18%",
  size = 38,
  color = "#fff4c2",
  twinkleDuration = 3.2,
  twinkleDelay = 0,
  alwaysVisible = false,
  className,
  style,
  ...rest
}: StarOfBethlehemProps) {
  const [isVisible, setIsVisible] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  const titleId = React.useId();

  React.useEffect(() => {
    setIsVisible(alwaysVisible || isChristmasEveOrDay(new Date()));
  }, [alwaysVisible]);

  if (!isVisible) {
    return null;
  }

  const anchorStyle = {
    left: x,
    top: y,
    "--bethlehem-color": color,
    ...style,
  } as React.CSSProperties;

  const animationStyle = {
    animationDuration: `${twinkleDuration}s`,
    animationDelay: `${twinkleDelay}s`,
  };

  return (
    <div
      className={[styles.anchor, className ?? ""].filter(Boolean).join(" ")}
      style={anchorStyle}
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
      {...rest}
    >
      <PlasmicUiPopover
        className={styles.popoverTrigger}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement="bottom"
        offset={12}
        shouldFlip={true}
        showArrow={true}
        overrides={{
          ariaPopover: {
            matchTriggerWidth: false,
          },
          ariaDialog: {
            "aria-labelledby": titleId,
          },
        }}
        trigger={
          <span
            className={styles.starTrigger}
            title="Star of Bethlehem"
            aria-label="Star of Bethlehem"
          >
            <span className={styles.starHalo} style={animationStyle} aria-hidden="true" />
            <span className={styles.starPulse} style={animationStyle}>
              <BethlehemStarGlyph size={size} color={color} />
            </span>
          </span>
        }
        content={
          <div className={styles.popoverContent} style={{ "--bethlehem-color": color } as React.CSSProperties}>
            <div className={styles.headerRow}>
              <div className={styles.headerMeta}>
                <span className={styles.headerStar}>
                  <BethlehemStarGlyph size={24} color={color} />
                </span>
                <div className={styles.titleGroup}>
                  <p className={styles.reference}>Luke 2:9–12</p>
                </div>
              </div>

              <UiButton
                className={styles.closeButton}
                size="small"
                outlineStyle={true}
                justIcon={["justIcon"]}
                ariaLabel="Close verse popover"
                iconSlot={<IconX size={14} stroke={2} aria-hidden="true" />}
                onClick={() => setIsOpen(false)}
              />
            </div>

            <blockquote className={styles.verseBlock}>
              {LUKE_2_VERSES.map((verse, index) => (
                <React.Fragment key={verse.number}>
                  <sup className={styles.verseNumber}>{verse.number}</sup>
                  {verse.text}
                  {index < LUKE_2_VERSES.length - 1 ? " " : null}
                </React.Fragment>
              ))}
            </blockquote>
          </div>
        }
      />
    </div>
  );
}
