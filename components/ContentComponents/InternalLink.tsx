import React from 'react';
import Link from 'next/link';
import {
  IconFolderCode,
  IconArticle,
  IconCode,
  IconLink,
} from '@tabler/icons-react';
import UiButton from '@/components/UI/UiButton';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '@/keystatic.config';

const reader = createReader(process.cwd(), keystaticConfig);

export type InternalTargetType = 'project' | 'post' | 'skill' | 'url';

export interface InternalLinkTarget {
  discriminant: InternalTargetType;
  value?: string | null;
}

export interface InternalLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'target'> {
  /** Keystatic conditional target */
  target?: InternalLinkTarget | null;
  /** Flat fallback props for convenience in MDX */
  project?: string;
  post?: string;
  skill?: string;
  url?: string;
  href?: string;
  type?: InternalTargetType;
  slug?: string;
  /** Custom label / text */
  text?: string;
  children?: React.ReactNode;
  /** Visual style: inline link or UiButton */
  variant?: 'inline' | 'button';
  className?: string;
  style?: React.CSSProperties;
}

export async function InternalLink({
  target,
  project,
  post,
  skill,
  url,
  href: directHref,
  type: directType,
  slug: directSlug,
  text,
  children,
  variant = 'inline',
  className,
  style,
  ...restProps
}: InternalLinkProps) {
  // Resolve Target Type and Value
  let resolvedType: InternalTargetType = 'project';
  let resolvedValue = '';

  // Primary choice is to parse keystatic value selection, but
  // provide fallback for easier direct usage in other MDX
  if (target && target.discriminant) {
    resolvedType = target.discriminant;
    resolvedValue = target.value || '';
  } else if (project) {
    resolvedType = 'project';
    resolvedValue = project;
  } else if (post) {
    resolvedType = 'post';
    resolvedValue = post;
  } else if (skill) {
    resolvedType = 'skill';
    resolvedValue = skill;
  } else if (url || directHref) {
    resolvedType = 'url';
    resolvedValue = url || directHref || '';
  } else if (directType && directSlug) {
    resolvedType = directType;
    resolvedValue = directSlug;
  }

  let destination = '#';
  let discoveredTitle = '';

  // Discover metadata and URL dynamically via Keystatic Reader
  if (resolvedType === 'post' && resolvedValue) {
    try {
      const postEntry = await reader.collections.posts.read(resolvedValue);
      if (postEntry) {
        discoveredTitle = postEntry.title || '';
        if (postEntry.publishDate) {
          const [year, month, day] = postEntry.publishDate.split('-');
          destination = `/blog/${year}/${month}/${day}/${resolvedValue}`;
        } else {
          destination = `/blog/${resolvedValue}`;
        }
      } else {
        destination = `/blog/${resolvedValue}`;
      }
    } catch {
      destination = `/blog/${resolvedValue}`;
    }
  } else if (resolvedType === 'project' && resolvedValue) {
    try {
      const projectEntry = await reader.collections.projects.read(resolvedValue);
      if (projectEntry) {
        discoveredTitle = projectEntry.title || '';
      }
    } catch {
      // ignore
    }
    destination = `/projects/${resolvedValue}`;
  } else if (resolvedType === 'skill' && resolvedValue) {
    try {
      const skillEntry = await reader.collections.skills.read(resolvedValue);
      if (skillEntry) {
        discoveredTitle = skillEntry.name || '';
      }
    } catch {
      // ignore
    }
    destination = `/skills/${resolvedValue}`;
  } else if (resolvedType === 'url') {
    destination = resolvedValue || '#';
  }

  const displayText =
    text ||
    children ||
    discoveredTitle ||
    resolvedValue ||
    resolvedType;

  // UiButton variant with automatic icon resolution
  if (variant === 'button') {
    const renderIcon = () => {
      switch (resolvedType) {
        case 'project':
          return <IconFolderCode size={18} stroke={1.8} />;
        case 'post':
          return <IconArticle size={18} stroke={1.8} />;
        case 'skill':
          return <IconCode size={18} stroke={1.8} />;
        case 'url':
        default:
          return <IconLink size={18} stroke={1.8} />;
      }
    };

    return (
      <span className={className} style={{ display: 'inline-flex', verticalAlign: 'middle', ...style }}>
        <UiButton
          label={displayText}
          linkTo={destination}
          iconSlot={renderIcon()}
        />
      </span>
    );
  }

  // Normal link: clean and unstyled, no icon
  return (
    <Link
      href={destination}
      className={className}
      style={style}
      {...restProps}
    >
      {displayText}
    </Link>
  );
}

export default InternalLink;
