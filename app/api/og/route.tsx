import { NextRequest } from 'next/server';
import { renderOgImage, type OgVariant } from '@/app/api/og/_lib/renderOgImage';

export const runtime = 'nodejs';

const VALID_VARIANTS = new Set<string>(['default', 'image', 'no-image']);

/**
 * Unified Open Graph image endpoint.
 *
 * Query params:
 * - `variant`: `default` | `image` | `no-image` (optional; auto-inferred)
 * - `title`: Page title (required for `image` / `no-image`)
 * - `summary`: Short description/tagline
 * - `image`: Local public path (e.g. `/images/projects/cackle/cover.jpg`)
 * - `align`: Image focal alignment (`center`, `top`, `bottom`, `left`, `right`)
 * - `path`: Optional subtle path label (e.g. `/projects/cackle`)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const rawVariant = searchParams.get('variant') || undefined;
  const variant =
    rawVariant && VALID_VARIANTS.has(rawVariant) ? (rawVariant as OgVariant) : undefined;

  const title = searchParams.get('title') || undefined;
  const summary = searchParams.get('summary') || undefined;
  const image = searchParams.get('image') || undefined;
  const align = searchParams.get('align') || undefined;
  const pathLabel = searchParams.get('path') || undefined;

  return renderOgImage({
    variant,
    title,
    summary,
    image,
    align,
    pathLabel,
  });
}

