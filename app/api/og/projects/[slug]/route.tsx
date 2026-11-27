import { NextRequest } from 'next/server';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '@/keystatic.config';
import { renderOgImage } from '@/app/api/og/_lib/renderOgImage';

export const runtime = 'nodejs';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug: paramSlug } = await params;
  const slug = paramSlug || new URL(request.url).searchParams.get('slug');

  const reader = createReader(process.cwd(), keystaticConfig);
  const project = slug ? await reader.collections.projects.read(slug) : null;

  const displayTitle = project ? project.title : 'FIAT NOVUM';
  const displaySummary = project ? project.summary : 'Engineering & Design Portfolio';

  return renderOgImage({
    title: displayTitle,
    summary: displaySummary,
    routeLabel: '/projects',
  });
}
