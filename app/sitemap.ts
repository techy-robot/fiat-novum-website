import { MetadataRoute } from 'next';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../keystatic.config';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fiatnovum.com').replace(/\/+$/, '');
    const staticPaths = [
        '',
        '/blog',
        '/projects',
        '/skills',
        // Add other specific static paths
    ];

    const staticRoutes: MetadataRoute.Sitemap = staticPaths.map((path) => ({
        url: `${baseUrl}${path}`,
        lastModified: new Date(),
        changeFrequency: path === '' ? 'daily' : 'weekly',
        priority: path === '' ? 1.0 : 0.8,
    }));

    // Dynamic Blog Routes via Keystatic
    let blogRoutes: MetadataRoute.Sitemap = [];
    let projectsRoutes: MetadataRoute.Sitemap = [];
    let skillsRoutes: MetadataRoute.Sitemap = [];

    const reader = createReader(process.cwd(), keystaticConfig);
    const posts = await reader.collections.posts.all();
    const projects = await reader.collections.projects.all();
    const skills = await reader.collections.skills.all();

    blogRoutes = posts
        .filter((post) => Boolean(post.entry.publishDate))
        .map((post) => {
            const [year, month, day] = post.entry.publishDate!.split('-');
            const lastMod = new Date(post.entry.publishDate!);

            return {
                url: `${baseUrl}/blog/${year}/${month}/${day}/${post.slug}`,
                lastModified: lastMod,
                changeFrequency: 'monthly' as const,
                priority: 0.6,
            };
        });

    projectsRoutes = projects.map((project) => ({
        url: `${baseUrl}/projects/${project.slug}`,
        lastModified: new Date(),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }));

    skillsRoutes = skills.map((skill) => ({
        url: `${baseUrl}/skills/${skill.slug}`,
        lastModified: new Date(),
        changeFrequency: 'monthly' as const,
        priority: 0.5,
    }));

    return [...staticRoutes, ...blogRoutes, ...projectsRoutes, ...skillsRoutes];
}