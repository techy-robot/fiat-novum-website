import fs from 'fs';
import path from 'path';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '@/keystatic.config';

export const revalidate = 3600;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getImageMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.png':
      return 'image/png';
    case '.webp':
      return 'image/webp';
    case '.gif':
      return 'image/gif';
    case '.svg':
      return 'image/svg+xml';
    case '.jpg':
    case '.jpeg':
    default:
      return 'image/jpeg';
  }
}

function getPublicFileSize(publicPath: string): number {
  try {
    const normalized = publicPath.startsWith('/') ? publicPath.slice(1) : publicPath;
    const absolutePath = path.join(process.cwd(), 'public', normalized);
    return fs.statSync(absolutePath).size;
  } catch {
    return 0;
  }
}

export async function GET() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fiatnovum.com').replace(/\/+$/, '');
  const feedUrl = `${siteUrl}/rss.xml`;
  const today = new Date().toISOString().slice(0, 10);

  const reader = createReader(process.cwd(), keystaticConfig);
  const rawPosts = await reader.collections.posts.all();

  const publishedPosts = rawPosts
    .filter((post) => {
      const publishDate = post.entry.publishDate;
      return Boolean(publishDate) && publishDate! <= today;
    })
    .sort((a, b) => {
      const dateA = new Date(a.entry.publishDate!).getTime();
      const dateB = new Date(b.entry.publishDate!).getTime();
      return dateB - dateA;
    });

  const lastBuildDate =
    publishedPosts.length > 0
      ? new Date(`${publishedPosts[0].entry.publishDate!}T00:00:00Z`).toUTCString()
      : new Date().toUTCString();

  const itemsXml = publishedPosts
    .map((post) => {
      const title = post.entry.title || 'Untitled';
      const publishDate = post.entry.publishDate!;
      const [year, month, day] = publishDate.split('-');
      const postUrl = `${siteUrl}/blog/${year}/${month}/${day}/${post.slug}`;
      const pubDate = new Date(`${publishDate}T00:00:00Z`).toUTCString();
      const summary = post.entry.summary || `Read ${title} on Fiat Novum.`;

      let enclosureXml = '';
      if (post.entry.cover) {
        const isAbsolute = /^https?:\/\//i.test(post.entry.cover);
        const imageUrl = isAbsolute
          ? post.entry.cover
          : `${siteUrl}${post.entry.cover.startsWith('/') ? '' : '/'}${post.entry.cover}`;
        const mimeType = getImageMimeType(post.entry.cover);
        const length = isAbsolute ? 0 : getPublicFileSize(post.entry.cover);
        enclosureXml = `\n      <enclosure url="${escapeXml(imageUrl)}" length="${length}" type="${mimeType}" />`;
      }

      return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(postUrl)}</link>
      <guid isPermaLink="true">${escapeXml(postUrl)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(summary)}</description>${enclosureXml}
    </item>`;
    })
    .join('\n');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Fiat Novum Blog</title>
    <link>${escapeXml(`${siteUrl}/blog`)}</link>
    <description>Hardware engineering, PCB design, software projects, and release notes from Fiat Novum.</description>
    <language>en-US</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(rssXml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}

