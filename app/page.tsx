import { Metadata } from "next";
import { ClientHomepage } from "./page-client";
import { Analytics } from '@vercel/analytics/next';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../keystatic.config';
import { ProjectCardProps } from "@/types/projects";
import { Skill } from "@/types/skills";
import { MDXRemote } from 'next-mdx-remote/rsc';
import { mdxComponents } from '@/components/ContentComponents/mdxComponents';

import React from 'react';
import SkillsMarquee from "@/components/UI/SkillsMarquee";
import ProjectCard from '@/components/Cards/CardsProjectCard';
import Link from 'next/link';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: "Fiat Novum | Engineering & Design Portfolio",
  description: "Bridging the gap between hardware engineering and magic.",
};

export default async function Page() {
  const reader = createReader(process.cwd(), keystaticConfig);
  
  // 1. Fetch Skills Data
  const skillsData = await reader.collections.skills.all();
  const skills: Skill[] = skillsData.map(item => ({
    name: item.entry.name,
    iconName: item.entry.iconName,
    link: `/skills/${item.slug}`,
  }));

  // 2. Fetch and Process Projects Data
  const projectsData = await reader.collections.projects.all();
  
  const featuredProjects: ProjectCardProps[] = projectsData
    .map(item => ({
      title: item.entry.title || "Untitled",
      summary: item.entry.summary || "",
      coolnessFactor: item.entry.coolnessFactor || 0,
      cover: item.entry.cover ?? undefined, 
      coverAlignment: item.entry.coverAlignment || undefined,
      url: `/projects/${item.slug}`,
    }))
    .sort((a, b) => b.coolnessFactor - a.coolnessFactor) 
    .slice(0, 3); 

  // 3. Fetch About Me Data
  const about = await reader.singletons.about.read();
  let aboutTitle = "";
  let aboutAvatar = "";
  let aboutContentStr = "";

  if (about) {
    aboutTitle = about.title;
    aboutAvatar = about.avatar ?? "";
    aboutContentStr = await about.content();
  }

  const skillTrackSlot = (
    <SkillsMarquee skills={skills} />
  );

  const featuredProjectsSlot = (
    <div className={styles.strictGridLayout}>
      {featuredProjects.map((project) => (
        <Link 
          href={project.url} 
          key={project.url} 
          className={styles.cardLink}
        >
          <ProjectCard 
            title={project.title} 
            summary={project.summary}
            coolnessFactor={project.coolnessFactor}
            coverImage={project.cover} 
            coverAlignment={project.coverAlignment}
          />
        </Link>
      ))}
    </div>
  );

  return (
    <>
      <ClientHomepage 
        skills={skillTrackSlot} 
        projects={featuredProjectsSlot} 
        aboutTitle={aboutTitle}
        aboutAvatar={aboutAvatar}
        aboutContent={aboutContentStr ? <MDXRemote source={aboutContentStr} components={mdxComponents} options={{ blockJS: false }} /> : null}
      />
      <Analytics />
    </>
  );
}