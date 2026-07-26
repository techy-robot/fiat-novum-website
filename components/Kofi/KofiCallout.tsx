'use client';

import React from 'react';
import Callout from '@/components/ContentComponents/Callout';
import UiButton from '@/components/UI/UiButton';

export interface KofiCalloutProps {
  title?: string;
  description?: string;
  buttonText?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const KofiCallout: React.FC<KofiCalloutProps> = ({
  title = 'Enjoyed this article?',
  description = 'Support independent engineering projects, prototypes, and open-source writeups.',
  buttonText = 'Support My Projects',
  className,
  style,
}) => {
  const username = 'fiatnovum';

  return (
    <Callout
      data-kofi-callout="true"
      title={title}
      description={description}
      className={className}
      style={style}
      actionSlot={
        <UiButton
          linkTo={`https://ko-fi.com/${username}`}
          openLinkInNewTab={true}
          label={buttonText}
          iconStart={true}
          iconSlot={
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src="https://storage.ko-fi.com/cdn/brandasset/v2/kofi_symbol.png"
              alt="Ko-fi Logo"
              style={{ height: '20px', width: 'auto', display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
            />
          }
        />
      }
    />
  );
};