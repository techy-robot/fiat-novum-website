import { Metadata } from 'next';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '@/keystatic.config'; 
import Icon from '@/components/UI/Icon';

// Import components
import { ClientBlog } from '@/app/blog/page-client';
import UiButton from '@/components/UI/UiButton';

import styles from '@/styles/grid-layout.module.css';

// Basic metadata, no complex opengraph logic
export const metadata: Metadata = {
  title: "Skills",
  description: "Asher Edwards' Skills",
};

const reader = createReader(process.cwd(), keystaticConfig);

export default async function SkillsIndexPage() {

  // Fetch skills and sort by proficiency
  const rawSkills = await reader.collections.skills.all();

  const skills = rawSkills.map((skill) => {
    const { name, proficiency, iconName} = skill.entry;
    
    return {
      name: name || "Skill",
      proficiency: proficiency || 0,
      url: `/skills/${skill.slug}`,
      iconName: iconName || "Ta:Code",
    };
  });

  skills.sort((a, b) => b.proficiency - a.proficiency);

  // Render skill cards
  return (
    <ClientBlog 
      postListSlot={
        <div className={styles.skillsContainer}>
          {skills.map((skill) => (
            <UiButton
              key={skill.url}
              label={skill.name}
              linkTo={skill.url}
              iconStart={true}
              iconSlot={
                <Icon 
                  iconName={skill.iconName}
                  size={20} 
                  stroke={1.5} 
                  color="var(--plasmic-token-basic-black, #000000)" 
                  style={{ marginRight: "8px" }}
                />
              }
            />
          ))}
        </div>
      }
    />
  );
}