"use client";

import React, { useMemo } from "react";
import * as TablerIcons from "@tabler/icons-react";
import { IconCpu, type IconProps as TablerIconProps } from "@tabler/icons-react";

const iconsRecord = TablerIcons as unknown as Record<string, React.ComponentType<TablerIconProps>>;

/**
 * Synchronously resolves a Tabler icon component by name with a fallback to IconCpu.
 */
export function getTablerIcon(iconName?: string): React.ComponentType<TablerIconProps> {
  if (!iconName) return IconCpu;
  const cleaned = iconName.trim();
  if (!cleaned) return IconCpu;

  let normalized = cleaned;
  if (!normalized.startsWith("Icon")) {
    normalized = `Icon${normalized.charAt(0).toUpperCase()}${normalized.slice(1)}`;
  }

  return iconsRecord[normalized] || IconCpu;
}

export interface IconProps extends TablerIconProps {
  iconName?: string;
  name?: string;
}

export default function Icon({
  iconName,
  name,
  size = 24,
  color = "currentColor",
  stroke = 2,
  className,
  style,
  ...restProps
}: IconProps) {
  const resolvedName = iconName || name;
  const Component = useMemo(() => getTablerIcon(resolvedName), [resolvedName]);

  return (
    <Component
      size={size}
      color={color}
      stroke={stroke}
      className={className}
      style={style}
      {...restProps}
    />
  );
}
