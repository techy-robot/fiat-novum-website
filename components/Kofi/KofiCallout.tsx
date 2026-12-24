'use client';

import React from 'react';
import Callout from '@/components/ContentComponents/Callout';
import UiButton from '@/components/UI/UiButton';
import NewsletterSubscribe from '@/components/ContentComponents/NewsletterSubscribe';

export interface KofiCalloutProps {
  title?: string;
  description?: string;
  buttonText?: string;
  showNewsletter?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const KofiCallout: React.FC<KofiCalloutProps> = ({
  title = 'Enjoyed this article?',
  description = 'Support independent engineering projects, prototypes, and open-source writeups.',
  buttonText = 'Support My Projects',
  showNewsletter = true,
  className,
  style,
}) => {
  const username = 'fiatnovum';

  return (
    <Callout
      data-kofi-callout="true"
      className={className}
      style={style}
      title={
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            width: '100%',
          }}
        >
          <div style={{ flex: 1, minWidth: '220px' }}>
            <h4
              style={{
                fontFamily: 'var(--font-body, sans-serif)',
                fontSize: '1.125rem',
                fontWeight: 700,
                color: 'var(--plasmic-token-basic-text-primary)',
                margin: 0,
                lineHeight: 'var(--plasmic-token-line-height-md)',
                letterSpacing: '-0.01em',
              }}
            >
              {title}
            </h4>
            {description && (
              <p
                style={{
                  fontFamily: 'var(--font-body, sans-serif)',
                  fontSize: 'var(--plasmic-token-font-md)',
                  fontWeight: 400,
                  color: 'var(--plasmic-token-basic-text-primary)',
                  margin: '0.25rem 0 0',
                  lineHeight: 'var(--plasmic-token-line-height-lg)',
                }}
              >
                {description}
              </p>
            )}
          </div>
          <div style={{ flexShrink: 0 }}>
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
          </div>
        </div>
      }
    >
      {showNewsletter && <NewsletterSubscribe embedded={true} />}
    </Callout>
  );
};
