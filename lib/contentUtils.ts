import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "@/keystatic.config";
import type { Skill } from "@/types/skills";
import type { MetadataSectionData } from "@/components/CardsMetadataDisplay";

const reader = createReader(process.cwd(), keystaticConfig);

export interface ResolvedMetadata {
  resolvedTags: string[];
  resolvedSkills: Skill[];
  keywords: string[];
  metadataSections: MetadataSectionData[];
}

/**
 * Resolves tag and skill slugs to display names and Skill objects from Keystatic,
 * returning combined keywords and ready-to-render metadata sections.
 */
export async function resolveMetadata(
  tagSlugs: readonly (string | null)[] | null | undefined = [],
  skillSlugs: readonly (string | null)[] | null | undefined = []
): Promise<ResolvedMetadata> {
  const [allTags, allSkills] = await Promise.all([
    reader.collections.tags.all(),
    reader.collections.skills.all(),
  ]);

  const cleanTags = (tagSlugs || []).filter((s): s is string => !!s);
  const cleanSkills = (skillSlugs || []).filter((s): s is string => !!s);

  const resolvedTags = cleanTags.map(
    (slug) => allTags.find((t) => t.slug === slug)?.entry.name || slug
  );

  const resolvedSkills: Skill[] = cleanSkills
    .map((slug) => {
      const match = allSkills.find((s) => s.slug === slug);
      return match
        ? {
          name: match.entry.name || slug,
          iconName: match.entry.iconName || "Ta:Code",
          link: `/skills/${slug}`,
        }
        : null;
    })
    .filter((s): s is Skill => !!s);

  const metadataSections: MetadataSectionData[] = [];
  if (resolvedTags.length > 0) {
    metadataSections.push({
      type: "tags",
      items: resolvedTags,
    });
  }
  if (resolvedSkills.length > 0) {
    metadataSections.push({
      type: "skills",
      items: resolvedSkills,
    });
  }

  return {
    resolvedTags,
    resolvedSkills,
    keywords: [...resolvedTags, ...resolvedSkills.map((s) => s.name)],
    metadataSections,
  };
}
