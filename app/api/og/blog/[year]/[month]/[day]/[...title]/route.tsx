import { NextRequest } from 'next/server';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '@/keystatic.config';
import { renderOgImage } from '@/app/api/og/_lib/renderOgImage';

export const runtime = 'nodejs';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ year: string; month: string; day: string; title: string[] }> }
) {
  const resolvedParams = await params;
  const { searchParams } = new URL(request.url);

  const year = resolvedParams.year || searchParams.get('year');
  const month = resolvedParams.month || searchParams.get('month');
  const day = resolvedParams.day || searchParams.get('day');
  const slug = resolvedParams.title?.[0] || searchParams.get('slug');

  const targetDate = year && month && day ? `${year}-${month}-${day}` : null;

  const reader = createReader(process.cwd(), keystaticConfig);
  const allPosts = await reader.collections.posts.all();
  const post =
    targetDate && slug
      ? allPosts.find((p) => p.entry.publishDate === targetDate && p.slug === slug)
      : undefined;

  const displayTitle = post ? post.entry.title : 'FIAT NOVUM';
  const displaySummary = post ? post.entry.summary : 'Engineering & Design Portfolio';

  return renderOgImage({
    title: displayTitle,
    summary: displaySummary,
    routeLabel: '/blog',
  });
}
