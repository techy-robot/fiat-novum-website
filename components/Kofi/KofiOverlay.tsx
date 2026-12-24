'use client';

import React, { useState, useEffect } from 'react';
import UiButton from '@/components/UI/UiButton';

export interface KofiOverlayProps {
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const KofiOverlay: React.FC<KofiOverlayProps> = ({
  label = 'Support My Projects',
  className,
  style,
}) => {
  const username = 'fiatnovum';
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // IntersectionObserver to hide floating overlay when inline Ko-fi callout is visible
    const observer = new IntersectionObserver(
      (entries) => {
        const isAnyVisible = entries.some((entry) => entry.isIntersecting);
        setIsHidden(isAnyVisible);
      },
      {
        threshold: 0.1, // Trigger when at least 10% of callout enters screen
      }
    );

    const observeTargets = () => {
      const targets = document.querySelectorAll('[data-kofi-callout="true"]');
      targets.forEach((target) => observer.observe(target));
    };

    observeTargets();

    // Re-observe dynamic DOM updates (e.g. Plasmic or MDX hydration)
    const mutationObserver = new MutationObserver(() => {
      observeTargets();
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  return (
    <div
      className={className}
      style={{
        position: 'fixed',
        bottom: '1.5rem',
        left: '1.5rem',
        zIndex: 9999,
        transition: 'opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), visibility 0.3s',
        opacity: isHidden ? 0 : 1,
        transform: isHidden ? 'translateY(20px)' : 'translateY(0)',
        visibility: isHidden ? 'hidden' : 'visible',
        pointerEvents: isHidden ? 'none' : 'auto',
        filter: 'drop-shadow(0 8px 24px rgba(0, 0, 0, 0.45))',
        ...style,
      }}
    >
      <UiButton
        linkTo={`https://ko-fi.com/${username}`}
        openLinkInNewTab={true}
        label={label}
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
  );
};