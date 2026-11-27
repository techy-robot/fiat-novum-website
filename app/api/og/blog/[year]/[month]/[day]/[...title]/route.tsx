import { NextRequest } from 'next/server';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '@/keystatic.config';
import { renderOgImage } from '@/app/api/og/_lib/renderOgImage';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  
  const year = searchParams.get('year');
  const month = searchParams.get('month');
  const day = searchParams.get('day');
  const slug = searchParams.get('slug');

  const targetDate = `${year}-${month}-${day}`;

  const reader = createReader(process.cwd(), keystaticConfig);
  const allPosts = await reader.collections.posts.all();
  const post = allPosts.find((p) => p.entry.publishDate === targetDate && p.slug === slug);

  const displayTitle = post ? post.entry.title : 'FIAT NOVUM';
  const displaySummary = post ? post.entry.summary : 'Engineering & Design Portfolio';

  return renderOgImage({
    title: displayTitle,
    summary: displaySummary,
    routeLabel: '/blog',
  });
}
