"use client";

import React, { useMemo } from "react";
import * as TablerIcons from "@tabler/icons-react";
import { IconCpu, type IconProps as TablerIconProps } from "@tabler/icons-react";

export type IconComponentType = React.ComponentType<TablerIconProps>;
export type IconLibraryResolver = (iconName: string) => IconComponentType;

const tablerIconsRecord = TablerIcons as unknown as Record<string, IconComponentType>;

/**
 * Tabler Icons resolver ("ta")
 */
export function getTablerIcon(iconName?: string): IconComponentType {
  if (!iconName) return IconCpu;
  const cleaned = iconName.trim();
  if (!cleaned) return IconCpu;

  let normalized = cleaned;
  if (!normalized.startsWith("Icon")) {
    normalized = `Icon${normalized.charAt(0).toUpperCase()}${normalized.slice(1)}`;
  }

  return tablerIconsRecord[normalized] || IconCpu;
}

/**
 * Registry of supported icon library resolvers.
 * New icon libraries can easily be registered here with their abbreviation.
 */
export const iconLibraries: Record<string, IconLibraryResolver> = {
  ta: getTablerIcon,
  // Boilerplate: Future icon libraries can be registered here:
  // lu: getLucideIcon,
  // fa: getFontAwesomeIcon,
};

export interface ParsedIconIdentifier {
  library: string;
  iconName: string;
}

/**
 * Parses an icon identifier into a library abbreviation and an icon name.
 * Format: "<library>:<iconName>" (e.g. "Ta:Cpu")
 * If no colon is present, defaults to the "ta" library.
 */
export function parseIconIdentifier(rawName?: string): ParsedIconIdentifier {
  if (!rawName) {
    return { library: "ta", iconName: "" };
  }

  const cleaned = rawName.trim();
  if (!cleaned) {
    return { library: "ta", iconName: "" };
  }

  const colonIndex = cleaned.indexOf(":");
  if (colonIndex !== -1) {
    return {
      library: cleaned.slice(0, colonIndex).trim().toLowerCase(),
      iconName: cleaned.slice(colonIndex + 1).trim(),
    };
  }

  return {
    library: "ta",
    iconName: cleaned,
  };
}

/**
 * Resolves the icon component from the appropriate library.
 */
export function resolveIcon(rawName?: string): IconComponentType {
  const { library, iconName } = parseIconIdentifier(rawName);
  const resolver = iconLibraries[library] || iconLibraries.ta;
  return resolver(iconName) || IconCpu;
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
  const Component = useMemo(() => resolveIcon(resolvedName), [resolvedName]);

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
