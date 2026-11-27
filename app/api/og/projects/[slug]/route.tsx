import { NextRequest } from 'next/server';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '@/keystatic.config';
import { renderOgImage } from '@/app/api/og/_lib/renderOgImage';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  
  const slug = searchParams.get('slug');

  const reader = createReader(process.cwd(), keystaticConfig);
  const allProjects = await reader.collections.projects.all();
  const project = allProjects.find((p) => p.slug === slug);

  const displayTitle = project ? project.entry.title : 'FIAT NOVUM';
  const displaySummary = project ? project.entry.summary : 'Engineering & Design Portfolio';

  return renderOgImage({
    title: displayTitle,
    summary: displaySummary,
    routeLabel: '/projects',
  });
}
