export type OgVariant = 'default' | 'image' | 'no-image';

export type OgImageAlign = 'center' | 'top' | 'bottom' | 'left' | 'right';

export interface OgImageParams {
  /** Layout variant. If omitted, inferred from whether title and image are provided. */
  variant?: OgVariant;
  /** Main heading displayed on `image` and `no-image` cards. */
  title?: string;
  /** Supporting summary displayed below the title. */
  summary?: string;
  /** Local public image path (e.g. `/images/projects/cackle/cover.jpg`). */
  image?: string | null;
  /** Focal alignment for the cover image (`object-position`). */
  align?: OgImageAlign | string | null;
  /** Optional subtle path label displayed in the card header/footer (e.g. `/projects/cackle`). */
  path?: string;
}

const VALID_ALIGNS = new Set<string>(['center', 'top', 'bottom', 'left', 'right']);

/**
 * Build a unified `/api/og` URL regardless of content type (project, blog, skill, page).
 */
export function buildOgImageUrl(params: OgImageParams = {}): string {
  const search = new URLSearchParams();

  if (params.variant) {
    search.set('variant', params.variant);
  }
  if (params.title) {
    search.set('title', params.title);
  }
  if (params.summary) {
    search.set('summary', params.summary);
  }
  if (params.image) {
    search.set('image', params.image);
  }
  if (params.align && VALID_ALIGNS.has(params.align)) {
    search.set('align', params.align);
  }
  if (params.path) {
    search.set('path', params.path);
  }

  const query = search.toString();
  return query ? `/api/og?${query}` : '/api/og';
}

