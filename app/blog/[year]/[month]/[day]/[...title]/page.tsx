import { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '@/keystatic.config';
import BlogPostLayout from '@/components/Pages/PagesBlogPostLayout';
// Use the React Server Component version of MDXRemote
import { MDXRemote } from 'next-mdx-remote/rsc';
import { mdxComponents } from '@/components/ContentComponents/mdxComponents';
import { KofiOverlay } from '@/components/Kofi/KofiOverlay';
import CardsMetadataDisplay from '@/components/CardsMetadataDisplay';
import { resolveMetadata } from '@/lib/contentUtils';
import { buildOgImageUrl } from '@/lib/og';

const reader = createReader(process.cwd(), keystaticConfig);

// Define our URL parameters
interface RouteParams {
  params: Promise<{ year: string; month: string; day: string; title: string[] }>;
}

// Generate static routes for each post
export async function generateStaticParams() {
  const posts = await reader.collections.posts.all();

  return posts.map((post) => {
    const publishDate = post.entry.publishDate;
    if (!publishDate) return null;

    const [year, month, day] = publishDate.split('-');
    return { year, month, day, title: [post.slug] };
  }).filter(Boolean) as { year: string, month: string, day: string, title: string[] }[];
}

// Generate SEO Metadata Dynamically
export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
  const { year, month, day } = await params;
  const targetDate = `${year}-${month}-${day}`;

  // Filter through all posts to find the one for this specific date
  const allPosts = await reader.collections.posts.all();
  const post = allPosts.find((p) => p.entry.publishDate === targetDate);

  if (!post) return { title: "Post Not Found" };

  // Build unified Open Graph image URL
  const ogImageUrl = buildOgImageUrl({
    title: post.entry.title,
    summary: post.entry.summary,
    image: post.entry.cover,
    align: post.entry.coverAlignment,
    path: `/blog/${year}/${month}/${day}/${post.slug}`,
  });

  const { keywords } = await resolveMetadata(post.entry.tags, post.entry.skills);

  return {
    title: `${post.entry.title}`,
    description: post.entry.summary || `Read ${post.entry.title}`,
    keywords,
    openGraph: {
      title: post.entry.title,
      description: post.entry.summary,
      type: 'article',
      publishedTime: post.entry.publishDate,
      url: `/blog/${year}/${month}/${day}/${post.slug}`,
      images: [
        {
          url: ogImageUrl,
          alt: post.entry.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.entry.title,
      description: post.entry.summary,
      images: [ogImageUrl],
    },
  };
}

// Render the Page
export default async function BlogPostPage({ params }: RouteParams) {
  const { year, month, day, title } = await params;
  const requestedSlug = title[0];
  const targetDate = `${year}-${month}-${day}`;

  // Filter through all posts to find the one for this specific date
  const allPosts = await reader.collections.posts.all();
  const post = allPosts.find((p) => p.entry.publishDate === targetDate);

  // 404 if no post exists for this specific date
  if (!post) {
    notFound();
  }

  // Fluid Slug Handling: Redirect if the slug doesn't match
  if (requestedSlug !== post.slug) {
    redirect(`/blog/${year}/${month}/${day}/${post.slug}`);
  }

  // Extract the raw MDX content string
  const mdxContentStr = await post.entry.content();

  const { keywords, metadataSections } = await resolveMetadata(
    post.entry.tags,
    post.entry.skills
  );

  // Generate JSON-LD SEO metadata
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fiatnovum.com').replace(/\/+$/, '');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.entry.title,
    image: post.entry.cover || `${siteUrl}${buildOgImageUrl({
      title: post.entry.title,
      summary: post.entry.summary,
      path: `/blog/${year}/${month}/${day}/${post.slug}`,
    })}`,
    datePublished: post.entry.publishDate,
    author: {
      '@type': 'Person',
      name: 'Asher Edwards',
      url: siteUrl,
    },
    description: post.entry.summary,
    keywords: keywords.join(', '),
  };

  return (
    <section>
      {/* Add the JSON-LD to the page head dynamically */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <BlogPostLayout
        title={post.entry.title}
        date={post.entry.publishDate}
        coverImage={post.entry.cover ?? undefined}
        coverAlignment={post.entry.coverAlignment ?? undefined}
        metadataSlot={
          metadataSections.length > 0 ? (
            <CardsMetadataDisplay sections={metadataSections} />
          ) : undefined
        }
        contentSlot={
          <article
            className="plasmic_default_styles root_reset_77YCnrwhevb2XmBSeMeRKC root_reset_77YCnrwhevb2XmBSeMeRKC_tags"
            style={{
              overflowWrap: "break-word",
              maxWidth: "100%",
              minWidth: 0,
            }}
          >
            <MDXRemote source={mdxContentStr} components={mdxComponents} options={{ blockJS: false }} />
          </article>
        }
      />
      <KofiOverlay />
    </section>
  );
}