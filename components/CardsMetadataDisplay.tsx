"use client";

import * as React from "react";
import {
  PlasmicCardsMetadataDisplay,
  DefaultCardsMetadataDisplayProps
} from "./plasmic/fiat_novum/PlasmicCardsMetadataDisplay";
import { HTMLElementRefOf } from "@plasmicapp/react-web";
import UiButton from "./UI/UiButton";
import Icon from "./UI/Icon";
import styles from "./CardsMetadataDisplay.module.css";

// Obsidian-style Property Metadata Types
export interface TagPropertyItem {
  name: string;
  link?: string;
}

export interface SkillPropertyItem {
  name: string;
  iconName?: string;
  link?: string;
}

export interface LinkPropertyItem {
  label: string;
  url: string;
  iconName?: string;
}

export interface TagsMetadataSection {
  type: "tags";
  label?: string;
  items: (string | TagPropertyItem)[];
}

export interface SkillsMetadataSection {
  type: "skills";
  label?: string;
  items: SkillPropertyItem[];
}

export interface ListMetadataSection {
  type: "list";
  label?: string;
  items: (string | TagPropertyItem)[];
}

export interface TextMetadataSection {
  type: "text";
  label?: string;
  value?: string | number;
  items?: (string | TagPropertyItem | LinkPropertyItem)[];
}

export interface NumberMetadataSection {
  type: "number";
  label?: string;
  value: number | string;
}

export interface DateMetadataSection {
  type: "date";
  label?: string;
  value: string | number | Date;
}

export type MetadataSectionData =
  | TagsMetadataSection
  | SkillsMetadataSection
  | ListMetadataSection
  | TextMetadataSection
  | NumberMetadataSection
  | DateMetadataSection;

export interface MetadataSectionProps {
  label?: string;
  className?: string;
  children: React.ReactNode;
}

export function MetadataSection({ label, className, children }: MetadataSectionProps) {
  return (
    <div className={[styles.sectionContainer, className].filter(Boolean).join(" ")}>
      {label && <span className={styles.metadataLabel}>{label}</span>}
      <div className={styles.metadataList}>{children}</div>
    </div>
  );
}

export interface CardsMetadataDisplayProps
  extends DefaultCardsMetadataDisplayProps {
  sections: MetadataSectionData[];
  className?: string;
}

function formatDate(dateInput: string | number | Date): string {
  if (!dateInput) return "";
  if (typeof dateInput === "string" && dateInput.includes("-")) {
    const clean = dateInput.split("T")[0];
    const parts = clean.split("-");
    if (parts.length === 3) {
      const [year, month, day] = parts;
      return `${month.padStart(2, "0")}/${day.padStart(2, "0")}/${year}`;
    }
  }
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return String(dateInput);
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  const year = d.getUTCFullYear();
  return `${month}/${day}/${year}`;
}

function renderSectionItems(section: MetadataSectionData): React.ReactNode {
  switch (section.type) {
    case "skills": {
      return section.items.map((skill) => (
        <UiButton
          key={skill.name}
          label={skill.name}
          linkTo={skill.link}
          iconStart={!!skill.iconName}
          iconSlot={
            skill.iconName ? (
              <Icon
                iconName={skill.iconName}
                size={16}
                stroke={1.5}
                color="var(--plasmic-token-basic-black, #000000)"
                style={{ marginRight: "6px" }}
              />
            ) : undefined
          }
          size="small"
          outlineStyle={false}
        />
      ));
    }
    case "list":
    case "tags": {
      return section.items.map((item) => {
        const itemName = typeof item === "string" ? item : item.name;
        const itemLink = typeof item === "string" ? undefined : item.link;
        return (
          <UiButton
            key={itemName}
            label={itemName}
            linkTo={itemLink}
            size="small"
            outlineStyle={false}
          />
        );
      });
    }
    case "text": {
      if (section.value !== undefined && section.value !== null) {
        return <span className={styles.plainValue}>{String(section.value)}</span>;
      }
      if (section.items && section.items.length > 0) {
        return section.items.map((item, idx) => {
          if (typeof item === "string") {
            return (
              <span key={item} className={styles.plainValue}>
                {item}
              </span>
            );
          }
          if ("url" in item) {
            return (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.plainLink}
              >
                {item.iconName && (
                  <Icon
                    iconName={item.iconName}
                    size={14}
                    stroke={1.5}
                  />
                )}
                {item.label}
              </a>
            );
          }
          const name = item.name;
          const link = item.link;
          if (link) {
            return (
              <a key={name} href={link} className={styles.plainLink}>
                {name}
              </a>
            );
          }
          return (
            <span key={name || idx} className={styles.plainValue}>
              {name}
            </span>
          );
        });
      }
      return null;
    }
    case "number": {
      return <span className={styles.plainValue}>{String(section.value)}</span>;
    }
    case "date": {
      return <span className={styles.plainValue}>{formatDate(section.value)}</span>;
    }
    default:
      return null;
  }
}

function getSectionDefaultLabel(section: MetadataSectionData): string {
  if (section.label) return section.label;
  switch (section.type) {
    case "tags":
      return "Tags:";
    case "skills":
      return "Skills Used:";
    default:
      return "";
  }
}

function CardsMetadataDisplay_(
  props: CardsMetadataDisplayProps,
  ref: HTMLElementRefOf<"div">
) {
  const {
    sections = [],
    className,
    ...restProps
  } = props;

  const validSections = sections.filter((sec) => {
    if (!sec) return false;
    if ("items" in sec) return Array.isArray(sec.items) && sec.items.length > 0;
    if ("value" in sec) return sec.value !== undefined && sec.value !== null && sec.value !== "";
    return false;
  });

  if (validSections.length === 0) {
    return null;
  }

  return (
    <PlasmicCardsMetadataDisplay
      root={{
        ref,
        ...(className ? { className } : {}),
        children: (
          <>
            {validSections.map((section, idx) => {
              const label = getSectionDefaultLabel(section);
              return (
                <MetadataSection key={`${section.type}-${idx}`} label={label}>
                  {renderSectionItems(section)}
                </MetadataSection>
              );
            })}
          </>
        ),
      }}
      {...restProps}
    />
  );
}

const CardsMetadataDisplay = React.forwardRef(CardsMetadataDisplay_);
export default CardsMetadataDisplay;
