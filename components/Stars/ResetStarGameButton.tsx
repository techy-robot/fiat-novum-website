"use client";

import React from "react";
import { things } from "@/lib/things/gamecore";
import UiButton, { UiButtonProps } from "@/components/UI/UiButton";

export interface ResetStarGameButtonProps extends UiButtonProps {
  text?: string;
}

export default function ResetStarGameButton({
  onClick,
  text = "Reset Star Collection",
  label,
  ...props
}: ResetStarGameButtonProps) {
  const handleClick = React.useCallback(
    (event: unknown) => {
      onClick?.(event);

      if (
        typeof event === "object" &&
        event !== null &&
        "defaultPrevented" in event &&
        event.defaultPrevented
      ) {
        return;
      }

      things.reset();
    },
    [onClick]
  );

  return (
    <UiButton
      onClick={handleClick}
      label={label ?? text}
      {...props}
    />
  );
}

