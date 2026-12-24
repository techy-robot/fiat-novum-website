import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '@/keystatic.config';
// Client Wrapper
import ProjectPostLayout from '@/components/Pages/PagesProjectPostLayout';
// Use the React Server Component version of MDXRemote
import { MDXRemote } from 'next-mdx-remote/rsc';
import { mdxComponents } from '@/components/ContentComponents/mdxComponents';
// Components
import { KofiOverlay } from '@/components/Kofi/KofiOverlay';
import CardsMetadataDisplay from '@/components/CardsMetadataDisplay';
import { resolveMetadata } from '@/lib/contentUtils';
import { buildOgImageUrl } from '@/lib/og';

const reader = createReader(process.cwd(), keystaticConfig);

// Define our URL parameters
interface RouteParams {
  params: Promise<{ slug: string }>;
}

// Generate Static Routes for each project
export async function generateStaticParams() {
  const projects = await reader.collections.projects.all();

  return projects.map((project) => ({
    slug: project.slug,
  }));
}

// Generate SEO Metadata Dynamically
export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
  const { slug } = await params;

  const project = await reader.collections.projects.read(slug);

  if (!project) return { title: "Project Not Found" };

  // Build unified Open Graph image URL
  const ogImageUrl = buildOgImageUrl({
    title: project.title,
    summary: project.summary,
    image: project.cover,
    align: project.coverAlignment,
    path: `/projects/${slug}`,
  });

  const { keywords } = await resolveMetadata(project.tags, project.skills);

  return {
    title: `${project.title}`,
    description: project.summary || `View project ${project.title}`,
    keywords,
    openGraph: {
      title: project.title,
      description: project.summary,
      type: 'article',
      url: `/projects/${slug}`,
      images: [
        {
          url: ogImageUrl,
          alt: project.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: project.title,
      description: project.summary,
      images: [ogImageUrl],
    },
  };
}

// Render the Page
export default async function ProjectPostPage({ params }: RouteParams) {
  const { slug } = await params;

  // Fetch directly via slug
  const project = await reader.collections.projects.read(slug);

  if (!project) {
    notFound();
  }

  // Extract the raw MDX content string
  const mdxContentStr = await project.content();

  const { keywords, metadataSections } = await resolveMetadata(
    project.tags,
    project.skills
  );

  // Generate JSON-LD SEO metadata
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fiatnovum.com').replace(/\/+$/, '');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    headline: project.title,
    image: project.cover || `${siteUrl}${buildOgImageUrl({
      title: project.title,
      summary: project.summary,
      path: `/projects/${slug}`,
    })}`,
    author: {
      '@type': 'Person',
      name: 'Asher Edwards',
      url: siteUrl,
    },
    description: project.summary,
    keywords: keywords.join(', '),
  };

  return (
    <section>
      {/* Add the JSON-LD to the page head dynamically */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ProjectPostLayout
        title={project.title}
        coolnessFactor={project.coolnessFactor ?? undefined}
        coverImage={project.cover ?? undefined}
        coverAlignment={project.coverAlignment ?? undefined}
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